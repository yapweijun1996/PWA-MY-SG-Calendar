import type { Locale } from '../data/repository';

type Options = {
  locale: Locale;
  context: string;
  question: string;
  signal: AbortSignal;
  onText: (cumulative: string) => void;
};

type Failure = 'invalid' | 'limit' | 'unavailable' | 'timeout' | 'provider' | 'audio';
class GuideError extends Error {
  constructor(code: Failure) {
    super(code);
  }
}

const sampleRate = 24_000;
const maxAudioSeconds = 30;
const maxSamples = sampleRate * maxAudioSeconds;
const abortError = () => new DOMException('Aborted', 'AbortError');

function check(signal: AbortSignal) {
  if (signal.aborted) throw abortError();
}

// A browser can leave AudioContext.resume() pending. Interrupt the caller as
// well as the transport, without passing user-supplied abort reasons to the UI.
async function bounded<T>(
  signal: AbortSignal,
  milliseconds: number,
  run: (stop: AbortSignal, resetTimeout: (ms: number) => void) => Promise<T>,
) {
  check(signal);
  const task = new AbortController();
  const cancel = () => task.abort();
  const interrupted = new Promise<never>((_, reject) =>
    task.signal.addEventListener(
      'abort',
      () => {
        reject(signal.aborted ? abortError() : new GuideError('timeout'));
      },
      { once: true },
    ),
  );
  let timer = setTimeout(cancel, milliseconds);
  function resetTimeout(ms: number) {
    check(task.signal);
    clearTimeout(timer);
    timer = setTimeout(cancel, ms);
  }
  signal.addEventListener('abort', cancel, { once: true });
  try {
    return await Promise.race([interrupted, run(task.signal, resetTimeout)]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}

function localOrigin() {
  const here = globalThis.location;
  return here?.hostname === '127.0.0.1' && (here.protocol === 'http:' || here.protocol === 'https:')
    ? here.origin
    : null;
}

async function request(signal: AbortSignal, body?: string) {
  check(signal);
  const origin = localOrigin();
  if (!origin) throw new GuideError('unavailable');
  const path = body === undefined ? '/_guide/status' : '/_guide/ask';
  const url = origin + path;
  const result = await fetch(url, {
    signal,
    mode: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    credentials: 'omit',
    // WebKit and Firefox can mask a POST's Origin when Referer is suppressed.
    // The server requires an exact Origin. Allow only the loopback root here,
    // never the current path, query or fragment, even on the same origin.
    referrer: body === undefined ? '' : origin + '/',
    referrerPolicy: body === undefined ? 'no-referrer' : 'same-origin',
    ...(body === undefined
      ? { method: 'GET' }
      : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Pair-Guide': '1' }, body }),
  });
  const mime = body === undefined ? 'application/json' : 'application/x-ndjson';
  if (
    signal.aborted ||
    !result.ok ||
    result.redirected ||
    (result.url && result.url !== url) ||
    !result.body ||
    result.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== mime
  ) {
    void result.body?.cancel().catch(() => {});
    check(signal);
    if (result.status === 400) throw new GuideError('invalid');
    if (result.status === 413 || result.status === 429) throw new GuideError('limit');
    if (result.status === 408 || result.status === 504) throw new GuideError('timeout');
    throw new GuideError(result.status === 502 ? 'provider' : 'unavailable');
  }
  return result.body;
}

// Split on the newline byte before decoding. UTF-8 code points and even
// individual PCM base64 quartets can straddle arbitrary transport chunks.
async function* records(stream: ReadableStream<Uint8Array>, signal: AbortSignal, budget: number) {
  const reader = stream.getReader();
  const cancel = () => {
    void reader.cancel().catch(() => {});
  };
  signal.addEventListener('abort', cancel, { once: true });
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let line = '',
    count = 0;
  function parse(value: string): Record<string, unknown> {
    if (++count > 4096) throw new GuideError('limit');
    const record: unknown = JSON.parse(value);
    if (!record || typeof record !== 'object' || Array.isArray(record)) throw new GuideError('provider');
    return record as Record<string, unknown>;
  }
  try {
    while (true) {
      check(signal);
      const { value, done } = await reader.read();
      check(signal);
      if (done) {
        line += decoder.decode();
        if (line.trim()) yield parse(line);
        return;
      }
      budget -= value.byteLength;
      if (budget < 0) throw new GuideError('limit');
      let start = 0;
      for (let end = value.indexOf(10); end >= 0; end = value.indexOf(10, start)) {
        line += decoder.decode(value.subarray(start, end));
        check(signal);
        if (line.trim()) yield parse(line);
        line = '';
        start = end + 1;
      }
      line += decoder.decode(value.subarray(start), { stream: true });
    }
  } finally {
    signal.removeEventListener('abort', cancel);
    cancel();
    reader.releaseLock();
  }
}

async function ready(signal: AbortSignal) {
  const stream = await request(signal);
  let seen = false;
  for await (const item of records(stream, signal, 512)) {
    if (seen || item.ready !== true) return false;
    seen = true;
  }
  return seen;
}

export async function liveReady(signal: AbortSignal): Promise<boolean> {
  if (!localOrigin()) return false;
  try {
    return await bounded(signal, 4500, ready);
  } catch {
    check(signal);
    return false;
  }
}

function openPlayer(signal: AbortSignal) {
  const audio = new AudioContext();
  const sources = new Set<AudioBufferSourceNode>();
  let samples = 0;
  let next = 0;
  let finish: (() => void) | undefined;
  let closed = false;
  function dispose() {
    if (closed) return;
    closed = true;
    signal.removeEventListener('abort', dispose);
    for (const source of sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        /* Already ended. */
      }
      source.disconnect();
    }
    sources.clear();
    finish?.();
    void audio.close().catch(() => {});
  }
  signal.addEventListener('abort', dispose, { once: true });
  function enqueue(data: unknown) {
    check(signal);
    if (typeof data === 'string' && data.length > 512 * 1024) throw new GuideError('limit');
    if (typeof data !== 'string' || !data || data.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data))
      throw new GuideError('provider');
    const raw = atob(data);
    if (!raw.length || raw.length % 2 || btoa(raw) !== data) throw new GuideError('provider');
    const length = raw.length / 2;
    samples += length;
    if (samples > maxSamples) throw new GuideError('limit');
    try {
      const buffer = audio.createBuffer(1, length, sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const word = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
        channel[i] = ((word << 16) >> 16) / 32768;
      }
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.onended = () => {
        sources.delete(source);
        source.disconnect();
        if (!sources.size) finish?.();
      };
      sources.add(source);
      source.connect(audio.destination);
      // Reserve on the audio clock, never on arrival order timers. Only
      // introduce a short lead-in when the previous buffer has run out.
      if (next <= audio.currentTime) next = audio.currentTime + 0.02;
      source.start(next);
      next += length / sampleRate;
    } catch {
      throw new GuideError('audio');
    }
  }
  return {
    dispose,
    enqueue,
    async resume() {
      try {
        if (audio.state !== 'running') await audio.resume();
        if (audio.state !== 'running') throw new GuideError('audio');
      } catch {
        throw new GuideError('audio');
      }
    },
    async drain() {
      if (!samples) throw new GuideError('audio');
      if (sources.size)
        await new Promise<void>((resolve) => {
          finish = resolve;
        });
    },
  };
}

function failure(code: unknown): Failure {
  switch (code) {
    case 'invalid':
    case 'limit':
    case 'unavailable':
    case 'timeout':
    case 'audio':
      return code;
    case 'busy':
    case 'rate':
      return 'limit';
    case 'forbidden':
      return 'unavailable';
    default:
      return 'provider';
  }
}

async function play(
  body: string,
  signal: AbortSignal,
  onText: Options['onText'],
  resetTimeout: (ms: number) => void,
) {
  let player;
  try {
    player = openPlayer(signal);
  } catch {
    throw new GuideError('audio');
  }
  try {
    // The constructor and resume run synchronously in the click handler,
    // before the first awaited network operation.
    await player.resume();
    check(signal);
    const available = await ready(signal).catch(() => false);
    check(signal);
    if (!available) throw new GuideError('unavailable');
    const stream = await request(signal, body);
    let text = '',
      textLength = 0,
      done = false;
    for await (const part of records(stream, signal, 2304 * 1024)) {
      check(signal);
      if (part.type === 'error') throw new GuideError(failure(part.code));
      if (part.type === 'done') {
        done = true;
        break;
      }
      if (part.type === 'audio') player.enqueue(part.data);
      else if (part.type === 'text' && typeof part.text === 'string') {
        if (part.text.length > 3000) throw new GuideError('limit');
        textLength += [...part.text].length;
        if (textLength > 1500) throw new GuideError('limit');
        text += part.text;
        onText(text);
      } else throw new GuideError('provider');
    }
    check(signal);
    if (!done || !text.trim()) throw new GuideError('provider');
    // A last packet near the request deadline still deserves its full
    // playback time. Bound the tail too in case the audio clock stalls.
    resetTimeout((maxAudioSeconds + 1) * 1000);
    await player.drain();
    check(signal);
  } finally {
    player.dispose();
  }
}

// Only an explicit, valid invocation can supersede another guide. A stale
// finally block must never stop the new controller or its playback.
let current: AbortController | undefined;
export async function narrate({ locale, context, question, signal, onText }: Options): Promise<void> {
  check(signal);
  if (!localOrigin()) throw new GuideError('unavailable');
  if (
    !['zh-Hans', 'en', 'ms', 'ta'].includes(locale) ||
    typeof context !== 'string' ||
    typeof question !== 'string' ||
    !context.trim() ||
    !question.trim()
  )
    throw new GuideError('invalid');
  if (
    context.length > 1800 ||
    question.length > 400 ||
    [...context].length > 900 ||
    [...question].length > 200
  )
    throw new GuideError('limit');
  const body = JSON.stringify({ locale, context, question });
  if (new TextEncoder().encode(body).length > 8192) throw new GuideError('limit');
  current?.abort();
  const controller = new AbortController();
  current = controller;
  const stop = () => controller.abort();
  signal.addEventListener('abort', stop, { once: true });
  try {
    await bounded(controller.signal, 45_000, (s, resetTimeout) => play(body, s, onText, resetTimeout));
  } catch (error) {
    if (controller.signal.aborted) throw abortError();
    throw error instanceof GuideError ? error : new GuideError('provider');
  } finally {
    signal.removeEventListener('abort', stop);
    if (current === controller) current = undefined;
  }
}

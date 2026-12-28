// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { liveReady, narrate } from './liveNarration';

class FakeSource {
  buffer: unknown;
  onended: (() => void) | null = null;
  connect = vi.fn();
  disconnect = vi.fn();
  start = vi.fn<(at: number) => void>();
  stop = vi.fn();
}

const sounds: FakeAudio[] = [];
let blockedResume: Promise<void> | undefined;
class FakeAudio {
  state = 'suspended';
  currentTime = 5;
  destination = {};
  sources: FakeSource[] = [];
  buffers: Float32Array[] = [];
  constructor() {
    sounds.push(this);
  }
  resume = vi.fn(async () => {
    if (blockedResume) await blockedResume;
    this.state = 'running';
  });
  close = vi.fn(async () => {
    this.state = 'closed';
  });
  createBuffer = vi.fn((numberOfChannels: number, length: number, sampleRate: number) => {
    const samples = new Float32Array(length);
    this.buffers.push(samples);
    return { numberOfChannels, sampleRate, getChannelData: () => samples };
  });
  createBufferSource() {
    const source = new FakeSource();
    this.sources.push(source);
    return source;
  }
}

const local = 'http://127.0.0.1:3701';
const mockFetch = vi.fn<typeof fetch>();
const status = () => Response.json({ ready: true });
const caption = { type: 'text', text: '字' };
const audio = { type: 'audio', data: btoa('\x00\x80\xff\x7f\x00\x00') };
const done = { type: 'done' };
const ndjson = { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' } };
function lines(...items: object[]) {
  return items.map((item) => JSON.stringify(item) + '\n').join('');
}
function stream(...items: object[]) {
  return new Response(lines(...items), ndjson);
}
function options() {
  return {
    locale: 'zh-Hans' as const,
    context: '两柱对照',
    question: '怎么读？',
    signal: new AbortController().signal,
    onText: vi.fn<(text: string) => void>(),
  };
}
function prepare(body: Response) {
  mockFetch.mockResolvedValueOnce(status()).mockResolvedValueOnce(body);
}
const tick = { interval: 1, timeout: 1000 };
beforeEach(() => {
  vi.stubGlobal('location', new URL(local + '/calendar/'));
  vi.stubGlobal('fetch', mockFetch);
  vi.stubGlobal('AudioContext', FakeAudio);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  mockFetch.mockReset();
  sounds.length = 0;
  blockedResume = undefined;
});

describe('local live narration', () => {
  it.each(['https://example.test', 'http://localhost:3000', 'http://127.0.0.12'])(
    'never opens a player or makes requests outside the loopback host (%s)',
    async (url) => {
      vi.stubGlobal('location', new URL(url));
      await expect(liveReady(options().signal)).resolves.toBe(false);
      await expect(narrate(options())).rejects.toThrow(/^unavailable$/);
      expect(sounds).toHaveLength(0);
      expect(mockFetch).not.toHaveBeenCalled();
    },
  );

  it('only accepts a boolean ready, checks again after the click, and never posts if disabled', async () => {
    mockFetch
      .mockResolvedValueOnce(Response.json({ ready: 'true' }))
      .mockResolvedValueOnce(new Response('{"ready":true}'))
      .mockResolvedValueOnce(status())
      .mockResolvedValueOnce(Response.json({ ready: false }));
    for (const expected of [false, false, true]) {
      await expect(liveReady(options().signal)).resolves.toBe(expected);
    }
    expect(sounds).toHaveLength(0);
    await expect(narrate(options())).rejects.toThrow(/^unavailable$/);
    expect(mockFetch).toHaveBeenCalledTimes(4);
    expect(mockFetch.mock.calls.every(([url]) => url === local + '/_guide/status')).toBe(true);
    expect(sounds[0]?.close).toHaveBeenCalledOnce();
  });

  it('resumes in the click, streams UTF-8 captions and contiguous signed PCM across every byte boundary, and drains playback', async () => {
    const args = options();
    const bytes = new TextEncoder().encode(
      lines(caption, audio, { type: 'text', text: '幕🪷' }, audio, done),
    );
    prepare(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
            controller.close();
          },
        }),
        ndjson,
      ),
    );
    let finished = false;
    const task = narrate(args).then(() => {
      finished = true;
    });
    const player = sounds[0]!;
    expect(player.resume).toHaveBeenCalledOnce();
    expect(mockFetch).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(player.sources).toHaveLength(2), tick);
    const restricted = {
      credentials: 'omit',
      cache: 'no-store',
      mode: 'same-origin',
      redirect: 'error',
    };
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      local + '/_guide/status',
      expect.objectContaining({ ...restricted, method: 'GET', referrer: '', referrerPolicy: 'no-referrer' }),
    );
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      local + '/_guide/ask',
      expect.objectContaining({
        ...restricted,
        referrer: local + '/',
        referrerPolicy: 'same-origin',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Pair-Guide': '1' },
        body: JSON.stringify({ locale: args.locale, context: args.context, question: args.question }),
      }),
    );
    expect(args.onText.mock.calls).toEqual([['字'], ['字幕🪷']]);
    expect(player.createBuffer).toHaveBeenCalledWith(1, 3, 24000);
    expect(Array.from(player.buffers[0]!)).toEqual([-1, 32767 / 32768, 0]);
    const [first, second] = player.sources;
    const at = first!.start.mock.calls[0]![0];
    expect(at).toBeGreaterThanOrEqual(player.currentTime);
    expect(second!.start).toHaveBeenCalledWith(at + 3 / 24000);
    first!.onended?.();
    await Promise.resolve();
    expect(finished).toBe(false);
    expect(player.close).not.toHaveBeenCalled();
    second!.onended?.();
    await task;
    for (const source of player.sources) {
      expect(source.disconnect).toHaveBeenCalledOnce();
      expect(source.stop).not.toHaveBeenCalled();
    }
    expect(player.close).toHaveBeenCalledOnce();
  });

  it('cancels a superseded player immediately and ignores a late abort from its owner', async () => {
    prepare(stream(caption, audio, audio, done));
    prepare(stream(caption, audio, done));
    const old = new AbortController();
    const next = new AbortController();
    const first = narrate({ ...options(), signal: old.signal }).catch((error: unknown) => error);
    await vi.waitFor(() => expect(sounds[0]?.sources).toHaveLength(2), tick);
    const second = narrate({ ...options(), signal: next.signal }).catch((error: unknown) => error);
    expect(sounds[0]?.close).toHaveBeenCalledOnce();
    await expect(first).resolves.toMatchObject({ name: 'AbortError' });
    await vi.waitFor(() => expect(sounds[1]?.sources).toHaveLength(1), tick);
    old.abort();
    expect(sounds[1]?.close).not.toHaveBeenCalled();
    next.abort(new Error('private reason'));
    await expect(second).resolves.toMatchObject({ name: 'AbortError', message: 'Aborted' });
    for (const player of sounds) {
      expect(player.close).toHaveBeenCalledOnce();
      for (const source of player.sources) {
        expect(source.onended).toBeNull();
        expect(source.stop).toHaveBeenCalledOnce();
        expect(source.disconnect).toHaveBeenCalledOnce();
      }
    }
  });

  it('cancels a live reader and discards later records even inside the same transport chunk', async () => {
    const cancel = vi.fn();
    const owner = new AbortController();
    const onText = vi.fn(() => owner.abort());
    prepare(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(lines(audio, caption, caption, audio)));
          },
          cancel,
        }),
        ndjson,
      ),
    );
    await expect(narrate({ ...options(), signal: owner.signal, onText })).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(cancel).toHaveBeenCalledOnce();
    expect(onText).toHaveBeenCalledOnce();
    expect(sounds[0]?.sources).toHaveLength(1);
    expect(sounds[0]?.sources[0]?.stop).toHaveBeenCalledOnce();
  });

  it('never starts after cancellation and times out even a stalled status or audio unlock', async () => {
    vi.useFakeTimers();
    const owner = new AbortController();
    owner.abort('private reason');
    await expect(narrate({ ...options(), signal: owner.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
    mockFetch.mockImplementationOnce(() => new Promise(() => {}));
    const ready = liveReady(options().signal);
    await vi.advanceTimersByTimeAsync(5000);
    await expect(ready).resolves.toBe(false);
    expect(mockFetch.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    blockedResume = new Promise(() => {});
    const stuck = narrate(options()).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(45001);
    await expect(stuck).resolves.toMatchObject({ message: 'timeout' });
    expect(mockFetch).toHaveBeenCalledOnce();
    expect(sounds[0]?.close).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('lets queued speech finish past the request deadline when done arrived in time', async () => {
    vi.useFakeTimers();
    prepare(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            setTimeout(() => {
              controller.enqueue(new TextEncoder().encode(lines(caption, audio, done)));
              controller.close();
            }, 44_900);
          },
        }),
        ndjson,
      ),
    );
    const result = narrate(options()).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(45_200);
    const player = sounds[0]!;
    expect(player.close).not.toHaveBeenCalled();
    player.sources[0]!.onended?.();
    await expect(result).resolves.toBeUndefined();
    expect(player.close).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each([true, false])('limits a stalled request or a stalled playback tail (done=%s)', async (hasDone) => {
    vi.useFakeTimers();
    const cancel = vi.fn();
    prepare(
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new TextEncoder().encode(lines(caption, audio, ...(hasDone ? [done] : []))));
          },
          cancel,
        }),
        ndjson,
      ),
    );
    const result = narrate(options()).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync((hasDone ? 31_000 : 45_000) - 1);
    const player = sounds[0]!;
    expect(player.close).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2);
    await expect(result).resolves.toMatchObject({ message: 'timeout' });
    expect(player.sources[0]?.stop).toHaveBeenCalledOnce();
    expect(player.close).toHaveBeenCalledOnce();
    expect(cancel).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('bounds inputs in code points before starting a session', async () => {
    await expect(narrate({ ...options(), question: ' ' })).rejects.toThrow(/^invalid$/);
    await expect(narrate({ ...options(), question: '🪷'.repeat(201) })).rejects.toThrow(/^limit$/);
    await expect(narrate({ ...options(), context: '界'.repeat(901) })).rejects.toThrow(/^limit$/);
    expect(sounds).toHaveLength(0);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it.each([
    [400, 'invalid'],
    [403, 'unavailable'],
    [429, 'limit'],
    [503, 'unavailable'],
  ] as const)('maps HTTP %i without echoing the body', async (status, code) => {
    prepare(new Response('private details', { status }));
    await expect(narrate(options())).rejects.toMatchObject({ message: code });
    expect(sounds[0]?.close).toHaveBeenCalledOnce();
  });

  it.each([
    ['missing terminal', () => stream(caption, audio), 'provider'],
    ['missing audio', () => stream(caption, done), 'audio'],
    ['missing caption', () => stream(audio, done), 'provider'],
    ['invalid encoding', () => new Response(Uint8Array.of(255), ndjson), 'provider'],
    ['malformed JSON', () => new Response('private details', ndjson), 'provider'],
    ['wrong content type', () => new Response(lines(caption, audio, done)), 'unavailable'],
    ['linked media', () => stream({ type: 'audio', data: 'https://example.test/audio' }), 'provider'],
    ['odd PCM bytes', () => stream({ type: 'audio', data: 'AA==' }), 'provider'],
    ['noncanonical Base64', () => stream({ type: 'audio', data: 'AAB=' }), 'provider'],
    ['caption overflow', () => stream({ type: 'text', text: '🪷'.repeat(1500) }, caption), 'limit'],
    ['excess records', () => stream(...Array(4097).fill({ type: 'text', text: '' })), 'limit'],
    [
      'audio overflow',
      () => {
        const chunk = { type: 'audio', data: btoa('\0'.repeat(360000)) };
        return stream(chunk, chunk, chunk, chunk, audio);
      },
      'limit',
    ],
    ['unknown failure', () => stream(audio, { type: 'error', code: 'private details' }), 'provider'],
    ['upstream timeout', () => stream(audio, { type: 'error', code: 'timeout' }), 'timeout'],
  ] as const)('rejects %s with a fixed error and cleans up pending audio', async (_name, response, code) => {
    prepare(response());
    await expect(narrate(options())).rejects.toMatchObject({ message: code });
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(sounds[0]?.close).toHaveBeenCalledOnce();
    for (const source of sounds[0]!.sources) expect(source.stop).toHaveBeenCalledOnce();
  });
});

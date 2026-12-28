// A GPT-Live voice call. Sound goes straight to the voice provider over WebRTC; the server only opens, limits and ends the call.
import { AiError, type Failure, type Send } from './aiService';

export type Phase = 'connecting' | 'listening' | 'thinking' | 'speaking';
export type End = 'done' | 'lost' | 'noMic' | 'micDenied' | Failure;
export type Call = { stop: () => void; mute: (on: boolean) => void };
type Options = {
  language: string;
  hello: string;
  send: Send;
  run: (name: string, args: string) => Promise<string>;
  /** Paid from free points, so the time ends when they do. */
  free: boolean;
  /** Seconds so far, and seconds left when the server has said so. */
  phase: (phase: Phase, seconds: number, left: number | null) => void;
  /** Words as they are spoken. `fresh` starts a new turn. */
  said: (role: 'user' | 'assistant', words: string, fresh: boolean) => void;
  ended: (why: End) => void;
};
type FromProvider = {
  type?: string;
  delta?: unknown;
  event?: { type?: string; item?: { type?: string; name: string; arguments: string; call_id: string } };
};
type Started = { callId: string; sdp: string; heartbeatSeconds: number; maxSeconds: number };
type Beat = { ok: boolean; reason?: string; remainingSeconds?: number };

export const canCall = () =>
  isSecureContext && 'RTCPeerConnection' in globalThis && !!navigator.mediaDevices?.getUserMedia;

export function startCall(o: Options): Call {
  let id = '';
  let over = false;
  let stream: MediaStream | null = null;
  let since = 0;
  let until = 0;
  let quiet = false;
  let heard = 0;
  let tools = 0;
  let speaker: 'user' | 'assistant' | null = null;
  const timers: ReturnType<typeof setInterval>[] = [];
  const pc = new RTCPeerConnection();
  const channel = pc.createDataChannel('oai-events');
  // Played only by this element: Web Audio on a call makes iPhone sound crackle.
  const audio = document.createElement('audio');
  audio.autoplay = true;
  document.body.append(audio);

  const tell = (message: object) => {
    if (channel.readyState === 'open') channel.send(JSON.stringify(message));
  };
  const hangUp = () => {
    if (!id) return;
    void o.send('live-end', { callId: id }).catch(() => {});
    id = '';
  };
  const finish = (why: End) => {
    if (over) return;
    over = true;
    timers.forEach(clearInterval);
    removeEventListener('pagehide', leave);
    stream?.getTracks().forEach((t) => t.stop());
    audio.remove();
    tell({ type: 'session.close' });
    // Leaves the message a moment to get out. The server also closes the call.
    setTimeout(() => pc.close(), 300);
    hangUp();
    o.ended(why);
  };
  const leave = () => finish('done');
  const paint = () => {
    if (until && Date.now() >= until) return finish(o.free ? 'NO_CREDIT' : 'VOICE_LIMIT');
    const phase = !since
      ? 'connecting'
      : tools
        ? 'thinking'
        : Date.now() - heard < 1500
          ? 'speaking'
          : 'listening';
    const now = Date.now();
    o.phase(
      phase,
      since ? Math.floor((now - since) / 1000) : 0,
      until ? Math.max(0, Math.round((until - now) / 1000)) : null,
    );
  };

  async function perform(call: { name: string; arguments: string; call_id: string }) {
    tools++;
    let output = JSON.stringify({ error: 'unavailable' });
    try {
      await o.send('live-tool', { callId: id, name: call.name });
      if (!over) output = await o.run(call.name, call.arguments);
    } catch {
      // The AI is told that the tool is unavailable and says so.
    }
    tools--;
    tell({
      type: 'response.item.create',
      item: { type: 'function_call_output', call_id: call.call_id, output },
    });
    // Several tools of one answer are reported together.
    if (!tools) tell({ type: 'response.create', event_id: `evt_${Date.now()}` });
  }
  channel.onmessage = (event: MessageEvent<string>) => {
    if (over) return;
    let message: FromProvider;
    try {
      message = JSON.parse(event.data) as FromProvider;
    } catch {
      return;
    }
    const words = /^session\.(input|output)_transcript\.delta$/.exec(message.type ?? '');
    if (words && typeof message.delta === 'string') {
      const role = words[1] === 'input' ? 'user' : 'assistant';
      if (role === 'assistant') heard = Date.now();
      o.said(role, message.delta, speaker !== role);
      speaker = role;
      return;
    }
    const item = message.type === 'response.event' ? message.event : undefined;
    if (item?.type === 'response.output_item.done' && item.item?.type === 'function_call')
      void perform(item.item);
  };
  channel.onopen = () => {
    // The AI normally greets first. When nobody has spoken after four seconds, it is asked to.
    const wait = setTimeout(() => {
      if (!over && !speaker)
        tell({
          type: 'session.instructions.append',
          event_id: `greet_${Date.now()}`,
          delegation_id: null,
          content: `Immediately say the following exactly and in full, without an introduction or explanation, then stop and listen: <say>${o.hello}</say>`,
        });
    }, 4000);
    timers.push(wait);
  };
  pc.ontrack = (event) => (audio.srcObject = event.streams[0] ?? null);
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') finish('lost');
  };

  async function connect() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (e) {
      return finish(e instanceof DOMException && e.name === 'NotFoundError' ? 'noMic' : 'micDenied');
    }
    if (over) return stream.getTracks().forEach((t) => t.stop());
    for (const track of stream.getTracks()) {
      track.enabled = !quiet;
      pc.addTrack(track, stream);
    }
    await pc.setLocalDescription(await pc.createOffer());
    const started = await o.send<Started>('live-start', {
      language: o.language,
      sdp: pc.localDescription!.sdp,
    });
    id = started.callId;
    // Hung up while connecting: the server has only now opened the call.
    if (over) return hangUp();
    await pc.setRemoteDescription({ type: 'answer', sdp: started.sdp });
    since = Date.now();
    until = since + started.maxSeconds * 1000;
    timers.push(
      setInterval(() => {
        o.send<Beat>('live-heartbeat', { callId: id }).then(
          (r) => {
            if (!r.ok) {
              id = ''; // the server has already ended and billed it
              return finish(r.reason === 'credit' ? 'NO_CREDIT' : 'VOICE_LIMIT');
            }
            if (r.remainingSeconds !== undefined) until = Date.now() + r.remainingSeconds * 1000;
          },
          (e: unknown) => {
            // A lost connection may come back; a sign-out or a call that the server ended does not.
            if (e instanceof AiError && e.code !== 'OTHER') finish(e.code);
          },
        );
      }, started.heartbeatSeconds * 1000),
    );
  }
  addEventListener('pagehide', leave);
  timers.push(setInterval(paint, 500));
  paint();
  connect().catch((e: unknown) => finish(e instanceof AiError ? e.code : 'lost'));
  const mute = (on: boolean) => {
    quiet = on;
    stream?.getAudioTracks().forEach((t) => (t.enabled = !on));
  };
  return { stop: leave, mute };
}

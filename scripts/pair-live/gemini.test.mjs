import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { askGemini, isLiveKey } from './gemini.mjs';

// A synthetic marker used only in memory. No test creates a network socket.
const marker = 'local-fixture-credential';
const prompt = { locale: 'en', context: 'One hour pillar is unknown.', question: 'What is missing?' };
const pcm = Buffer.from([0, 0, 128, 0]).toString('base64');
const audio = (data = pcm, mimeType = 'audio/pcm;rate=24000') => ({
  modelTurn: { parts: [{ inlineData: { mimeType, data } }] },
});
const caption = (text) => ({ outputTranscription: { text } });

function fixture(options = {}) {
  const sent = [];
  const events = [];
  const controller = new AbortController();
  const connections = [];
  class FakeSocket extends EventEmitter {
    constructor(url, config) {
      super();
      connections.push({ url, config, socket: this });
    }
    send(raw) {
      sent.push(JSON.parse(raw));
    }
    close(code) {
      this.closed = code;
    }
    terminate() {
      this.terminated = true;
    }
    packet(data) {
      this.emit('message', Buffer.from(JSON.stringify(data)));
    }
    start() {
      this.emit('open');
      this.packet({ setupComplete: {} });
    }
    turn(data) {
      this.packet({ serverContent: data });
    }
  }
  const task = askGemini(
    { apiKey: marker, ...prompt, signal: controller.signal, emit: (e) => events.push(e), ...options },
    { WebSocket: FakeSocket },
  );
  return { task, controller, events, sent, connections, socket: connections[0]?.socket };
}

function checkError(code = 'provider') {
  return (error) => {
    assert.equal(error.code, code);
    assert.equal(error.message, code);
    assert.equal(error.cause, undefined);
    assert.ok(!error.stack.includes(marker));
    return true;
  };
}

test('accepts only a bounded, visible ASCII key and rejects unsafe or oversized input before connecting', async () => {
  assert.equal(isLiveKey(marker), true);
  assert.equal(isLiveKey('x'.repeat(256)), true);
  for (const apiKey of ['', 5, 'a b', 'x\r\n', '键', 'x'.repeat(257)]) {
    assert.equal(isLiveKey(apiKey), false);
    const { task, connections } = fixture({ apiKey });
    await assert.rejects(task, checkError('invalid'));
    assert.equal(connections.length, 0);
  }
  for (const overrides of [
    { locale: 'auto' },
    { locale: '__proto__' },
    { question: '   ' },
    { context: [] },
    { context: 'a'.repeat(901) },
    { question: '星'.repeat(201) },
    { context: 'data:image/png;base64,AAAA' },
    { question: '1999年3月21日' },
    { context: '1999-03-21' },
    { question: '21/03/1999' },
    { context: 'test@example.invalid' },
    { question: '123456-12-1234' },
    { question: 'Do you know ' + marker },
    { context: 'invalid\u0000text' },
  ]) {
    const { task, connections } = fixture(overrides);
    await assert.rejects(task, checkError('invalid'));
    assert.equal(connections.length, 0);
  }
});

for (const locale of ['zh-Hans', 'en', 'ms', 'ta']) {
  test('uses one text turn with a fixed model, ordered PCM and caption deltas in ' + locale, async () => {
    const { task, socket, sent, events, connections } = fixture({
      locale,
      model: 'ignored',
      url: 'not-a-destination',
      birth: 'not-shared',
      screenshot: 'not-shared',
    });
    assert.equal(connections.length, 1);
    const { url, config } = connections[0];
    assert.equal(
      url,
      'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent',
    );
    assert.deepEqual(config.headers, { 'x-goog-api-key': marker });
    assert.equal(config.followRedirects, false);
    assert.ok(config.maxPayload <= 512 * 1024);
    assert.ok(config.handshakeTimeout <= 8000);
    assert.deepEqual(sent, []);
    socket.emit('open');
    assert.equal(sent.length, 1);
    const { setup } = sent[0];
    assert.equal(setup.model, 'models/gemini-live-1');
    assert.deepEqual(setup.generationConfig, {
      responseModalities: ['AUDIO'],
      speechConfig: { languageCode: locale },
    });
    assert.deepEqual(setup.outputAudioTranscription, {});
    assert.equal(setup.tools, undefined);
    assert.ok(!JSON.stringify(setup).includes(prompt.context));
    socket.emit('message', '{"setupComplete":{}}');
    assert.deepEqual(sent[1], {
      realtimeInput: { text: JSON.stringify({ context: prompt.context, question: prompt.question }) },
    });
    assert.ok(!JSON.stringify(sent).includes(marker));
    assert.ok(!JSON.stringify(sent).includes('not-shared'));
    socket.packet({ usageMetadata: { totalTokenCount: 1 } });
    socket.turn({ ...audio(), ...caption('One') });
    socket.turn({ ...caption(' hour') });
    socket.turn(audio());
    socket.turn({ generationComplete: true });
    assert.equal(socket.closed, undefined);
    socket.turn({ turnComplete: true, interactionStatus: 'IDLE' });
    await task;
    assert.equal(socket.closed, 1000);
    assert.equal(socket.listenerCount('message'), 0);
    socket.turn(caption('ignored'));
    socket.emit('error', new Error(marker));
    assert.equal(sent.length, 2);
    assert.deepEqual(events, [
      { type: 'audio', data: pcm },
      { type: 'text', text: 'One' },
      { type: 'text', text: ' hour' },
      { type: 'audio', data: pcm },
    ]);
  });
}

test('redacts constructor, transport, callback and protocol errors without retrying', async () => {
  const task = askGemini(
    { apiKey: marker, ...prompt, emit: () => {} },
    {
      WebSocket: class {
        constructor() {
          throw new Error(marker);
        }
      },
    },
  );
  await assert.rejects(task, checkError());
  for (const reject of [
    (ws) => ws.emit('error', new Error(marker)),
    (ws) => ws.emit('close', 1008, marker),
    (ws) => ws.emit('message', marker),
    (ws) => ws.emit('message', Buffer.from([255])),
    (ws) => ws.packet({ error: { message: marker } }),
    (ws) => ws.packet({ goAway: { timeLeft: '3s' } }),
    (ws) => ws.packet({ toolCall: {} }),
    (ws) => ws.packet({ setupComplete: {} }),
    (ws) => ws.turn({ interrupted: true }),
    (ws) => ws.turn({ ...audio(), turnComplete: true }),
    (ws) => ws.turn({ ...caption('text only'), turnComplete: true }),
    (ws) => ws.turn(audio('AAAA')),
    (ws) => ws.turn(audio('malformed!')),
    (ws) => ws.turn(audio(pcm, 'audio/pcm;rate=16000')),
    (ws) => ws.turn(audio(pcm, 'image/jpeg')),
    (ws) => ws.turn(caption(marker)),
    (ws) => ws.turn(caption(1)),
    (ws) => ws.turn(audio(Buffer.from(marker).toString('base64'))),
    (ws) => ws.turn({ modelTurn: { parts: {} } }),
    (ws) => ws.turn({ turnComplete: 'true' }),
  ]) {
    const f = fixture();
    f.socket.start();
    reject(f.socket);
    await assert.rejects(f.task, checkError());
    assert.equal(f.socket.terminated, true);
    assert.equal(f.connections.length, 1);
    assert.ok(!JSON.stringify(f.events).includes(marker));
  }
  const broken = fixture({
    emit: () => {
      throw new Error(marker);
    },
  });
  broken.socket.start();
  broken.socket.turn(audio());
  await assert.rejects(broken.task, checkError());
  const early = fixture();
  early.socket.turn(caption('premature'));
  await assert.rejects(early.task, checkError());
  assert.equal(early.sent.length, 0);
});

test('a credential split between caption frames never reaches the caller', async () => {
  const { socket, task, events } = fixture();
  socket.start();
  socket.turn(caption('Answer ' + marker.slice(0, 5)));
  socket.turn(caption(marker.slice(5)));
  await assert.rejects(task, checkError());
  assert.deepEqual(events, [{ type: 'text', text: 'Answer ' }]);
});

test('pre-cancel, handshake cancel and mid-turn cancel ignore the caller-supplied abort reason', async () => {
  const pre = fixture({ signal: AbortSignal.abort(marker) });
  await assert.rejects(pre.task, { name: 'AbortError', message: 'Cancelled' });
  assert.equal(pre.connections.length, 0);
  for (const active of [false, true]) {
    const { task, socket, controller, events } = fixture();
    if (active) socket.start();
    controller.abort(new Error(marker));
    socket.turn(caption('ignored'));
    socket.emit('error', new Error(marker));
    await assert.rejects(task, { name: 'AbortError', message: 'Cancelled' });
    assert.equal(socket.terminated, true);
    assert.deepEqual(events, []);
  }
});

test('bounds per-packet, transcript, raw audio and repeated metadata sizes', async () => {
  for (const overload of [
    (ws) => ws.emit('message', Buffer.alloc(512 * 1024 + 1)),
    (ws) => ws.turn(caption('x'.repeat(1501))),
    (ws) => {
      const part = audio(Buffer.alloc(24000 * 2).toString('base64'));
      for (let n = 0; n < 31; n++) ws.turn(part);
    },
    (ws) => {
      for (let n = 0; n < 3001; n++) ws.packet({ usageMetadata: {} });
    },
  ]) {
    const f = fixture();
    f.socket.start();
    overload(f.socket);
    await assert.rejects(f.task, checkError('limit'));
    assert.equal(f.socket.terminated, true);
  }
});

test('the single overall deadline stops a stalled response and does not reconnect', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { socket, task, connections } = fixture();
  socket.start();
  t.mock.timers.tick(45000);
  await assert.rejects(task, checkError('timeout'));
  assert.equal(socket.terminated, true);
  assert.equal(connections.length, 1);
});

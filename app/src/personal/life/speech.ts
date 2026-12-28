// Reads sentences aloud with a voice installed on this device, so no text is sent to a speech service.
function pick(lang: string) {
  const base = lang.slice(0, 2);
  const local = speechSynthesis.getVoices().filter((v) => v.localService);
  const match = (code: string) => local.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith(code));
  if (base === 'zh') return match('zh-cn') ?? match('zh-sg') ?? match('zh');
  // Indonesian is close enough to follow Malay when no Malay voice is installed.
  return base === 'ms' ? (match('ms') ?? match('id')) : match(base);
}
async function voiceFor(lang: string) {
  if (!speechSynthesis.getVoices().length)
    await new Promise<void>((done) => {
      speechSynthesis.addEventListener('voiceschanged', () => done(), { once: true });
      setTimeout(done, 1000);
    });
  return pick(lang);
}

export type Speech = { stop: () => void };
/** `onLine` gets the index of each text as it starts, and null at the end. Returns null when no voice fits. */
export async function speak(
  texts: string[],
  lang: string,
  onLine: (index: number | null) => void,
): Promise<Speech | null> {
  if (!('speechSynthesis' in globalThis)) return null;
  const voice = await voiceFor(lang);
  if (!voice) return null;
  let stopped = false;
  speechSynthesis.cancel();
  const next = (i: number) => {
    if (stopped) return;
    if (i >= texts.length) return onLine(null);
    onLine(i);
    const line = new SpeechSynthesisUtterance(texts[i]);
    line.voice = voice;
    line.lang = voice.lang;
    line.onend = () => next(i + 1);
    line.onerror = () => {
      if (!stopped) onLine(null);
      stopped = true;
    };
    speechSynthesis.speak(line);
  };
  next(0);
  return {
    stop() {
      stopped = true;
      speechSynthesis.cancel();
      onLine(null);
    },
  };
}

import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { tr } from './common';
import { liveReady, narrate } from './liveNarration';
import type { GuideStep } from './pairGuideSteps';

function labels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    close: t('关闭讲解', 'Close guide', 'Tutup panduan', 'வழிகாட்டியை மூடு'),
    sending: t('将发送的段落', 'Excerpt to share', 'Petikan untuk dihantar', 'பகிரும் பகுதி'),
    prompt: t('你想问什么？', 'Your question', 'Soalan anda', 'உங்கள் கேள்வி'),
    initial: t(
      '这对判断两个人是否合适有什么帮助？',
      'What can this tell us about compatibility?',
      'Apa kaitannya dengan keserasian?',
      'பொருத்தத்தைப் பற்றி இதிலிருந்து என்ன தெரியும்?',
    ),
    privacy: t(
      '仅把上面的段落和问题发给 Google，可能收费。请先征得双方同意，勿填写姓名或出生资料。',
      'Only this excerpt and question go to Google. Charges may apply. Get both people’s consent and leave out names and birth details.',
      'Hanya petikan dan soalan ini dihantar ke Google. Caj mungkin dikenakan. Dapatkan izin kedua-duanya. Elakkan nama atau butiran kelahiran.',
      'இந்தப் பகுதியும் கேள்வியும் மட்டும் Googleக்கு அனுப்பப்படும். கட்டணம் இருக்கலாம். இருவரின் ஒப்புதலைப் பெறுங்கள். பெயர், பிறப்பு விவரங்களைத் தவிர்க்கவும்.',
    ),
    send: t('发送并听回答', 'Send and listen', 'Hantar dan dengar', 'அனுப்பிக் கேள்'),
    back: t('返回', 'Back', 'Kembali', 'திரும்பு'),
    cancel: t('停止', 'Stop', 'Henti', 'நிறுத்து'),
    speaking: t('正在回答', 'Answering', 'Sedang menjawab', 'பதில் வருகிறது'),
    response: t(
      'AI 解读 · 请对照原盘核实',
      'AI response · Check against the chart',
      'Jawapan AI · Semak dengan carta',
      'AI பதில் · ஜாதகத்துடன் சரிபார்க்கவும்',
    ),
    loading: t(
      '正在检查本机设置',
      'Checking local settings',
      'Menyemak tetapan tempatan',
      'உள்ளூர் அமைப்புகள் சரிபார்க்கப்படுகின்றன',
    ),
    unavailable: t(
      '本机未连接语音服务。请在本机服务配置 GEMINI_API_KEY 后重新启动，或返回分步讲解。',
      'Voice is unavailable. Configure GEMINI_API_KEY and restart the local server, or return to the guide.',
      'Suara tidak tersedia. Tetapkan GEMINI_API_KEY dan mulakan semula pelayan tempatan atau kembali ke panduan.',
      'குரல் கிடைக்கவில்லை. GEMINI_API_KEY அமைத்து உள்ளூர் சேவையை மீண்டும் தொடங்கவும் அல்லது வழிகாட்டிக்குத் திரும்பவும்.',
    ),
    invalid: t(
      '请缩短问题并移除个人资料。',
      'Shorten your question and remove personal details.',
      'Ringkaskan soalan dan padam maklumat peribadi.',
      'கேள்வியைச் சுருக்கி தனிப்பட்ட விவரங்களை நீக்கவும்.',
    ),
    error: t(
      '回答中断。可以返回分步讲解。',
      'The answer was interrupted. You can return to the guide.',
      'Jawapan terganggu. Anda boleh kembali ke panduan.',
      'பதில் தடைப்பட்டது. வழிகாட்டிக்குத் திரும்பலாம்.',
    ),
    limit: t(
      '已达到使用限制。请稍后再试。',
      'Usage limit reached. Try again later.',
      'Had penggunaan dicapai. Cuba sebentar lagi.',
      'பயன்பாட்டு வரம்பை எட்டிவிட்டீர்கள். பின்னர் முயலவும்.',
    ),
    audio: t(
      '无法播放声音。请检查本机音频设置。',
      'Cannot play audio. Check your device settings.',
      'Audio tidak dapat dimainkan. Semak tetapan peranti.',
      'ஒலி இயங்கவில்லை. சாதன அமைப்புகளைச் சரிபார்க்கவும்.',
    ),
    timeout: t(
      '等待超时，已停止请求。',
      'The request timed out and was stopped.',
      'Permintaan tamat masa dan dihentikan.',
      'நேரம் கடந்ததால் கோரிக்கை நிறுத்தப்பட்டது.',
    ),
  };
}

type Props = { locale: Locale; step: GuideStep; onBack: () => void; onClose: () => void };

export function LiveQuestion({ locale, step, onBack, onClose }: Props) {
  const l = labels(locale);
  const [ready, setReady] = useState<boolean | null>(null);
  const [question, edit] = useState(l.initial);
  const [answer, display] = useState('');
  const [error, report] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  const context = [step.excerpt, step.caption].join('\n');
  useEffect(() => {
    const check = new AbortController();
    void liveReady(check.signal).then((ok) => {
      if (!check.signal.aborted) setReady(ok);
    });
    return () => {
      check.abort();
      active.current?.abort();
      active.current = null;
    };
  }, []);
  function stop() {
    active.current?.abort();
    active.current = null;
    setBusy(false);
  }
  async function send() {
    if (!ready || !question.trim() || active.current) return;
    const owner = new AbortController();
    active.current = owner;
    setBusy(true);
    display('');
    report('');
    try {
      await narrate({
        locale,
        question: question.trim(),
        context,
        signal: owner.signal,
        onText: (text) => {
          if (active.current === owner) display(text);
        },
      });
    } catch (ex) {
      if (active.current === owner && !owner.signal.aborted) {
        const code = ex instanceof Error ? ex.message : 'error';
        report(
          code === 'invalid' ||
            code === 'audio' ||
            code === 'unavailable' ||
            code === 'limit' ||
            code === 'timeout'
            ? l[code]
            : l.error,
        );
      }
    } finally {
      if (active.current === owner) {
        active.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <>
      <div className="pair-live-head">
        <strong data-live-title tabIndex={-1}>
          Gemini Live
        </strong>
        <button type="button" aria-label={l.close} onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <div className="pair-live-body">
        <strong>{l.sending}</strong>
        <blockquote>{context}</blockquote>
        {ready ? (
          <>
            <label>
              {l.prompt}
              <input
                value={question}
                maxLength={200}
                autoComplete="off"
                spellCheck={false}
                readOnly={busy}
                onChange={(e) => {
                  edit(e.target.value);
                  report('');
                  display('');
                }}
              />
            </label>
            <p>{l.privacy}</p>
          </>
        ) : (
          <p role="status">{ready === null ? l.loading : l.unavailable}</p>
        )}
        <div role="status">{busy ? l.speaking : answer ? l.response : ''}</div>
        {answer && <p data-live-answer>{answer}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="pair-live-actions">
        <button type="button" onClick={onBack}>
          {l.back}
        </button>
        {busy ? (
          <button type="button" data-live-stop onClick={stop}>
            {l.cancel}
          </button>
        ) : (
          ready && (
            <button type="button" data-live-send disabled={!question.trim()} onClick={() => void send()}>
              {l.send}
            </button>
          )
        )}
      </div>
    </>
  );
}

import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../data/repository';
import { tr } from './common';
import { labels } from './labels';
import { pairPanelLabels } from './pairPanelLabels';
import { reportLabels } from './reportLabels';
import { ReadingSize } from './ReadingSize';
import { PairSeal } from './PairSeal';
import { PrintAction } from './PrintAction';
import { pairEpub } from './pairEpub';
import './pairBook.css';

export type Chapter = { id: string; title: string; body: ReactNode; extraClass?: string };

function bookLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    contents: t('目录', 'Contents', 'Kandungan', 'பொருளடக்கம்'),
    previous: t('上一章', 'Previous', 'Sebelumnya', 'முந்தையது'),
    next: t('下一章', 'Next', 'Seterusnya', 'அடுத்தது'),
    save: t('下载电子书 · EPUB', 'Download EPUB', 'Muat turun EPUB', 'EPUB பதிவிறக்கம்'),
    confirm: t('确认下载', 'Confirm download', 'Sahkan muat turun', 'பதிவிறக்கத்தை உறுதிசெய்'),
    consent: t(
      '电子书会保留勾选的内容，即使隐藏生日也可能认出当事人。请先征得双方同意，并留意阅读器的云同步设置。',
      'The file keeps selected details and may identify you even without birthdays. Get both people’s permission and check your reader’s cloud sync settings.',
      'Fail menyimpan maklumat pilihan dan boleh mendedahkan identiti walaupun tanpa tarikh lahir. Dapatkan izin kedua-duanya dan semak tetapan awan pembaca.',
      'தேர்ந்தெடுத்த விவரங்கள் கோப்பில் இருக்கும். பிறந்த தேதியின்றியும் அடையாளம் தெரியலாம். இருவரிடமும் அனுமதி பெற்று வாசிப்புச் செயலியின் மேக ஒத்திசைவைச் சரிபார்க்கவும்.',
    ),
    error: t(
      '电子书未生成。请重试或保存为 PDF。',
      'Could not create the book. Retry or save a PDF.',
      'Buku gagal dijana. Cuba lagi atau simpan PDF.',
      'நூலை உருவாக்க முடியவில்லை. மீண்டும் முயலவும் அல்லது PDF ஆகச் சேமிக்கவும்.',
    ),
  };
}

function Download({ locale }: { locale: Locale }) {
  const [state, set] = useState<'ready' | 'confirm' | 'saving' | 'failed'>('ready');
  const consent = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // The browser can anchor the replacement button and hide the new warning above it.
    if (state === 'confirm') {
      consent.current?.focus({ preventScroll: true });
      consent.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [state]);
  const l = bookLabels(locale),
    base = labels(locale);
  async function save(button: HTMLButtonElement) {
    const article = button.closest('.pair-report')?.querySelector<HTMLElement>('.pair-sheet');
    if (!article) return;
    set('saving');
    try {
      const result = await pairEpub(article, locale, pairPanelLabels(locale).coverTitle, l.contents);
      // Closing the report or revising the selection cancels an in-flight download.
      if (!article.isConnected) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(result);
      link.download = 'couple-' + locale + '.epub';
      try {
        link.click();
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
      set('ready');
    } catch {
      set('failed');
    }
  }
  if (state === 'confirm')
    return (
      <div className="pb-consent" ref={consent} tabIndex={-1}>
        <p role="status">{l.consent}</p>
        <button className="pc-go pb-confirm" type="button" onClick={(e) => void save(e.currentTarget)}>
          {l.confirm}
        </button>
        <button className="pc-text" type="button" onClick={() => set('ready')}>
          {base.cancel}
        </button>
      </div>
    );
  return (
    <div>
      {state === 'failed' && <p role="alert">{l.error}</p>}
      <button
        type="button"
        disabled={state === 'saving'}
        className="pc-go pb-download"
        onClick={() => set('confirm')}
      >
        {state === 'saving' ? base.busy : l.save}
      </button>
    </div>
  );
}

const number = (i: number) => String(i + 1).padStart(2, '0');

export function PairBook({ locale, chapters }: { locale: Locale; chapters: Chapter[] }) {
  const l = bookLabels(locale);
  const pair = pairPanelLabels(locale);
  const toc = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const [position, go] = useState<number | null>(null);
  const withIndex = chapters.length >= 4;
  const sheet = (print = false) => (
    <article className="pair-sheet" lang={locale}>
      {chapters.map(({ id, title, body, extraClass }, i) => {
        const extra = id !== 'cover' && id !== 'main';
        return (
          <Fragment key={id}>
            {print && withIndex && id === 'main' && (
              <div className="pb-print-index" id="book-contents">
                <div className="pb-title">
                  <PairSeal />
                  <small>{pair.coverTitle}</small>
                  <h2>{l.contents}</h2>
                </div>
                <div>
                  {chapters.map((entry, index) => (
                    <a key={entry.id} href={'#book-' + entry.id}>
                      <span>{number(index)}</span>
                      <strong>{entry.title}</strong>
                    </a>
                  ))}
                </div>
                <small>{pair.private}</small>
              </div>
            )}
            <section
              id={print ? 'book-' + id : undefined}
              className={
                'pb-page ' +
                (position === null || i === position ? 'pb-visible ' : '') +
                (extra ? 'pair-sheet-extra ' : '') +
                (extraClass ?? '')
              }
              data-chapter={title}
              aria-label={title}
            >
              {extra && (
                <div className="pair-sheet-heading">
                  <PairSeal />
                  <strong>
                    {pair.coverTitle} · {pair.private}
                  </strong>
                  {print && withIndex ? (
                    <a className="pb-number" aria-label={l.contents} href="#book-contents">
                      {number(i)}
                    </a>
                  ) : (
                    <span className="pb-number">{number(i)}</span>
                  )}
                </div>
              )}
              {body}
              {i === chapters.length - 1 && <footer>{reportLabels(locale).warning}</footer>}
            </section>
          </Fragment>
        );
      })}
    </article>
  );
  function read(index: number | null) {
    go(index);
    const el = index === null ? toc.current : reader.current;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'start' });
  }
  const buttons = position !== null && (
    <div className="pb-controls">
      <button
        type="button"
        className="pc-text pb-prev"
        disabled={position === 0}
        onClick={() => read(position - 1)}
      >
        {l.previous}
      </button>
      <button type="button" className="pc-text pb-toc" onClick={() => read(null)}>
        {l.contents}
      </button>
      <button
        type="button"
        className="pc-text pb-next"
        disabled={position === chapters.length - 1}
        onClick={() => read(position + 1)}
      >
        {l.next}
      </button>
    </div>
  );
  return (
    <>
      <div role="navigation" className="pb-index" ref={toc} tabIndex={-1} aria-label={l.contents}>
        <div className="pb-title">
          <PairSeal />
          <div>
            <small>{pair.coverLine}</small>
            <h3>{l.contents}</h3>
          </div>
          <span>{number(chapters.length - 1)}</span>
        </div>
        <div className="pb-links">
          {chapters.map((ch, i) => (
            <button
              type="button"
              data-read={ch.id}
              aria-current={position === i ? 'page' : undefined}
              key={ch.id}
              onClick={() => read(i)}
            >
              <span>{number(i)}</span>
              {ch.title}
            </button>
          ))}
        </div>
      </div>
      <div className="pb-export">
        <Download locale={locale} />
        <PrintAction locale={locale} sheet={sheet(true)} warning={pair.exportAlert} />
      </div>
      <div className="pb-reader" tabIndex={-1} ref={reader}>
        <ReadingSize locale={locale} />
        {buttons}
        {position !== null && (
          <div className="pb-progress" role="status">
            {number(position)} / {number(chapters.length - 1)} · {chapters[position]!.title}
            <progress max={chapters.length} value={position + 1} aria-label={chapters[position]!.title} />
          </div>
        )}
        {sheet()}
        {buttons}
      </div>
    </>
  );
}

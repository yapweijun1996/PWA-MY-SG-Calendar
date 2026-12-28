import type { ReactNode } from 'react';
import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { branches, stems, tr } from './common';
import type { BaziResult } from './protocol';
import { known } from './baziStrengthRules';
import { dayunLabels } from './dayunLabels';
import { elementLine } from './timelineCalendarLabels';
import { baziInsight, interpret, hiddenLocations, type BaZiInsight } from './baziInsight';
import { readingLabels } from './readingLabels';
import { roleThemes } from './baziInsightWork';
import { baziLesson } from './baziLesson';
import { ReadingGuide } from './ReadingGuide';
import './baziReading.css';

export function readingTitle(locale: Locale) {
  return tr(
    locale,
    '八字白话解读',
    'Your pillars explained',
    'Empat tiang dijelaskan',
    'நான்கு தூண்களின் விளக்கம்',
  );
}

// A line is drawn only for an actual generating path among verified visible stems.
function GeneratingPath({ chart, locale }: { chart: BaZiInsight; locale: Locale }) {
  const at = (family: number) => chart.visible.find((row) => row.family === family)?.stem;
  const day = chart.day.stem;
  const candidates = [
    [at(3), at(4), day],
    [day, at(1), at(2)],
    [at(1), at(2), at(3)],
    [at(4), day, at(1)],
  ];
  const path = candidates.find((xs): xs is number[] => xs.every((x) => x !== undefined));
  if (!path) return null;
  const b = baziLabels(locale);
  const labels = path.map(
    (s) => stems[s] + (locale === 'zh-Hans' ? '' : ' ') + b.elements[Math.floor(s / 2)],
  );
  const relation = tr(locale, '生', 'nourishes', 'menjana', 'வளர்க்கிறது');
  return (
    <div className="bz-flow" role="img" aria-label={labels.join(' ' + relation + ' ')}>
      {path.map((s) => (
        <div key={s} data-master={s === day} aria-hidden="true">
          <strong lang="zh-Hans">
            {stems[s]}
            {locale === 'zh-Hans' && b.elements[Math.floor(s / 2)]}
          </strong>
          {locale !== 'zh-Hans' && <span>{b.elements[Math.floor(s / 2)]}</span>}
        </div>
      ))}
    </div>
  );
}

export function BaziReading({
  locale,
  result,
  interactive = false,
  evidence,
}: {
  locale: Locale;
  result: BaziResult;
  interactive?: boolean;
  evidence?: ReactNode;
}) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const l = baziLabels(locale);
  const rl = readingLabels(locale);
  const chart = baziInsight(result);
  const indices = [0, 1, 3] as const;
  if (!chart) {
    const gap = result.pillars[2];
    const stable = indices.flatMap((i) => {
      const p = result.pillars[i];
      return p && known(p) ? [l.names[i] + ' ' + stems[p.stem] + branches[p.branch]] : [];
    });
    return (
      <div className="bz-reading">
        <h3 tabIndex={-1}>{readingTitle(locale)}</h3>
        <p data-reading="main" className="pc-meaning">
          <span className="bz-cue">{rl.main}</span>
          {(gap && l.reason(gap, 2)) || l.noMaster}
        </p>
        {evidence ??
          (stable.length > 0 && (
            <p data-reading="evidence">
              <span className="bz-cue">{rl.evidence}</span>
              {stable.join(' · ')}
            </p>
          ))}
        <p>
          {t(
            '日柱的第一个字是比较其他天干的起点。它还没定下来，所以这里先不解读十神。',
            'The first character of the day pillar is the reference for every comparison. Until it is known, the Ten Gods cannot be read.',
            'Aksara pertama tiang hari menjadi asas setiap perbandingan. Selagi belum pasti, Sepuluh Dewa tidak dapat dibaca.',
            'நாள் தூணின் முதல் எழுத்தே ஒப்பீட்டின் அடிப்படை. அது உறுதியாகும் வரை பத்து தெய்வங்களின் தொடர்பை விளக்க முடியாது.',
          )}
        </p>
      </div>
    );
  }
  const { day, visible } = chart;
  const { title, work, basis, branchReading, resourceReading, limit, main, example, check } = interpret(
    chart,
    locale,
  );
  const themes = roleThemes(locale);
  const dm = stems[day.stem]!;

  const { polarity } = dayunLabels(locale);
  const element = l.elements[day.element]!;
  return (
    <div className="bz-reading">
      <h3 tabIndex={-1}>{readingTitle(locale)}</h3>
      <p data-reading="main" className="pc-meaning">
        <span className="bz-cue">{rl.main}</span>
        {main ||
          t(
            '能认出日主，其他天干还无法核对，暂不推断做事方式。',
            'The day master is known. Other stems are unverified, so a work style cannot be inferred.',
            'Tuan hari diketahui. Batang lain belum disahkan, maka cara bekerja belum dapat ditafsirkan.',
            'நாள் அதிபதி தெரிகிறது. மற்ற தண்டுகள் உறுதியாகாததால் வேலைமுறையைக் கூற முடியாது.',
          )}
      </p>
      <div data-reading="evidence">
        <span className="bz-cue">{rl.evidence}</span>
        {evidence ?? (
          <div className="bz-identity">
            {l.names.map((name, index) => {
              const col = index === 2 ? day : visible.find((row) => row.index === index);
              return (
                <div key={index} data-day={index === 2}>
                  <span>{name}</span>
                  {col ? (
                    <strong lang="zh-Hans">{stems[col.stem]! + branches[col.branch]}</strong>
                  ) : (
                    <span className="bz-unconfirmed">{t('未定', 'Unknown', 'Belum pasti', 'தெரியாது')}</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <p className="bz-reading-key">
          {t(
            `日柱开头的${dm}叫日主。其他天干与它的关系叫十神。生指滋养，克指制约。`,
            `The day pillar starts with ${dm}, the day master. The Ten Gods name how other stems relate to it. Generating means nourishing, controlling means restraining.`,
            `Aksara pertama tiang hari, ${dm}, ialah tuan hari. Sepuluh dewa menamakan hubungan batang lain dengannya. Menjana bermaksud menyokong, mengawal bermaksud mengehadkan.`,
            `நாள் தூணின் முதல் குறியான ${dm} நாள் அதிபதி. மற்ற தண்டுகளுடனான தொடர்புகளுக்குப் பத்து தெய்வங்கள் எனப் பெயர். வளர்த்தல் என்பது ஆதரவு, கட்டுப்படுத்தல் என்பது வரம்பு.`,
          )}
        </p>
      </div>
      <div className={visible.length ? 'bz-reading-scene' : undefined} data-reading="meaning">
        <span className="bz-cue">{rl.meaning}</span>
        <p>
          <strong>{title}</strong>
          {locale !== 'zh-Hans' && work && ' '}
          {work}
        </p>
        <GeneratingPath chart={chart} locale={locale} />
      </div>
      {example && (
        <div className="bz-life">
          <p data-reading="example">
            <span className="bz-cue">{rl.example}</span>
            {example}
          </p>
          <p data-reading="check">
            <span className="bz-cue">{rl.check}</span>
            {check}
          </p>
        </div>
      )}
      {interactive && <ReadingGuide locale={locale} lesson={baziLesson(chart, locale)} />}
      <h4>{t('月令与根气', 'Season and roots', 'Musim dan akar', 'பருவமும் வேர்களும்')}</h4>
      <p className="bz-reading-basis">{basis}</p>
      {branchReading && (
        <>
          <h4>
            {t(
              '日支与相处',
              'The day branch and relationships',
              'Cabang hari dan hubungan',
              'நாள் கிளையும் உறவுகளும்',
            )}
          </h4>
          <p className="bz-reading-context">{branchReading}</p>
        </>
      )}
      {resourceReading && (
        <>
          <h4>{t('能力与回报', 'Skills and returns', 'Kemahiran dan hasil', 'திறனும் பயனும்')}</h4>
          <p className="bz-resources">{resourceReading}</p>
        </>
      )}
      <h4>{t('逐柱核对', 'Evidence by pillar', 'Bukti mengikut tiang', 'தூண் வாரியான ஆதாரம்')}</h4>
      <div className="bz-reading-evidence">
        {indices.map((index) => {
          const p = result.pillars[index];
          const row = visible.find((v) => v.index === index);
          if (!p || !row || !known(p))
            return (
              <p className="bz-reading-gap" key={index}>
                {l.names[index]} ·{' '}
                {(p && l.reason(p, index)) ||
                  t(
                    '这柱的十神无法核对，暂不解读。',
                    'This relationship could not be verified.',
                    'Hubungan ini tidak dapat disahkan.',
                    'இந்தத் தொடர்பை உறுதிப்படுத்த முடியவில்லை.',
                  )}
              </p>
            );
          const same = visible.find((v) => v.stem === row.stem && v.index < index);
          const roots = chart.hidden.filter((h) => h.family === row.family);
          const anchors = hiddenLocations(roots, locale);
          return (
            <div key={index} data-pillar-index={index}>
              <strong>
                {l.names[index]} {stems[p.stem]}
                {branches[p.branch]} · {l.gods[row.god]}
              </strong>
              <span>
                {elementLine(locale, row.god, element, l.elements[p.element]!)} · {polarity[row.god % 2]}
              </span>
              <p className="bz-theme">{themes[row.god]}</p>
              <p>
                {same
                  ? t(
                      `与${l.names[same.index]}同干，同一关系不重复计强弱。`,
                      `Same stem as ${l.names[same.index]}. Repetition alone adds no weight.`,
                      `Batang sama dengan ${l.names[same.index]}. Pengulangan tidak menambah kekuatan.`,
                      `${l.names[same.index]} தூணின் அதே தண்டு. மீண்டும் வருவதால் மட்டும் வலிமை கூடாது.`,
                    )
                  : anchors
                    ? t(
                        `地支中的同类根 · ${anchors}`,
                        `Roots of this element · ${anchors}`,
                        `Akar unsur ini · ${anchors}`,
                        `இத்தனிமத்தின் வேர்கள் · ${anchors}`,
                      )
                    : t(
                        '已知地支中未见同类根。',
                        'No root of this element in known branches.',
                        'Tiada akar unsur ini dalam cabang yang diketahui.',
                        'தெரிந்த கிளைகளில் இந்தத் தனிமத்திற்கு வேர் இல்லை.',
                      )}
              </p>
            </div>
          );
        })}
      </div>
      <p className="bz-reading-limit">{limit}</p>
    </div>
  );
}

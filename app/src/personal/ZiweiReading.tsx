import type { Locale } from '../data/repository';
import { branches, stems, tr } from './common';
import { readingLabels } from './readingLabels';
import { ziweiInsight } from './ziweiInsight';
import { ziweiLesson } from './ziweiLesson';
import { ReadingGuide } from './ReadingGuide';
import { ziweiLabels } from './ziweiLabels';
import { layerLabels } from './ziweiLayerLabels';
import type { Chart } from './ziweiLayers';
import './ziweiReading.css';

export function ZiweiReading({
  locale,
  chart,
  selected,
  showHua = false,
  interactive = false,
}: {
  locale: Locale;
  chart: Chart;
  selected: number;
  showHua?: boolean;
  interactive?: boolean;
}) {
  const reading = ziweiInsight(chart, locale, selected);
  if (!reading) return null;
  const { selected: seat, opposite: across } = reading.facts;
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const z = ziweiLabels(locale);
  const rl = readingLabels(locale);
  const name = (id: number) => z.palaces[id]! + (locale === 'zh-Hans' && id !== 0 ? '宫' : '');
  const opposite = t('对宫', 'Opposite', 'Bertentangan', 'எதிர்');
  const acrossLabel = t(
    '对宫就是正对面的宫位',
    'The palace directly opposite',
    'Istana yang berhadapan',
    'நேரெதிரில் உள்ள இடம்',
  );
  const empty = seat.stars.length === 0;
  const placement = (s: typeof seat) => (
    <>
      {name(s.id)}{' '}
      <span lang="zh-Hans">
        {stems[s.stem]}
        {branches[s.branch]}
      </span>{' '}
      · {s.stars.map((i) => z.stars[i]).join(' / ') || z.empty}
    </>
  );
  return (
    <div className="zw-reading" lang={locale}>
      <h4>
        {name(seat.id)} · {t('本命解读', 'Natal reading', 'Bacaan kelahiran', 'பிறப்பு விளக்கம்')}
      </h4>
      <div className="zw-reply">
        <p className="pc-meaning" data-zw-part="main">
          <strong>{rl.main}</strong> {reading.main}
        </p>
        <p data-zw-part="evidence">
          <strong>{rl.evidence}</strong> {placement(seat)}
          <span className="zw-across">
            {empty ? acrossLabel : opposite} · {placement(across)}
          </span>
          <span className="zw-terms">
            {t(
              '宫名说的是生活话题，主星是解读这一格的传统符号。',
              'A palace names a topic. Major stars are the traditional symbols used to read it.',
              'Nama istana menunjukkan topik. Bintang utama ialah simbol tradisional untuk menafsirkannya.',
              'கட்டத்தின் பெயர் ஒரு தலைப்பைக் குறிக்கும். முதன்மை நட்சத்திரங்கள் அதை விளக்கும் மரபுக் குறிகள்.',
            )}
          </span>
        </p>
        <p data-zw-part="meaning">
          <strong>{rl.meaning}</strong> {reading.meaning}
          {empty && across.stars.length > 0 && (
            <span className="zw-axis-reading">{(locale === 'zh-Hans' ? '' : ' ') + reading.axisText}</span>
          )}
        </p>
        {reading.example && (
          <p data-zw-part="example" data-palace={reading.examplePalace}>
            <strong>
              {rl.example}
              {reading.examplePalace === across.id && ' · ' + opposite + ' ' + name(across.id)}
            </strong>{' '}
            {reading.example}
          </p>
        )}
      </div>
      <p className="zw-across" data-zw-part="check">
        <strong>{rl.check}</strong> {reading.limit}
      </p>
      {interactive && <ReadingGuide locale={locale} lesson={ziweiLesson(reading, locale)} />}
      {!empty && (
        <>
          <h4>
            {acrossLabel} · {name(across.id)}
          </h4>
          <p className="zw-axis-reading">{reading.axisText}</p>
        </>
      )}
      <h4>{t('三合两宫', 'Two trines', 'Dua istana serangkai', 'இரு முக்கோண இடங்கள்')}</h4>
      <p className="zw-terms">
        {t(
          '从本宫往两边各走四格。这两宫和本宫、对宫合看，叫三方四正。',
          'Count four places each way. These two trines, this palace and its opposite form the four positions read together.',
          'Kira empat petak ke setiap arah. Dua istana ini dibaca bersama istana semasa dan istana bertentangan.',
          'இருபுறமும் நான்கு கட்டங்கள் எண்ணுங்கள். அந்த இரண்டும் இங்குள்ள இடமும் எதிரில் உள்ள இடமும் சேர்த்து வாசிக்கப்படும்.',
        )}
      </p>
      {reading.trines.map((line) => (
        <p className="zw-trine-reading" key={line}>
          {line}
        </p>
      ))}
      <p className="zw-context">{reading.context}</p>
      {showHua && reading.changes.length > 0 && (
        <>
          <h4>{layerLabels(locale).names.hua}</h4>
          {reading.changes.map((line) => (
            <p className="zw-change-reading" key={line}>
              {line}
            </p>
          ))}
        </>
      )}
    </div>
  );
}

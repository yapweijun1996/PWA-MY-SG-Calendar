import { useState } from 'react';
import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { known } from './baziStrengthRules';
import { baziLabels } from './baziLabels';
import { tr } from './common';
import { contactEvidence } from './pairContacts';
import { selectionPositions } from './pairSelection';
import { pairLabels } from './pairLabels';
import { pairHighlights, type compareCharts } from './pairRules';
import type { Couple } from './pairReadingRules';
import './pairHighlights.css';

type Kind = 'bond' | 'friction';
type Entry = ReturnType<typeof pairHighlights>[Kind][number];

function language(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('合盘总览', 'Both charts at a glance', 'Gambaran kedua-dua carta', 'இரு ஜாதகங்களின் கண்ணோட்டம்'),
    scope: t(
      '这里对照双方所有已知的柱，不随上方选柱改变。',
      'This overview uses all known pillars, whatever you select above.',
      'Semua tiang yang diketahui dibandingkan di sini tanpa mengira pilihan di atas.',
      'மேலே எதைத் தேர்ந்தெடுத்தாலும் இங்கு இருவரின் தெரிந்த தூண்கள் அனைத்தும் ஒப்பிடப்படும்.',
    ),
    invitation: t(
      '双方都愿意认识彼此吗？',
      'Would both people like to meet?',
      'Adakah kedua-duanya mahu berkenalan?',
      'இருவரும் ஒருவரையொருவர் அறிந்துகொள்ள விரும்புகிறார்களா?',
    ),
    limit: t(
      '先问本人，命盘无法代答。',
      'Ask each person first. A chart cannot answer for them.',
      'Tanya setiap orang dahulu. Carta tidak boleh menjawab bagi pihak mereka.',
      'முதலில் இருவரிடமும் கேளுங்கள். ஜாதகம் இதற்குப் பதில் தராது.',
    ),
    questions: [
      t(
        '从小养成的习惯，哪些想保留？',
        'Which habits from childhood would you like to keep?',
        'Tabiat sejak kecil mana yang ingin dikekalkan?',
        'சிறுவயதுப் பழக்கங்களில் எவற்றைத் தொடர விரும்புகிறீர்கள்?',
      ),
      t(
        '平时喜欢怎么安排空闲时间？',
        'How do you like to spend your free time?',
        'Bagaimana anda suka mengisi masa lapang?',
        'ஓய்வு நேரத்தை எப்படி செலவிட விரும்புகிறீர்கள்?',
      ),
      t(
        '怎样的交流节奏让你觉得自在？',
        'What pace of conversation feels comfortable?',
        'Rentak perbualan bagaimana yang selesa bagi anda?',
        'எந்த வேகத்தில் உரையாடுவது உங்களுக்கு இயல்பாக இருக்கும்?',
      ),
      t(
        '未来几年，最想把时间花在哪里？',
        'What would you like to make time for in the next few years?',
        'Dalam beberapa tahun akan datang, masa ingin diluangkan untuk apa?',
        'வரும் ஆண்டுகளில் எதற்கு நேரம் ஒதுக்க விரும்புகிறீர்கள்?',
      ),
    ],
    both: t('两盘', 'Both charts', 'Kedua-dua carta', 'இரு ஜாதகங்களும்'),
    unknown: t('未定', 'unknown', 'belum pasti', 'உறுதியாகவில்லை'),
    bond: t('盘里的配对', 'Pairs in the charts', 'Padanan dalam carta', 'ஜாதக இணைவுகள்'),
    friction: t(
      '可多了解的差异',
      'Differences to explore',
      'Perbezaan untuk diterokai',
      'அறிய வேண்டிய வேறுபாடுகள்',
    ),
    unavailable: t(
      '双方已知的柱不足，暂时无法判断。',
      'There are no known pillars to compare across the two charts.',
      'Tiada pasangan tiang yang pasti untuk dibandingkan.',
      'இரு வரைபடங்களிலும் ஒப்பிடத் தேவையான தூண்கள் உறுதியாகவில்லை.',
    ),
    empty: t(
      '已知的柱之间没找到五合、六合、冲、刑或害。不能据此判断两人是否合适。',
      'No listed pairing, clash, Xing or harm appears between known pillars. This says nothing about compatibility.',
      'Tiada gabungan, pertembungan, Xing atau Hai pada tiang yang diketahui. Ini tidak menentukan keserasian.',
      'தெரிந்த தூண்களில் இணைவு, மோதல், சிங் அல்லது ஹாய் இல்லை. இதனால் பொருத்தத்தைத் தீர்மானிக்க இயலாது.',
    ),
    none: t(
      '已知的柱里没找到这类组合。',
      'No such link appears between the known pillars.',
      'Tiada kaitan ini pada tiang yang diketahui.',
      'தெரிந்த தூண்களில் இந்த இணைப்பு இல்லை.',
    ),
    see: t('看原盘依据', 'Find in table', 'Lihat jadual', 'அட்டவணை'),
    more: t('换一组', 'Next pair', 'Seterusnya', 'அடுத்தது'),
  };
}

// A comparison can appear in both groups. Keep the full evidence in each,
// but explain only that group's question, so the two readings complement each other.
function meaning({ links }: Entry, kind: Kind, locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  if (kind === 'bond') {
    const stem = links.includes('stem');
    const branch = links.includes('combine');
    if (stem && branch)
      return t(
        '两个柱的前一个字相合，后一个字也相合。两处配对可以提示从共同点聊起，实际想法还得各自说。',
        'Both the first and second signs pair up. This can prompt a question about common ground. Only the people involved can say what they share.',
        'Aksara pertama dan kedua masing-masing berpasangan. Ini boleh membuka soalan tentang persamaan. Jawapan sebenar datang daripada setiap orang.',
        'முதல் எழுத்துகளும் இரண்டாம் எழுத்துகளும் இணைகின்றன. எது பொதுவானது என்று கேட்கலாம். அதை இருவருமே தெரிவிக்க முடியும்.',
      );
    if (branch)
      return t(
        '两个柱的后一个字相合。传统上会从平时的习惯去看，可以问问各自偏好什么做法。',
        'The second signs pair up. A traditional reading looks at habits. Ask how each person prefers to do things.',
        'Aksara kedua berpasangan. Bacaan tradisional melihat tabiat. Tanya cara yang disukai oleh setiap orang.',
        'இரண்டாவது எழுத்துகள் இணைகின்றன. மரபில் பழக்கத்தைப் பார்ப்பார்கள். எப்படிச் செய்வது பிடிக்கும் என ஒவ்வொருவரிடமும் கேட்கலாம்.',
      );
    return t(
      '两个柱的前一个字相合。可以先问各自重视什么，再听听答案里有没有共同点。',
      'The first signs pair up. Ask what matters to each person and listen for any common ground.',
      'Aksara pertama berpasangan. Tanya apa yang penting bagi setiap orang dan lihat jika ada persamaan.',
      'முதல் எழுத்துகள் இணைகின்றன. இருவரிடமும் எது முக்கியம் எனக் கேட்டால் ஏதேனும் ஒற்றுமை உள்ளதா என அறியலாம்.',
    );
  }
  if (links.includes('clash'))
    return t(
      '「冲」可以从方向和节奏两方面看。各自希望的结果是什么，又想按什么步调来？',
      'A clash can prompt two questions. What outcome would each person like, and at what pace?',
      'Pertembungan boleh dilihat dari segi arah dan rentak. Apakah hasil dan rentak pilihan masing-masing?',
      'மோதலை இலக்கு, வேகம் என இரு கோணங்களில் பார்க்கலாம். ஒவ்வொருவரும் விரும்பும் முடிவும் வேகமும் என்ன?',
    );
  if (links.includes('harm') && links.includes('punish'))
    return t(
      '「刑」和「害」同时出现。可以分开问两件事，哪些界限很重要，哪些期待需要说清楚？',
      'Both Xing and harm appear. Which boundaries matter, and which expectations need to be stated clearly?',
      'Xing dan Hai muncul bersama. Apakah batas yang penting dan jangkaan yang perlu dijelaskan?',
      'சிங், ஹாய் இரண்டும் உள்ளன. எந்த எல்லைகள் முக்கியம், எந்த எதிர்பார்ப்புகளைத் தெளிவுபடுத்த வேண்டும்?',
    );
  if (links.includes('harm'))
    return t(
      '「害」是地支关系的名称。这里可以问，哪些期待需要直接说出来，才不用互相猜？',
      'Harm names a link between the second signs. Which expectations would each person prefer to state explicitly?',
      'Hai ialah nama kaitan antara aksara kedua. Jangkaan mana yang ingin dinyatakan dengan jelas?',
      'ஹாய் என்பது இரண்டாவது எழுத்துகளுக்கு இடையேயான தொடர்பின் பெயர். எந்த எதிர்பார்ப்பைத் தெளிவாகச் சொல்ல விரும்புகிறீர்கள்?',
    );
  return t(
    '「刑」是传统上看规矩和界限的线索。哪些事可以商量，哪些事想自己决定？',
    'Xing traditionally invites a question about boundaries. What is open to discussion, and what should remain an individual choice?',
    'Xing mengajak kita melihat batas. Hal apa yang boleh dibincangkan dan apa yang ingin diputuskan sendiri?',
    'மரபில் சிங் எல்லைகளைக் குறிக்கலாம். எதைப் பேசலாம், எதைத் தனியாக முடிவு செய்ய விரும்புகிறீர்கள்?',
  );
}

type Props = {
  locale: Locale;
  charts: Couple;
  grid: ReturnType<typeof compareCharts>['grid'];
  inspect?: (row: number, col: number) => void;
};
export function PairHighlights({ locale, charts, grid, inspect }: Props) {
  const l = language(locale);
  const { names } = baziLabels(locale);
  const fields = selectionPositions(locale);
  const { people } = pairLabels(locale);
  function gap(index: number) {
    const unavailable = people.filter((_, side) => {
      const p = charts[side]?.pillars[index];
      return !p || !known(p);
    });
    if (!unavailable.length) return null;
    return [unavailable.length === 2 ? l.both : unavailable[0], l.unknown].join(
      locale === 'zh-Hans' ? '' : ' ',
    );
  }
  const groups = pairHighlights(grid);
  const comparable = grid.some((row) => row.some((links) => links !== null));
  const [indexes, set] = useState({ bond: 0, friction: 0 });
  const noMatches = !groups.bond.length && !groups.friction.length;
  return (
    <div className={'pair-highlights' + (inspect ? '' : ' is-print')} lang={locale}>
      {inspect && (
        <div className="ph-head">
          <h3>{l.title}</h3>
          <p className="ph-scope">{l.scope}</p>
        </div>
      )}
      <p className="ph-limit">
        <strong>{l.invitation}</strong> {l.limit}
      </p>
      <dl className="ph-topics">
        {names.map((name, i) => (
          <div key={i} data-pillar={i}>
            <dt>
              <strong>{name}</strong> · {fields[i]}
              <small>{gap(i)}</small>
            </dt>
            <dd>{l.questions[i]}</dd>
          </div>
        ))}
      </dl>
      {noMatches ? (
        <p className="ph-empty">{comparable ? l.empty : l.unavailable}</p>
      ) : (
        <div className="ph-sides">
          {(['bond', 'friction'] as const).map((kind) => {
            const rows = groups[kind],
              index = indexes[kind] < rows.length ? indexes[kind] : 0,
              entry = rows[index];
            return (
              <div className="ph-side" key={kind} data-kind={kind}>
                <h4>
                  <Icon name={kind === 'bond' ? 'heart' : 'layers'} />
                  {l[kind]}
                </h4>
                {entry ? (
                  <>
                    <div
                      aria-live={inspect ? 'polite' : undefined}
                      aria-atomic={inspect ? 'true' : undefined}
                    >
                      <strong className="ph-topic">
                        {entry.i === entry.j ? fields[entry.i] : fields[entry.i] + ' × ' + fields[entry.j]}
                      </strong>
                      <p className="ph-reference">{contactEvidence(charts, entry, locale)}</p>
                      <p className="ph-meaning">{meaning(entry, kind, locale)}</p>
                    </div>
                    {inspect && (
                      <div className="ph-actions">
                        <button
                          type="button"
                          className="pc-text ph-find"
                          data-cell={entry.i + '-' + entry.j}
                          aria-label={l.see + ' · ' + l[kind]}
                          onClick={() => inspect(entry.i, entry.j)}
                        >
                          {l.see}
                          <Icon name="down" />
                        </button>
                        {rows.length > 1 && (
                          <button
                            type="button"
                            className="pc-text ph-next"
                            aria-label={l.more + ' · ' + l[kind] + ' ' + (index + 1) + '/' + rows.length}
                            onClick={() => set({ ...indexes, [kind]: (index + 1) % rows.length })}
                          >
                            {l.more} {index + 1}/{rows.length}
                            <Icon name="right" />
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <p>{l.none}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

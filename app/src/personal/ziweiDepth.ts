import type { Locale } from '../data/repository';
import { branches, stems, tr } from './common';
import { ziweiLabels } from './ziweiLabels';
import { layerLabels } from './ziweiLayerLabels';
import { fourChanges, natalLayers, type Chart } from './ziweiLayers';

export const depthMethod = 'ziwei-depth/v2';

// Volume 2, revision 1963110. Each row follows Star ID, each column Zi..Hai.
// Digits encode seven distinct textual categories, never a score or magnitude.
const dignityByStar = [
  '401121001121',
  '062134062134',
  '651011122456',
  '102304102304',
  '153440651440',
  '430436430436',
  '000202102102',
  '001666553110',
  '104306104306',
  '150061150061',
  '000622020622',
  '010006016206',
  '100104100104',
  '012614012614',
] as const;

export function dignity(star: number, branch: number) {
  const code = dignityByStar[star]?.[branch];
  return code === undefined ? null : Number(code);
}

export function depthLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '三方四正 · 飞星四化',
      'Related palaces and flying stars',
      'Istana berkaitan dan bintang terbang',
      'தொடர்புள்ள இடங்களும் பறக்கும் நட்சத்திரங்களும்',
    ),
    relations: t(
      '三方四正 · 庙旺利陷',
      'Four palaces · traditional grades',
      'Empat istana · gred tradisi',
      'நான்கு இடங்கள் · மரபு நிலைகள்',
    ),
    source: t('本宫', 'Selected', 'Pilihan', 'தேர்வு'),
    trine: t('三合', 'Trine', 'Trigon', 'முக்கோணம்'),
    opposite: t('对宫', 'Opposite', 'Bertentangan', 'எதிர்'),
    flight: t('飞星四化', 'Palace Si Hua', 'Si Hua istana', 'இடத்தின் ஸி ஹுவா'),
    self: t('自化', 'Self', 'Sendiri', 'சுயம்'),
    leap: t(
      '闰月，右弼位置未定',
      'Leap month · You Bi unresolved',
      'Bulan lompat · You Bi belum pasti',
      'அதிக மாதம் · You Bi இடம் உறுதியில்லை',
    ),
    grades: {
      'zh-Hans': ['庙', '旺', '得地', '利', '平', '不得地', '陷'],
      en: ['Temple', 'Strong', 'Well placed', 'Favourable', 'Neutral', 'Poorly placed', 'Fallen'],
      ms: ['Miao', 'Kuat', 'Sesuai', 'Baik', 'Neutral', 'Kurang sesuai', 'Jatuh'],
      ta: ['மியாவ்', 'வலிமை', 'தக்க இடம்', 'சாதகம்', 'நடுநிலை', 'தகாத இடம்', 'வீழ்ச்சி'],
    }[locale],
    note: t(
      '按《紫微斗数全书》卷二标注十四主星的传统等级。飞星取起宫的宫干，星在本宫则标自化。仅作文化参考。',
      'Volume 2 of Zi Wei Dou Shu Quan Shu supplies the traditional grades for 14 major stars. The source palace stem determines Si Hua. Self means the star is in that palace. Cultural reference only.',
      'Gred tradisi 14 bintang utama merujuk Zi Wei Dou Shu Quan Shu jilid 2. Si Hua ikut batang istana asal. Sendiri bererti bintang di istana yang sama. Rujukan budaya sahaja.',
      'Zi Wei Dou Shu Quan Shu தொகுதி 2 இன் மரபுப்படி 14 முதன்மை நட்சத்திரங்களின் நிலைகள் காட்டப்படுகின்றன. ஸி ஹுவா தொடக்க இடத்தின் தண்டைத் தொடரும். சுயம் என்பது அதே இடத்தில் உள்ள நட்சத்திரம். பண்பாட்டுக் குறிப்புக்கு மட்டும்.',
    ),
  };
}

export function ziweiDepth(result: Chart, locale: Locale, selected: number) {
  const palace = result.palaces[selected];
  if (
    !palace ||
    result.palaces.some((p) => !fourChanges[p.stem]) ||
    result.palaces.length !== 12 ||
    result.stars.length !== 14 ||
    new Set(result.palaces.map((p) => p.branch)).size !== 12 ||
    result.palaces.some((p) => !Number.isInteger(p.branch) || p.branch < 0 || p.branch >= 12) ||
    !Number.isInteger(result.hourBranch) ||
    result.hourBranch < 0 ||
    result.hourBranch >= 12 ||
    !Number.isInteger(result.lunar.month) ||
    result.lunar.month < 1 ||
    result.lunar.month > 12 ||
    result.stars.some((b, i) => dignity(i, b) === null)
  )
    return null;
  const l = depthLabels(locale);
  const base = ziweiLabels(locale);
  const layers = layerLabels(locale);
  const byBranch = (branch: number | null) => result.palaces.findIndex((p) => p.branch === branch);
  const palaceName = (id: number) => base.palaces[id] + ' · ' + branches[result.palaces[id]!.branch];
  const relatives = [0, 4, 8, 6].map((offset, index) => {
    const branch = (palace.branch + offset) % 12;
    const id = byBranch(branch);
    const role = [l.source, l.trine, l.trine, l.opposite][index]!;
    const stars = result.stars.flatMap((at, star) => {
      if (at !== branch) return [];
      const grade = dignity(star, branch);
      return grade === null ? [] : [base.stars[star] + ' (' + l.grades[grade] + ')'];
    });
    return { id, role, heading: role + ' · ' + palaceName(id), value: stars.join(' · ') || base.empty };
  });
  const { auxiliary } = natalLayers(result);
  const placements = [...result.stars, ...auxiliary];
  const names = [...base.stars, ...layers.stars];
  // Keep each palace as a distinct source even when two palace stems coincide.
  // Both directions use the same paths. Unknown targets cannot become incoming links.
  const paths = result.palaces.flatMap(({ stem }, source) =>
    fourChanges[stem]!.map((star, change) => {
      const branch = placements[star] ?? null;
      const id = byBranch(branch);
      const heading = layers.changes[change] + ' · ' + names[star];
      const value = id === -1 ? l.leap : palaceName(id) + (id === source ? ' · ' + l.self : '');
      return {
        key: source * 4 + change,
        source,
        id,
        heading,
        value,
        origin: base.palaces[source] + ' ' + stems[stem],
        opposite: branch === null ? -1 : byBranch((branch + 6) % 12),
      };
    }),
  );
  const flights = paths.filter((p) => p.source === selected);
  const incoming = paths.filter((p) => p.id === selected);
  return {
    relations: l.relations,
    relatives,
    flight: l.flight + ' · ' + base.palaces[selected] + ' ' + stems[palace.stem],
    flights,
    incoming,
    self: flights.filter((p) => p.id === selected),
    incomplete: paths.some((p) => p.id < 0),
    note: l.note,
  };
}

export type Trace = { mode: 'out' | 'in' | 'self'; key?: number };
type Move = 'visit' | 'trine' | 'opposite' | 'target-opposite' | 'flight';
export type Step = { from: number; to: number; via: Move; trace: Trace };
export type Navigate = (id: number, via?: Move, key?: number) => void;
export type Depth = NonNullable<ReturnType<typeof ziweiDepth>>;
export type Flight = Depth['flights'][number];

export function ziweiDepthReport(result: Chart, locale: Locale, selected: number): string[] {
  const depth = ziweiDepth(result, locale, selected);
  if (!depth) return [];
  return [
    depth.relations,
    ...depth.relatives.map((r) => r.heading + ' — ' + r.value),
    depth.flight,
    ...depth.flights.map((r) => r.heading + ' → ' + r.value),
    depth.note,
  ];
}

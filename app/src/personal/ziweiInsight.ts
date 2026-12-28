import type { Locale } from '../data/repository';
import { branches, tr } from './common';
import type { ZiweiResult } from './protocol';
import { everydayExample } from './ziweiEveryday';
import { palaceReadings } from './ziweiInsightPalaces';
import { starReadings, type Emphasis } from './ziweiInsightStars';
import { ziweiLabels } from './ziweiLabels';
import { layerLabels } from './ziweiLayerLabels';
import { natalLayers } from './ziweiLayers';

function index(n: number, count = 12) {
  return Number.isInteger(n) && n >= 0 && n < count;
}

// Geometric relations use the native branch, never screen order or a cycle role.
export function ziweiFacts(chart: ZiweiResult, selected: number) {
  if ('unavailable' in chart || !index(selected)) return null;
  const { lunar, hourBranch, palaces, stars, body } = chart;
  if (
    !index(lunar.year - 1899, 202) ||
    !index(lunar.month - 1) ||
    !index(lunar.day - 1, 30) ||
    typeof lunar.leap !== 'boolean' ||
    !index(hourBranch) ||
    !index(body) ||
    palaces.length !== 12 ||
    !Array.from(palaces).every((p) => p && index(p.branch) && index(p.stem, 10)) ||
    new Set(palaces.map((p) => p.branch)).size !== 12 ||
    stars.length !== 14 ||
    !Array.from(stars).every((b) => index(b))
  )
    return null;
  const { changes, stem: yearStem } = natalLayers(chart);
  const seats = palaces.map(({ branch, stem }, id) => ({
    branch,
    stem,
    id,
    stars: stars.flatMap((b, star) => (b === branch ? [star] : [])),
    changes: changes.flatMap((x, change) => (x.branch === branch ? [{ star: x.star, change }] : [])),
  }));
  const here = seats[selected]!;
  const at = (branch: number) => seats.find((s) => s.branch === branch % 12)!;
  return {
    selected: here,
    life: seats[0]!,
    body: at(body),
    opposite: at(here.branch + 6),
    trines: [at(here.branch + 4), at(here.branch + 8)],
    yearStem,
    unresolved: changes.flatMap((x, i) => (x.branch === null ? [i] : [])),
  };
}

type Seat = NonNullable<ReturnType<typeof ziweiFacts>>['selected'];
function compare(locale: Locale, one: Emphasis, two: Emphasis) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  if (one === two) {
    return {
      agree: t(
        '两边都重沟通，要分清听懂对方和同意对方',
        'Both stress dialogue. Understanding and agreeing are different',
        'Kedua-duanya menekankan perbincangan. Memahami berbeza daripada bersetuju',
        'இரண்டிலும் உரையாடல் முக்கியம். புரிதலும் சம்மதமும் வேறு',
      ),
      adapt: t(
        '两边都在讲变通，一处调整要留意另一处是否也要跟着改',
        'Both emphasise change. An adjustment on one side may require a second one',
        'Kedua-duanya menekankan perubahan. Perubahan satu pihak mungkin memerlukan penyesuaian lain',
        'இரண்டிலும் மாற்றம் முக்கியம். ஒன்றில் வரும் மாற்றம் மற்றதையும் பாதிக்கலாம்',
      ),
      lead: t(
        '两边都讲担当，尤其要分清各自的决定权',
        'Both stress responsibility. Check where each person has a say',
        'Kedua-duanya menekankan tanggungjawab. Perhatikan hak membuat keputusan masing-masing',
        'இரண்டிலும் பொறுப்பும் அவரவர் முடிவெடுக்கும் உரிமையும் முக்கியம்',
      ),
      sustain: t(
        '两边都要持续投入，别把同一段时间算给两件事',
        'Both need ongoing support. Avoid counting the same hours twice',
        'Kedua-duanya perlu sokongan berterusan. Elak mengira masa yang sama dua kali',
        'இரண்டுக்கும் தொடர் ஆதரவு தேவை. ஒரே நேரத்தை இருமுறை கணக்கிட முடியாது',
      ),
    }[one];
  }
  const has = (key: Emphasis) => one === key || two === key;
  if (has('lead')) {
    if (has('agree'))
      return t(
        '一边要拍板，一边要协调，听取意见和取得授权是两步',
        'Decisions meet negotiation. Consultation and permission are separate steps',
        'Keputusan bertemu rundingan. Mendengar pendapat berbeza daripada mendapat izin',
        'முடிவுக்கு முன் ஆலோசனை கேட்பதும் அனுமதி பெறுவதும் வேறு',
      );
    if (has('sustain'))
      return t(
        '一边看谁担责，另一边提醒承担这件事还得有余力',
        'Responsibility depends on having capacity to follow through',
        'Tanggungjawab perlu disokong oleh kemampuan menunaikannya',
        'பொறுப்பேற்க அதை நிறைவேற்றும் ஆற்றலும் தேவை',
      );
    return t(
      '一边要定方向，一边要留弹性，先区分哪些能改、哪些要重新商定',
      'Direction meets flexibility. Some changes require a fresh decision',
      'Hala tuju perlu keluwesan. Sesetengah perubahan memerlukan keputusan baharu',
      'திசையும் நெகிழ்வும் இணையும்போது சில மாற்றங்களுக்குப் புதிய முடிவு தேவை',
    );
  }
  if (has('adapt'))
    return has('agree')
      ? t(
          '变动会碰到原先的共识，旧约定能否沿用是关键',
          'When plans change, check whether the original agreement still holds',
          'Apabila rancangan berubah, semak sama ada persetujuan lama masih sesuai',
          'திட்டம் மாறும்போது பழைய உடன்பாடு பொருந்துகிறதா என்பதைப் பார்க்கலாம்',
        )
      : t(
          '新做法要和原来的投入一起算，尤其留意过渡期两边都要顾的部分',
          'A new plan can overlap with earlier commitments during the transition',
          'Rancangan baharu mungkin bertindih dengan komitmen lama semasa peralihan',
          'மாற்றக் காலத்தில் புதிய திட்டமும் பழைய பொறுப்புகளும் ஒரே நேரத்தில் வரலாம்',
        );
  return t(
    '谈妥的分工能否维持，取决于各人实际能拿出的时间',
    'A division of work lasts only if people can spare the time',
    'Pembahagian tugas bergantung pada masa sebenar yang boleh diluangkan',
    'பொறுப்புப் பகிர்வு நீடிக்க ஒவ்வொருவருக்கும் நேரம் தேவை',
  );
}

export function ziweiInsight(chart: ZiweiResult, locale: Locale, selected: number) {
  const facts = ziweiFacts(chart, selected);
  if (!facts) return null;
  const { selected: here, opposite, life, body } = facts;
  const group = [here, opposite, ...facts.trines];
  const z = ziweiLabels(locale);
  const l = layerLabels(locale);
  const zh = locale === 'zh-Hans';
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const end = zh ? '。' : '.';
  const sentence = (...parts: string[]) => parts.join(zh ? end : '. ') + end;
  const name = (s: Seat) => z.palaces[s.id]! + (zh && s.id !== 0 ? '宫' : '');
  const stars = (s: Seat) => s.stars.map((i) => z.stars[i]).join(zh ? '、' : ' / ');
  const readings = starReadings(locale);
  const areas = palaceReadings(locale);
  const lookup = (s: Seat) => readings[s.stars.join('-')];
  const local = lookup(here);
  const other = lookup(opposite);
  // An unknown combination is not an empty palace or a licence to choose one star.
  if (group.some((s) => s.stars.length && !lookup(s))) return null;
  const label = (s: Seat) => name(s) + ' · ' + (stars(s) || z.empty);
  const comparison =
    other && !local
      ? t(
          '只看对面的' + name(opposite),
          'For comparison in ' + name(opposite) + ' only',
          'Sebagai perbandingan di ' + name(opposite) + ' sahaja',
          name(opposite) + ' இடத்தை மட்டும் ஒப்பிட்டுப் பார்த்தால்',
        ) +
        ' · ' +
        areas[opposite.id]![other.emphasis]
      : null;
  const main = local
    ? sentence(areas[selected]![local.emphasis])
    : sentence(
        t(
          name(here) + '是空宫，本宫没有主星',
          name(here) + ' has no major star for a direct reading',
          name(here) + ' tiada bintang utama untuk bacaan langsung',
          name(here) + ' இடத்தில் நேரடியாகப் படிக்க முதன்மை நட்சத்திரம் இல்லை',
        ),
        ...(comparison ? [comparison] : []),
      );
  const meaning = local
    ? sentence(local.meaning)
    : other
      ? sentence(
          t(
            '对宫' + name(opposite) + '的' + stars(opposite) + '只作参照，不能当作本宫主星',
            label(opposite) + ' is a comparison only. Its stars remain opposite',
            label(opposite) + ' hanya untuk perbandingan. Bintangnya kekal di seberang',
            label(opposite) + ' ஒப்பீட்டுக்கு மட்டும். அதன் நட்சத்திரங்கள் எதிரிலேயே இருக்கும்',
          ),
        )
      : sentence(
          t(
            '对宫也缺少主星，不能据此推断这方面的情况',
            'The opposite also has no major star. Neither side supports a reading here',
            'Istana bertentangan juga tiada bintang utama. Tiada asas bacaan di kedua-dua pihak',
            'எதிரிலும் முதன்மை நட்சத்திரம் இல்லை. இரு இடங்களிலும் இதற்கு விளக்கம் தர இயலாது',
          ),
        );
  const summary = (local ? name(here) + ' · ' : '') + main + (zh ? '' : ' ') + meaning;
  // An illustration belongs to its actual seat, including when that seat is
  // opposite an empty one. Without either source there is no illustration.
  const source = local ?? other;
  const examplePalace = local ? selected : other ? opposite.id : null;
  const scene =
    source && examplePalace !== null ? everydayExample(locale, examplePalace, source.emphasis) : null;
  const example = scene && source ? [scene, source.question].join(zh ? '' : ' ') : null;
  const axisText = other
    ? local
      ? sentence(other.meaning, compare(locale, local.emphasis, other.emphasis))
      : sentence(other.meaning)
    : sentence(
        t(
          '对宫没有主星，无法据此判断两边的取向是否一致',
          'The opposite has no major star, so the two sides cannot be compared directly',
          'Tiada bintang utama di seberang untuk perbandingan',
          'எதிரில் ஒப்பிட முதன்மை நட்சத்திரம் இல்லை',
        ),
      );
  const axis = name(opposite) + ' · ' + axisText;
  const trines = facts.trines.map((s) => {
    const focus = lookup(s);
    return label(s) + (focus ? ' · ' + sentence(areas[s.id]![focus.emphasis]) : '');
  });
  const shared = life.id === body.id;
  const coordinates = shared
    ? t('命身同宫', 'Life and Body together', 'Diri dan Jasmani bersama', 'வாழ்வும் உடலும் ஒன்று') +
      ' · ' +
      branches[life.branch]
    : name(life) +
      ' ' +
      branches[life.branch] +
      ' · ' +
      z.body +
      ' ' +
      name(body) +
      ' ' +
      branches[body.branch];
  const relation =
    body === here
      ? shared
        ? t(
            '作决定和落实决定，都从命宫看',
            'Life covers choosing and following through',
            'Diri merangkumi pilihan dan pelaksanaannya',
            'தேர்வும் செயலாக்கமும் வாழ்வில் இணைகின்றன',
          )
        : t(
            '身宫在这里，特别看命宫的取舍怎样落实到这件事上',
            'Body here draws attention to how Life choices play out in this area',
            'Jasmani di sini menunjukkan cara pilihan Diri dilaksanakan dalam hal ini',
            'இங்கு உடல் இருப்பதால் வாழ்வின் தேர்வு இங்கு எப்படிச் செயலாகிறது என்பது முக்கியம்',
          )
      : body === opposite
        ? t(
            '身宫在对宫，落实时还要考虑对面的实际条件',
            'Body opposite makes conditions there relevant to follow-through',
            'Jasmani di seberang mengaitkan pelaksanaan dengan keadaan di sana',
            'எதிரில் உடல் இருப்பதால் செயலுக்கு அங்குள்ள சூழலும் முக்கியம்',
          )
        : facts.trines.includes(body)
          ? t(
              '身宫在三合的一侧，落实本宫的安排也要看' + name(body) + '这一环',
              name(body) + ' also holds Body. This trine connects the topic to practical action',
              'Jasmani terletak di ' + name(body) + '. Hubungan tiga serangkai ini menyentuh pelaksanaan',
              name(body) + ' இடத்தில் உடலும் உள்ளது. இந்த முக்கோணத் தொடர்பு செயலையும் இணைக்கிறது',
            )
          : group.includes(life)
            ? t(
                '命宫参与这组对照，身宫另在别处，取舍和实际行动要分开看',
                'Life participates here. Body lies elsewhere, so separate intent from action',
                'Diri terlibat di sini. Jasmani di tempat lain, jadi bezakan niat dengan tindakan',
                'வாழ்வு இக்குழுவில் உள்ளது. உடல் வேறு இடத்தில் இருப்பதால் எண்ணமும் செயலும் தனித்தனியே பார்க்கப்படும்',
              )
            : t(
                '命身都在这组四宫之外，不据此概括整体行事方式',
                'Life and Body lie outside these four palaces. Keep this reading local',
                'Diri dan Jasmani di luar empat istana ini. Bacaan ini hanya untuk topik ini',
                'வாழ்வும் உடலும் இந்நான்கு இடங்களுக்கு வெளியே உள்ளன. இவ்விளக்கம் இத்தலைப்புக்கு மட்டும்',
              );
  const context = coordinates + ' · ' + sentence(relation);
  const notes = [
    t(
      '看哪种支持能让事情更顺手',
      'Consider what support would ease the work',
      'Kenal pasti sokongan yang memudahkan usaha',
      'செயலை எளிதாக்கும் ஆதரவைக் கவனிக்கலாம்',
    ),
    t(
      '要分清谁能作主、谁负责任',
      'Distinguish decision rights from responsibility',
      'Bezakan hak membuat keputusan daripada tanggungjawab',
      'முடிவெடுக்கும் உரிமையையும் பொறுப்பையும் பிரிக்கலாம்',
    ),
    t(
      '看依据能否说清，让别人也能核对',
      'Consider how others could verify the reasoning',
      'Lihat cara orang lain boleh menyemak alasannya',
      'பிறர் சரிபார்க்கும் வகையில் காரணத்தை விளக்கலாம்',
    ),
    t(
      '留意反复费心的环节，不能据此断定有坏结果',
      'Notice what needs repeated attention. This does not predict a setback',
      'Perhatikan hal yang memerlukan perhatian berulang. Ini tidak meramal kegagalan',
      'மீண்டும் கவனம் தேவைப்படும் பகுதியைப் பார்க்கலாம். இது தோல்வியைக் கணிக்காது',
    ),
  ];
  const allStars = [...z.stars, ...l.stars];
  const changes = group.flatMap((s) =>
    s.changes.map(
      ({ change, star }) =>
        name(s) +
        ' · ' +
        allStars[star] +
        (zh ? '' : ' ') +
        l.changes[change] +
        ' · ' +
        sentence(notes[change]!),
    ),
  );
  if (facts.unresolved.length) changes.push(l.monthGap);
  const limit = t(
    '与实际经历不符就不必套用。传统星义不能判定性格、健康或事情的结果。',
    'Set aside what does not fit your experience. Star symbols cannot establish character, health or outcomes.',
    'Abaikan yang tidak sesuai dengan pengalaman anda. Simbol ini tidak menentukan sifat, kesihatan atau hasil.',
    'அனுபவத்திற்குப் பொருந்தாததை ஒதுக்கலாம். இக்குறிகள் குணம், உடல்நலம், விளைவுகளைத் தீர்மானிப்பதில்லை.',
  );
  return {
    facts,
    summary,
    main,
    meaning,
    example,
    examplePalace,
    axis,
    axisText,
    trines,
    context,
    changes,
    limit,
  };
}

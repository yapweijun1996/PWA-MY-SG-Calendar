import type { Locale } from '../data/repository';
import type { ZiweiResult } from './protocol';
import { tr } from './common';
import { ziweiFacts } from './ziweiInsight';
import { starReadings } from './ziweiInsightStars';
import { palaceReadings } from './ziweiInsightPalaces';
import { ziweiLabels } from './ziweiLabels';
import { pairZiweiLabels } from './pairZiweiLabels';
import type { Charts } from './pairZiweiRules';

// A trace or annual overlay points to a natal seat. Interpret the full
// combination found there, never a star brought over from another chart.
export function natalFocus(chart: ZiweiResult, locale: Locale, id: number) {
  const facts = ziweiFacts(chart, id);
  if (!facts) return null;
  const local = facts.selected.stars;
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const zh = locale === 'zh-Hans';
  if (!local.length) {
    const names = facts.opposite.stars.map((i) => ziweiLabels(locale).stars[i]).join(zh ? '、' : ' / ');
    return names
      ? t(
          '对宫' + names + '只作参照。',
          'Opposite stars for context only · ' + names,
          'Bintang bertentangan untuk rujukan sahaja · ' + names,
          'எதிர் நட்சத்திரங்கள் ஒப்பீட்டுக்கு மட்டும் · ' + names,
        )
      : null;
  }
  const meaning = starReadings(locale)[local.join('-')];
  if (!meaning) return null;
  return palaceReadings(locale)[id]![meaning.emphasis] + (zh ? '。' : '.');
}

// The same symbolic emphasis can arise from different stars. A partial
// overlap is deliberately distinct from two identical local combinations.
export function pairFocus(charts: Charts, locale: Locale, id: number) {
  const a = ziweiFacts(charts[0], id),
    b = ziweiFacts(charts[1], id);
  if (!a || !b) return null;
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const zh = locale === 'zh-Hans';
  const { people } = pairZiweiLabels(locale);
  const { stars, empty } = ziweiLabels(locale);
  const left = a.selected.stars,
    right = b.selected.stars;
  const starText = (ids: number[]) => ids.map((i) => stars[i]).join(zh ? '、' : ' / ') || empty;
  const fields = (x: string, y: string) => people[0] + ' ' + x + ' · ' + people[1] + ' ' + y;
  const opposed = fields(starText(a.opposite.stars), starText(b.opposite.stars));
  if (!left.length || !right.length) {
    const whose = left.length
      ? people[1]
      : right.length
        ? people[0]
        : t('双方', 'Both', 'Kedua-duanya', 'இருவரும்');
    return t(
      whose + '本宫无主星。对宫只作参照，不能当成本宫的依据。',
      whose + ' · no local major star. Opposite stars stay in their own palace.',
      whose + ' · tiada bintang utama di sini. Bintang bertentangan kekal di tempatnya.',
      whose + ' · இங்கு முதன்மை நட்சத்திரம் இல்லை. எதிரிடங்களை மட்டும் ஒப்பிடலாம்.',
    );
  }
  const readings = starReadings(locale);
  const one = readings[left.join('-')],
    two = readings[right.join('-')];
  if (!one || !two) return null;
  const shared = left.filter((i) => right.includes(i));
  if (shared.length === left.length && shared.length === right.length) {
    const both = starText(shared);
    return a.opposite.stars.join('-') === b.opposite.stars.join('-')
      ? t(
          '两盘同见' + both + '，对宫也相同。相同的星位不能说明两人做法一样。',
          'Both have ' + both + ' and the same opposite placements. Behaviour can still differ.',
          'Kedua-duanya ada ' + both + ' dengan kedudukan bertentangan sama. Tindakan boleh berbeza.',
          'இரண்டிலும் ' + both + ' மற்றும் எதிரிட அமைப்பு ஒன்றே. செயல்கள் வேறுபடலாம்.',
        )
      : t(
          '同见' + both + '，但对宫不同。',
          'Same local stars, different opposites. ',
          'Bintang sama, kedudukan bertentangan berbeza. ',
          'இங்குள்ளவை ஒன்று, எதிரிடங்கள் வேறு. ',
        ) + opposed;
  }
  if (shared.length) {
    const common = starText(shared);
    const extra = fields(starText(left), starText(right));
    return (
      t(
        '同有' + common + '，要连同各自的配星看。',
        'Read shared ' + common + ' in each grouping. ',
        'Baca ' + common + ' bersama gabungan masing-masing. ',
        common + ' ஒவ்வோர் இணைப்பிலும் வேறுபடுகிறது. ',
      ) + extra
    );
  }
  const emphasis = {
    lead: t('决定权与责任', 'authority and responsibility', 'kuasa dan tanggungjawab', 'முடிவும் பொறுப்பும்'),
    agree: t('约定与分寸', 'terms and boundaries', 'persetujuan dan batas', 'உடன்பாடும் வரம்பும்'),
    adapt: t('变通', 'room for change', 'ruang perubahan', 'மாற்றத்திற்கான இடம்'),
    sustain: t('长期投入', 'ongoing effort', 'usaha berterusan', 'தொடர் முயற்சி'),
  };
  if (one.emphasis === two.emphasis) {
    const focus = emphasis[one.emphasis];
    return t(
      '主星不同，却都值得看' + focus + '。',
      'Different stars draw attention to ' + focus + '.',
      'Bintang berbeza menekankan ' + focus + '.',
      'வெவ்வேறு நட்சத்திரங்களில் ஒரே கவனம் · ' + focus,
    );
  }
  const x = emphasis[one.emphasis],
    y = emphasis[two.emphasis];
  const contrast: Record<string, string> = {
    'adapt-agree': t(
      '换做法前，原来的共识也要重看。',
      'Changing plans can reopen an agreement.',
      'Perubahan rancangan boleh menjejaskan persetujuan lama.',
      'மாற்றம் பழைய உடன்பாட்டையும் பாதிக்கலாம்.',
    ),
    'adapt-lead': t(
      '临时调整要分清谁能拍板。',
      'A change calls for clarity on who can decide.',
      'Perubahan memerlukan kejelasan siapa boleh memutuskan.',
      'மாற்றத்தை முடிவு செய்யும் உரிமை யாருடையது என்பது முக்கியம்.',
    ),
    'adapt-sustain': t(
      '改计划也要重算各自能给的时间。',
      'A revised plan needs a fresh look at the time each can give.',
      'Rancangan baharu perlu mengambil kira masa masing-masing.',
      'திட்டம் மாறினால் இருவரும் தரக்கூடிய நேரம் முக்கியம்.',
    ),
    'agree-lead': t(
      '一人牵头，仍要留出协商余地。',
      'Taking the lead can leave room for agreement.',
      'Peneraju masih boleh memberi ruang untuk berbincang.',
      'ஒருவர் முன்னின்றாலும் இருவரும் பேச இடம் தேவை.',
    ),
    'agree-sustain': t(
      '谈好的分工要和实际余力相称。',
      'Agreed responsibilities need to fit available time.',
      'Pembahagian tugas perlu mengikut masa yang ada.',
      'ஒப்புக்கொண்ட பொறுப்புகள் நேரத்துக்குப் பொருந்த வேண்டும்.',
    ),
    'lead-sustain': t(
      '决定能否落实，还看后续投入。',
      'Follow-through takes sustained effort.',
      'Keputusan memerlukan usaha berterusan.',
      'முடிவை நிறைவேற்றத் தொடர் முயற்சி தேவை.',
    ),
  };
  // Life concerns a person's own choices. The same trade-off in Spouse
  // concerns mutual arrangements and may have a different practical meaning.
  const choice: Record<string, string> = {
    'adapt-agree': t(
      '变通也需要顾及原有承诺。',
      'A change can affect earlier commitments.',
      'Perubahan boleh menjejaskan janji lama.',
      'மாற்றம் முந்தைய உறுதியைப் பாதிக்கலாம்.',
    ),
    'adapt-lead': t(
      '方向不变，做法仍能调整。',
      'The means can change while the aim holds.',
      'Cara boleh berubah walaupun tujuan sama.',
      'நோக்கம் தொடர்ந்தும் முறை மாறலாம்.',
    ),
    'adapt-sustain': t(
      '新选择也有舍弃旧安排的代价。',
      'New options can displace existing commitments.',
      'Pilihan baharu boleh menggantikan janji lama.',
      'புதிய தேர்வு பழைய ஏற்பாட்டை மாற்றலாம்.',
    ),
    'agree-lead': t(
      '听取意见和交出决定权有别。',
      'Advice and authority are separate.',
      'Nasihat dan kuasa berbeza.',
      'ஆலோசனையும் அதிகாரமும் வேறு.',
    ),
    'agree-sustain': t(
      '顾及别人也要衡量自身余力。',
      'Consideration depends on available capacity.',
      'Bertolak ansur juga bergantung pada kemampuan.',
      'விட்டுக்கொடுக்கவும் ஓரளவு திறன் தேவை.',
    ),
    'lead-sustain': t(
      '选择的分量还在于能坚持多久。',
      'A decision matters over time.',
      'Keputusan turut bergantung pada tempoh komitmen.',
      'தேர்வை எவ்வளவு காலம் தொடர முடியும் என்பதும் முக்கியம்.',
    ),
  };
  const key = [one.emphasis, two.emphasis].sort().join('-');
  const link = (id === 0 ? choice : contrast)[key]!;
  return zh
    ? people[0] + starText(left) + '看' + x + '，' + people[1] + starText(right) + '看' + y + '。' + link
    : fields(x, y) + '. ' + link;
}

import type { Locale } from '../data/repository';
import { tr } from './common';
import type { AdviceKind } from './pairAdviceRules';

export function adviceLabels(locale: Locale, kind: AdviceKind) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const action = {
    union: t('哪些想法可能相近？', 'Where agreement starts', 'Punca persetujuan', 'உடன்பாடு எங்கு தொடங்குகிறது'),
    mixed: t(
      '同一处既有配对，也有牵制的线索',
      'A point of agreement also carries tension',
      'Persetujuan dan ketegangan muncul bersama',
      'இணைவும் உரசலும் ஒரே இடத்தில்',
    ),
    clash: t('两人的节奏值得分开看', 'Two different rhythms', 'Dua rentak berbeza', 'இருவரின் வெவ்வேறு வேகம்'),
    harm: t(
      '彼此的期待一样吗？',
      'Expectations that may go unspoken',
      'Jangkaan yang mungkin tersirat',
      'சொல்லப்படாத எதிர்பார்ப்புகள்',
    ),
    punish: t(
      '同一条约定，两人理解得一样吗？',
      'How each person understands a commitment',
      'Cara mentafsir janji',
      'வாக்குறுதியை இருவரும் புரியும் விதம்',
    ),
    neutral: t(
      '日柱没有直接配对，再看其他位置',
      'Look beyond the two day pillars',
      'Lihat juga tiang selain hari',
      'நாள் தூண்களைத் தாண்டிய தொடர்புகள்',
    ),
    missing: t(
      '两人的日柱还不能对照',
      'Day comparison unavailable',
      'Perbandingan hari belum tersedia',
      'நாள் ஒப்பீடு கிடைக்கவில்லை',
    ),
  };
  return {
    title: t('合盘要点', 'What stands out', 'Inti perbandingan', 'இணை வாசிப்பின் சாரம்'),
    action: action[kind],
    basis: t('日柱依据', 'Day pillars', 'Tiang hari', 'நாள் தூண்கள்'),
    partial: t(
      '其他柱有缺项，只看已知部分。',
      'Other pillars are incomplete. Only known values are used.',
      'Tiang lain tidak lengkap. Hanya nilai yang pasti digunakan.',
      'சில தூண்கள் இல்லை. உறுதியானவை மட்டுமே பயன்படுத்தப்பட்டன.',
    ),
    gap: t(
      '至少一人的日柱未定。其余柱位能列出联系，但不能代替两人的日柱来解释亲密关系。',
      'At least one day pillar is unresolved. Other positions cannot substitute for it in a relationship reading.',
      'Sekurang-kurangnya satu tiang hari belum pasti. Tiang lain tidak boleh menggantikannya dalam bacaan hubungan.',
      'குறைந்தது ஒருவரின் நாள் தூண் உறுதியாகவில்லை. உறவைப் புரிந்துகொள்ள அதற்கு மாற்றாக வேறு தூணைப் பயன்படுத்த முடியாது.',
    ),
  };
}

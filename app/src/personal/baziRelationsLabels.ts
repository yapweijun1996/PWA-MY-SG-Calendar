import type { Locale } from '../data/repository';
import { tr } from './common';

export function relationLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '干支合冲刑害',
      'Stem and branch relations',
      'Hubungan batang dan cabang',
      'தண்டு மற்றும் கிளை உறவுகள்',
    ),
    stems: t('天干五合', 'Five stem pairs', 'Lima pasangan batang', 'ஐந்து தண்டு இணைகள்'),
    branches: t('地支配对', 'Branch pairs', 'Pasangan cabang', 'கிளை இணைகள்'),
    groups: t('三合与三刑', 'Three-branch groups', 'Kumpulan tiga cabang', 'மூன்று கிளைக் குழுக்கள்'),
    combine: t('六合', 'Combination', 'Gabungan', 'இணைவு'),
    clash: t('六冲', 'Clash', 'Pertembungan', 'மோதல்'),
    punish: t('相刑', 'Xing pair', 'Pasangan Xing', 'சிங் இணை'),
    self: t('自刑', 'Repeated-branch Xing', 'Xing berulang', 'மீளும் கிளை சிங்'),
    link: t('三刑配对', 'Xing group pair', 'Pasangan dalam kumpulan Xing', 'சிங் குழுவிலுள்ள இணை'),
    harm: t('六害', 'Harm pair', 'Pasangan Hai', 'ஹாய் இணை'),
    trine: t('三合齐支', 'Complete trine', 'Trigon lengkap', 'முழு முக்கூட்டு'),
    triple: t('三刑齐支', 'Complete Xing group', 'Kumpulan Xing lengkap', 'முழு சிங் குழு'),
    partialTrine: t('三合未齐', 'Incomplete trine', 'Trigon belum lengkap', 'முழுமையற்ற முக்கூட்டு'),
    uncertainTrine: t('三合待核', 'Trine unresolved', 'Trigon belum pasti', 'முக்கூட்டு உறுதியில்லை'),
    missing: t('未见', 'Missing', 'Tiada', 'காணப்படவில்லை'),
    none: t(
      '已知柱中未见对应关系。',
      'No match among known pillars.',
      'Tiada padanan antara tiang yang diketahui.',
      'தெரிந்த தூண்களில் பொருத்தம் இல்லை.',
    ),
    insufficient: t(
      '至少需要两柱才能配对。',
      'At least two known pillars are needed.',
      'Sekurang-kurangnya dua tiang diperlukan.',
      'குறைந்தது இரண்டு தூண்கள் தேவை.',
    ),
    incomplete: t(
      '只比较已知柱。缺失的柱可能带来其他关系。',
      'Only known pillars are compared. Missing pillars may add other relations.',
      'Hanya tiang yang diketahui dibandingkan. Tiang yang tiada mungkin menambah hubungan lain.',
      'தெரிந்த தூண்கள் மட்டும் ஒப்பிடப்படுகின்றன. விடுபட்ட தூண்களில் வேறு உறவுகள் இருக்கலாம்.',
    ),
    note: t(
      '逐对核对明干与地支，同一对可有多种关系。三合、三刑须三种地支齐见才标齐支。五行只标传统归类，未判合化、解冲或吉凶。',
      'Each visible stem and branch pair can have several links. Complete groups require three distinct branches. Element labels indicate associations only. Transformation, cancellation and outcomes are outside this reading.',
      'Setiap pasangan batang nyata dan cabang boleh mempunyai beberapa hubungan. Kumpulan lengkap perlu tiga cabang berbeza. Unsur hanya menunjukkan kaitan. Perubahan, pembatalan dan nasib tidak dinilai.',
      'வெளிப்பட்ட தண்டுகளுக்கும் கிளைகளுக்கும் பல உறவுகள் இருக்கலாம். முழுக் குழுவுக்கு மூன்று வெவ்வேறு கிளைகள் தேவை. தனிமங்கள் தொடர்பை மட்டுமே காட்டுகின்றன. மாற்றம், ரத்து அல்லது பலன்கள் கணிக்கப்படவில்லை.',
    ),
    monthLinks: t('月支所见', 'Month branch links', 'Hubungan cabang bulan', 'மாதக் கிளையின் உறவுகள்'),
    review: t(
      '月支参与三合，取格还需另审。这里保留原月令，未按合局改格。',
      'The month branch belongs to a full trine. The pattern needs review. This method keeps the original month command.',
      'Cabang bulan dalam trigon lengkap. Pola perlu disemak. Kaedah ini mengekalkan pengaruh bulan asal.',
      'மாதக் கிளை முழு முக்கூட்டில் உள்ளது. அமைப்பை மீண்டும் ஆராய வேண்டும். இங்கு பிறந்த மாத ஆதிக்கமே பயன்படுத்தப்படுகிறது.',
    ),
  };
}

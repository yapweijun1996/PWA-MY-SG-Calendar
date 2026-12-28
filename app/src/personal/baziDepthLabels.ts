import type { Locale } from '../data/repository';
import { tr } from './common';

export function depthLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('八字深读', 'BaZi in depth', 'BaZi terperinci', 'பா ஸி விரிவுரை'),
    open: t(
      '藏干、格局与合冲刑害',
      'Stems, patterns and relations',
      'Batang, pola dan hubungan',
      'தண்டுகள், அமைப்புகள், உறவுகள்',
    ),
    close: t('收起深读', 'Hide analysis', 'Tutup huraian', 'விரிவுரையை மறை'),
    limit: t(
      '传统文化研究，未经独立复核。结论随流派而异，不作预测或建议。',
      'Unreviewed cultural study. Methods vary across traditions. No predictions or advice.',
      'Kajian budaya belum disemak. Kaedah berbeza mengikut tradisi. Tiada ramalan atau nasihat.',
      'மதிப்பாய்வு செய்யாத பண்பாட்டு ஆய்வு. மரபுக்கு ஏற்ப முறைகள் மாறும். கணிப்போ ஆலோசனையோ இல்லை.',
    ),
    hidden: t('地支藏干', 'Hidden stems', 'Batang tersembunyi', 'மறைந்த தண்டுகள்'),
    principal: t(
      '每支首位为本气，其余不分权重。',
      'The first stem is the principal qi. No weights are assigned.',
      'Batang pertama ialah qi utama. Tiada pemberat digunakan.',
      'முதல் தண்டு முதன்மை சி. எடை மதிப்புகள் இல்லை.',
    ),
    unavailable: t('此柱未定', 'Pillar uncertain', 'Tiang tidak pasti', 'தூண் உறுதியில்லை'),
    partialTitle: t(
      '格局、旺衰与喜用神',
      'Pattern, strength and balance',
      'Pola, kekuatan dan imbangan',
      'அமைப்பு, வலிமை, சமநிலை',
    ),
    partial: t(
      '四柱或十神未定，暂不取格或判断旺衰、喜用。已知柱仍可配对。',
      'Pillars or Ten Gods are uncertain. Only known positions are compared. Pattern, strength and balance remain open.',
      'Tiang atau Sepuluh Dewa belum pasti. Hanya tiang yang diketahui dibandingkan. Pola, kekuatan dan imbangan belum ditentukan.',
      'தூண்களோ பத்து தெய்வங்களோ உறுதியில்லை. தெரிந்த தூண்கள் மட்டும் ஒப்பிடப்படுகின்றன. அமைப்பு, வலிமை, சமநிலை தீர்மானிக்கப்படவில்லை.',
    ),
    structure: t(
      '格局 · 月令取格',
      'Pattern · Month command',
      'Pola · Pengaruh bulan',
      'அமைப்பு · மாத ஆதிக்கம்',
    ),
    command: t('月令本气', 'Principal month qi', 'Qi utama bulan', 'மாத முதன்மை சி'),
    exposed: t('月藏透干', 'Exposed month stems', 'Batang bulan yang muncul', 'வெளிப்பட்ட மாதத் தண்டுகள்'),
    peer: t(
      '月令本气与日主同类，禄劫另审。',
      'The principal element matches the day master. Peer patterns need separate review.',
      'Unsur utama sama dengan tuan hari. Pola rakan perlu semakan berasingan.',
      'முதன்மைத் தனிமமும் நாள் அதிபதியும் ஒன்றே. இணை அமைப்புக்குத் தனி ஆய்வு தேவை.',
    ),
    notExposed: t(
      '本气未透，暂不取格。',
      'The principal stem is hidden. Pattern unresolved.',
      'Batang utama tidak muncul. Pola belum pasti.',
      'முதன்மைத் தண்டு வெளிப்படவில்லை. அமைப்பு உறுதியில்லை.',
    ),
    mixed: t(
      '多个藏干透出，暂不取格。',
      'Several stems emerge. No single pattern selected.',
      'Beberapa batang muncul. Tiada pola tunggal dipilih.',
      'பல தண்டுகள் வெளிப்படுகின்றன. ஒரே அமைப்பு தேர்ந்தெடுக்கப்படவில்லை.',
    ),
    candidate: (god: string) =>
      t(`候选格局 · ${god}格`, `Candidate pattern · ${god}`, `Calon pola · ${god}`, `சாத்திய அமைப்பு · ${god}`),
    structureNote: t(
      '仅当月藏中只有本气透于年、月或时干才考虑常格。同一干重复出现只算一种。配对不自动改格。',
      'Among stems hidden in the month, only the principal one may appear in the year, month or hour stem. Repeats count once. Pairings do not override the pattern.',
      'Daripada batang tersembunyi bulan, hanya yang utama boleh muncul pada batang tahun, bulan atau jam. Ulangan dikira sekali. Pasangan tidak mengubah pola.',
      'மாத மறைத் தண்டுகளில் முதன்மையானது மட்டும் ஆண்டு, மாதம் அல்லது மணி தண்டாக வந்தால் ஆய்வு செய்யப்படும். மீண்டும் வந்தாலும் ஒருமுறை எண்ணப்படும். இணைகள் அமைப்பை மாற்றுவதில்லை.',
    ),
    strength: t('日主旺衰', 'Day master strength', 'Kekuatan tuan hari', 'நாள் அதிபதியின் வலிமை'),
    inSeason: t(
      '月令生扶日主',
      'The month supports the day master',
      'Bulan menyokong tuan hari',
      'மாதம் நாள் அதிபதியை ஆதரிக்கிறது',
    ),
    outSeason: t('月令未生扶日主', 'No support from the month', 'Tiada sokongan bulan', 'மாத ஆதரவு இல்லை'),
    root: t('同五行支根', 'Branches with matching roots', 'Cabang berakar seunsur', 'ஒத்த வேருள்ள கிளைகள்'),
    support: t('透干印比', 'Visible resources and peers', 'Sumber dan rakan nyata', 'வெளிப்பட்ட வளமும் இணையும்'),
    strong: t('倾向偏旺', 'Leans stronger', 'Cenderung kuat', 'வலிமை அதிகமாகும் போக்கு'),
    weak: t('倾向偏弱', 'Leans weaker', 'Cenderung lemah', 'வலிமை குறையும் போக்கு'),
    undecided: t(
      '证据不足或偏于一端，旺衰待审。',
      'Insufficient or one-sided evidence. Strength unresolved.',
      'Bukti tidak cukup atau berat sebelah. Kekuatan belum pasti.',
      'ஆதாரம் போதவில்லை அல்லது ஒருதலைப்பட்சமாக உள்ளது. வலிமை உறுதியில்லை.',
    ),
    none: t('未见', 'None seen', 'Tiada', 'இல்லை'),
    strengthNote: t(
      '合看月令、支根和其余三干的生扶与克泄耗。未计合化及特殊格局。',
      'Checks month, roots and the other three stems. Transformations and special patterns are outside this method.',
      'Semak bulan, akar dan tiga batang lain. Perubahan dan pola khas tidak dinilai.',
      'மாதம், வேர்கள், மற்ற மூன்று தண்டுகள் ஆய்வு செய்யப்படுகின்றன. உருமாற்றம், சிறப்பு அமைப்புகள் சேர்க்கப்படவில்லை.',
    ),
    balance: t(
      '喜用神 · 扶抑观察',
      'Balancing elements · Fu Yi',
      'Unsur pengimbang · Fu Yi',
      'சமநிலைத் தனிமங்கள் · ஃபு யி',
    ),
    use: t('用神候选', 'Yong Shen candidate', 'Calon Yong Shen', 'யோங் ஷென் வாய்ப்பு'),
    favour: t('喜神候选', 'Xi Shen candidate', 'Calon Xi Shen', 'சி ஷென் வாய்ப்பு'),
    drain: t(
      '偏旺时先看食伤泄秀，再看食伤生财。',
      'For a stronger tendency, examine output and the wealth element it generates.',
      'Bagi kecenderungan kuat, lihat hasil dan unsur kekayaan yang dijananya.',
      'வலிமை அதிகமெனில் வெளிப்பாடு மற்றும் அது உருவாக்கும் செல்வத் தனிமத்தைப் பார்ப்பது ஒரு முறை.',
    ),
    nourish: t(
      '偏弱时先看印星生身，再看同类相扶。',
      'For a weaker tendency, examine resources and support from peers.',
      'Bagi kecenderungan lemah, lihat sumber dan sokongan rakan.',
      'வலிமை குறைவெனில் வளமும் இணையின் ஆதரவும் ஆய்வு செய்யப்படுகின்றன.',
    ),
    noFavour: t(
      '未见辅助条件，暂不列喜神。',
      'No supporting candidate established.',
      'Tiada calon sokongan disahkan.',
      'ஆதரவுத் தனிமம் உறுதியாகவில்லை.',
    ),
    inconclusive: t(
      '旺衰未定或所需天干未透，暂不列喜用神。',
      'Strength or the required visible stem is unresolved. No balancing elements proposed.',
      'Kekuatan atau batang yang perlu muncul belum pasti. Tiada unsur dicadangkan.',
      'வலிமையோ தேவையான தண்டோ உறுதியாகவில்லை. சமநிலைத் தனிமங்கள் தரப்படவில்லை.',
    ),
    balanceNote: t(
      '这里只比较扶抑关系，不按缺少的五行补配，也不代替调候分析。',
      'This comparison excludes seasonal remedies and does not prescribe missing elements.',
      'Perbandingan ini tidak meliputi pelarasan musim atau menyarankan unsur yang tiada.',
      'பருவச் சரிசெய்தல் இதில் இல்லை. விடுபட்ட தனிமங்களைச் சேர்க்கப் பரிந்துரைக்கவில்லை.',
    ),
  };
}

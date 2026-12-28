import type { Locale } from '../data/repository';
import { tr } from './common';

export function privateLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    local: t('本机排盘', 'Private chart', 'Carta setempat', 'தனிப்பட்ட கணிப்பு'),
    stamp: t('本机', 'Local', 'Setempat', 'சாதனம்'),
    enter: t('输入出生资料', 'Enter birth details', 'Masukkan butiran lahir', 'பிறப்பு விவரங்களை உள்ளிடு'),
    city: t('出生城市', 'Birth city', 'Bandar kelahiran', 'பிறந்த நகரம்'),
    choose: t('选择城市', 'Select a city', 'Pilih bandar', 'நகரைத் தேர்வு செய்'),
    known: t('已知时间', 'Known', 'Diketahui', 'தெரியும்'),
    clock: t('当地钟表时间', 'Local clock time', 'Waktu tempatan', 'உள்ளூர் கடிகார நேரம்'),
    solar: t(
      '八字使用真太阳时',
      'Use apparent solar time for BaZi',
      'Guna waktu suria ketara untuk BaZi',
      'பா ஸிக்கு தோற்றச் சூரிய நேரம்',
    ),
    corrected: t('真太阳时约', 'Approx. solar time', 'Anggaran waktu suria', 'தோராய சூரிய நேரம்'),
    civil: t(
      '紫微斗数始终使用当地钟表时间。',
      'Zi Wei always uses the local civil clock.',
      'Zi Wei sentiasa menggunakan waktu tempatan.',
      'ஸி வேய்க்கு உள்ளூர் கடிகார நேரமே பயன்படும்.',
    ),
    adjustment: t(
      '按城市中心经度和均时差估算。临界时刻可能无法确定日柱或时柱。',
      'Uses the city centre longitude and equation of time. A day or hour near a boundary may be withheld.',
      'Anggaran menggunakan longitud pusat bandar dan persamaan masa. Tiang hari atau jam dekat sempadan mungkin tidak dipaparkan.',
      'நகர மையத் தீர்க்கரேகை, நேரச் சமன்பாடு சார்ந்த மதிப்பீடு. எல்லையில் நாள் அல்லது மணித் தூண் தெரியாமல் போகலாம்.',
    ),
    longitude: t('参考经度', 'City longitude', 'Longitud bandar', 'நகரத் தீர்க்கரேகை'),
    privacy: t(
      '资料只在本机处理。结束后清除本次输入，主动保存的加密档案和 PDF 会保留。',
      'Processed on this device. Ending clears the session. Encrypted profiles and PDFs you save remain.',
      'Diproses pada peranti ini. Menamatkan sesi memadam input. Profil disulitkan dan PDF yang disimpan kekal.',
      'இந்தச் சாதனத்தில் மட்டும் கணக்கிடப்படும். முடிவில் உள்ளீடுகள் அழியும். சேமித்த மறைகுறியாக்கப்பட்ட விவரங்களும் PDF கோப்புகளும் இருக்கும்.',
    ),
    scope: t(
      '传统文化研究 · 方法尚未经独立复核，不作人生预测',
      'Traditional methods awaiting independent review · No predictions',
      'Kaedah tradisional belum disemak secara bebas · Tiada ramalan',
      'மரபு முறைகள் தனியாகச் சரிபார்க்கப்படவில்லை · முன்னறிவிப்பு இல்லை',
    ),
    selectTime: t(
      '请选择已知时间或时辰未知。',
      'Choose known or unknown time.',
      'Pilih waktu diketahui atau tidak.',
      'நேரம் தெரியுமா எனத் தேர்வு செய்யவும்.',
    ),
    calendar: t('生日历法', 'Birth calendar', 'Kalendar lahir', 'பிறப்பு நாட்காட்டி'),
    civilDate: t('公历', 'Gregorian', 'Masihi', 'கிரிகோரியன்'),
    lunarDate: t('农历', 'Chinese lunar', 'Lunar Cina', 'சீன சந்திரம்'),
    leapMonth: t('闰月', 'Leap month', 'Bulan lompat', 'அதிக மாதம்'),
    lunarHint: t(
      '按 UTC+8 农历日期换算。闰月请勾选，核对时显示公历。',
      'Uses UTC+8 lunar dates. Mark a leap month explicitly and check the converted date.',
      'Tarikh lunar UTC+8. Tandakan bulan lompat dan semak tarikh Masihi.',
      'UTC+8 சந்திர நாள். அதிக மாதத்தைத் தேர்ந்து மாற்றிய தேதியைச் சரிபார்க்கவும்.',
    ),
    historic: t(
      '采用代表城市的历史时差。早期地方记录可能不同，未来日期沿用现行规则。',
      'Representative city offsets. Early local records may differ. Future dates assume current rules.',
      'Ofset bandar rujukan. Rekod lama mungkin berbeza. Tarikh akan datang mengikut kaedah semasa.',
      'மாதிரி நகர நேர வித்தியாசம். பழைய உள்ளூர் நேரம் மாறலாம். எதிர்காலத்துக்கு இன்றைய விதிகள்.',
    ),
    reviewIssue: (reason: string) => {
      switch (reason) {
        case 'clock-gap':
          return t(
            '当地调快了时钟，这个时刻不存在。请核对出生记录。',
            'This clock time was skipped. Check the birth record.',
            'Waktu ini dilangkau. Semak rekod kelahiran.',
            'இந்த நேரம் தவிர்க்கப்பட்டது. பிறப்புப் பதிவைச் சரிபார்க்கவும்.',
          );
        case 'clock-fold':
          return t(
            '当地时钟回拨，这个时刻出现了两次，暂不能确定。',
            'This clock time occurred twice. The instant is unresolved.',
            'Waktu ini berlaku dua kali dan tidak dapat dipastikan.',
            'இந்த நேரம் இருமுறை வந்ததால் கணிக்க முடியவில்லை.',
          );
        case 'clock-change':
          return t(
            '当天调整过时钟，请提供出生时间。',
            'The offset changed that day. A birth time is required.',
            'Waktu berubah pada hari itu. Masukkan masa lahir.',
            'அன்று நேரம் மாறியது. பிறந்த நேரம் தேவை.',
          );
        case 'invalid-birth':
          return t(
            '农历日期不存在，请检查闰月和大小月。',
            'No such lunar date. Check leap month and day.',
            'Tarikh lunar tiada. Semak bulan lompat dan hari.',
            'இந்தச் சந்திர நாள் இல்லை. அதிக மாதம் மற்றும் நாளைப் பாருங்கள்.',
          );
        case 'outside-range':
          return t(
            '换算后须在公历 1900–2100 年内。',
            'Converted date must be in 1900–2100.',
            'Tarikh ditukar mesti dalam 1900–2100.',
            'மாற்றிய தேதி 1900–2100க்குள் இருக்க வேண்டும்.',
          );
        case 'lunar-uncertain':
          return t(
            '农历边界无法确定，请改用公历核对。',
            'Uncertain lunar boundary. Check with a Gregorian date.',
            'Sempadan lunar tidak pasti. Cuba tarikh Masihi.',
            'சந்திர எல்லை உறுதியில்லை. கிரிகோரியன் தேதியைப் பயன்படுத்தவும்.',
          );
        default:
          return t(
            '暂时无法核对日期，请重新加载排盘资源。',
            'Date check unavailable. Reload chart assets.',
            'Tarikh tidak dapat disemak. Muat semula sumber carta.',
            'தேதி சரிபார்க்க முடியவில்லை. மீண்டும் ஏற்றவும்.',
          );
      }
    },
    invalid: t(
      '请填写 1900 至 2100 年间的有效公历日期。',
      'Enter a valid Gregorian date in 1900–2100.',
      'Masukkan tarikh Masihi yang sah dalam 1900–2100.',
      '1900–2100 இடையே சரியான கிரிகோரியன் தேதியை உள்ளிடவும்.',
    ),
    invalidTime: t(
      '请填写当地时间，精确到分钟。',
      'Enter a local time to the minute.',
      'Masukkan waktu tempatan hingga minit.',
      'உள்ளூர் நேரத்தை நிமிடம் வரை உள்ளிடவும்.',
    ),
    edit: t('修改资料', 'Edit details', 'Ubah butiran', 'விவரங்களைத் திருத்து'),
    next: t('核对资料', 'Review details', 'Semak butiran', 'விவரங்களைச் சரிபார்'),
    bazi: t('排八字', 'Calculate BaZi', 'Kira BaZi', 'பா ஸி கணக்கிடு'),
    ziwei: t('排紫微命盘', 'Calculate Zi Wei', 'Kira Zi Wei', 'ஸி வேய் கணக்கிடு'),
    partial: t(
      '未提供时辰，只能显示全天都不变的柱。',
      'Without a time, only pillars stable all day can be shown.',
      'Tanpa waktu, hanya tiang yang tetap sepanjang hari dipaparkan.',
      'நேரமின்றி நாள் முழுவதும் மாறாத தூண்கள் மட்டும் காட்டப்படும்.',
    ),
    missing: t(
      '紫微斗数需要出生时辰。请补充时间，或切换到八字。',
      'Zi Wei needs a birth hour. Add a time or switch to BaZi.',
      'Zi Wei memerlukan waktu lahir. Tambah waktu atau tukar ke BaZi.',
      'ஸி வேய்க்கு பிறந்த நேரம் தேவை. நேரம் சேர்க்கவும் அல்லது பா ஸிக்கு மாறவும்.',
    ),
    lunar: t(
      '农历日期存在不确定性，暂不能排紫微命盘。',
      'The lunar date is uncertain. Zi Wei is unavailable.',
      'Tarikh lunar tidak pasti. Carta Zi Wei tidak tersedia.',
      'சந்திரத் தேதி உறுதியில்லை. ஸி வேய் கிடைக்கவில்லை.',
    ),
    limits: t(
      '晚子时规则只在所用时间为 23:00 至 23:59 时生效。',
      'The late Zi rule applies only from 23:00 to 23:59 on the chosen clock.',
      'Peraturan lewat Zi hanya digunakan pada 23:00 hingga 23:59 bagi jam yang dipilih.',
      'தேர்ந்த நேரத்தில் 23:00 முதல் 23:59 வரை மட்டுமே பிந்தைய Zi விதி பயன்படும்.',
    ),
    leap: t(
      '闰月规则只在农历闰月生效。',
      'Leap rules apply only to lunar leap months.',
      'Kaedah bulan lompat hanya untuk bulan lompat lunar.',
      'சந்திர அதிக மாதத்திற்கு மட்டுமே இந்த விதி பொருந்தும்.',
    ),
  };
}

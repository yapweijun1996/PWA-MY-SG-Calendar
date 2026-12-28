import type { Locale } from '../data/repository';
import { tr } from './common';

export function dayunLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('大运', 'Da Yun · Decades', 'Da Yun · Dekad', 'தா யுன் · பத்தாண்டுகள்'),
    direction: t('选择排运方向', 'Choose a direction', 'Pilih arah', 'திசையைத் தேர்ந்தெடுக்கவும்'),
    forward: t('顺排', 'Forward', 'Maju', 'முன்னோக்கி'),
    reverse: t('逆排', 'Reverse', 'Undur', 'பின்னோக்கி'),
    hint: t(
      '从月柱起，顺排数到下一节，逆排回溯到上一节。可分别查看两种排法。',
      'Start from the month pillar. Forward counts to the next jie, reverse to the previous one. You can compare both.',
      'Bermula dari tiang bulan, kira maju ke jie berikutnya atau undur ke jie sebelumnya. Kedua-dua arah boleh dibandingkan.',
      'மாதத் தூணிலிருந்து அடுத்த ஜியே வரை முன்னோக்கி அல்லது முந்தைய ஜியே வரை பின்னோக்கி எண்ணலாம். இரண்டையும் ஒப்பிடலாம்.',
    ),
    missing: {
      time: t(
        '出生时间未知，无法估算起运年龄。',
        'A known birth time is needed to estimate the starting age.',
        'Waktu lahir diperlukan untuk menganggar umur permulaan.',
        'தொடக்க வயதைக் கணக்கிடப் பிறந்த நேரம் தேவை.',
      ),
      boundary: t(
        '出生时间接近交节，暂不排大运。',
        'The birth time overlaps a solar term boundary. The sequence is uncertain.',
        'Waktu lahir bertindih dengan peralihan jie. Urutan tidak pasti.',
        'பிறந்த நேரம் ஜியே மாற்றத்திற்கு அருகில் உள்ளது. வரிசையை உறுதிப்படுத்த முடியாது.',
      ),
      context: t(
        '缺少年柱、月柱或对应的交节时刻，无法排大运。',
        'This needs a matching solar year, month and their boundary times.',
        'Tahun, bulan suria dan waktu peralihannya mesti sepadan.',
        'பொருந்தும் சூரிய ஆண்டு, மாதம் மற்றும் அவற்றின் எல்லை நேரங்கள் தேவை.',
      ),
    },
    ages: t(
      '预计起运年龄 · 每步十年',
      'Approximate starting ages · 10 years per step',
      'Anggaran umur permulaan · 10 tahun setiap langkah',
      'தோராயமான தொடக்க வயது · ஒவ்வொரு கட்டமும் 10 ஆண்டுகள்',
    ),
    age: (total: number) => {
      const y = Math.floor(total / 12),
        m = total % 12;
      return t(
        `${y}岁${m ? m + '个月' : ''}`,
        `${y}y${m ? ' ' + m + 'm' : ''}`,
        `${y} thn${m ? ' ' + m + ' bln' : ''}`,
        `${y} ஆண்டு${m ? ' ' + m + ' மாதம்' : ''}`,
      );
    },
    method: t(
      '起运怎么算',
      'How the start is estimated',
      'Cara menganggar permulaan',
      'தொடக்கம் கணக்கிடும் முறை',
    ),
    timing: t(
      '按出生地钟表时间与交节时刻的实际间隔，三天折一年。交节估算前后各留约 20 分钟，按月取近似值。跨月时列出两个可能值。',
      'Three days from the civil birth time to the jie count as one year. We allow about 20 minutes on either side of the jie and round to months. Two ages appear if the rounding differs.',
      'Tiga hari antara waktu lahir tempatan dan jie dikira setahun. Anggaran mengambil kira kira-kira 20 minit sebelum dan selepas jie. Umur dibundarkan ke bulan terdekat. Dua nilai ditunjukkan jika berbeza.',
      'உள்ளூர் பிறந்த நேரத்திற்கும் ஜியேவுக்கும் இடையே மூன்று நாட்கள் ஓர் ஆண்டாகும். ஜியேவுக்கு முன்பும் பின்பும் சுமார் 20 நிமிடங்கள் கணக்கில் கொள்ளப்படும். அருகிலுள்ள மாதத்துக்கு மாற்றும்போது வேறுபட்டால் இரு வயதுகளும் தெரியும்.',
    ),
    sequence: t(
      '第一步取月柱的下一个或上一个干支。方向由你选择，不推断性别。',
      'The first step uses the stem and branch pair just after or before the month pillar. You choose the direction. No gender is inferred.',
      'Langkah pertama menggunakan pasangan batang dan cabang selepas atau sebelum tiang bulan. Anda memilih arah tanpa andaian jantina.',
      'மாதத் தூணுக்கு அடுத்த அல்லது முந்தைய தண்டு, கிளை இணை முதல் கட்டம். நீங்களே திசையைத் தேர்ந்தெடுக்கிறீர்கள். பாலினம் ஊகிக்கப்படாது.',
    ),
    show: t(
      '查看十神文化解读',
      'Show traditional Ten Gods meanings',
      'Lihat makna tradisi sepuluh dewa',
      'பத்து தெய்வங்களின் மரபுப் பொருளைக் காட்டு',
    ),
    hide: t('收起文化解读', 'Hide traditional meanings', 'Tutup makna tradisi', 'மரபுப் பொருளை மறை'),
    limit: t(
      '仅解释已知天干与日主的传统关系，供文化参考，不预测人生。',
      'These traditional meanings describe relationships between visible stems and the day master. They do not predict events.',
      'Makna tradisi ini menerangkan hubungan batang yang diketahui dengan tuan hari. Tiada ramalan dibuat.',
      'இவை அறியப்பட்ட தண்டுகளுக்கும் நாள் அதிபதிக்கும் உள்ள மரபுத் தொடர்புகள். எதிர்காலக் கணிப்புகள் இல்லை.',
    ),
    noReading: t(
      '需有明确的日主和至少一个可对照的天干。',
      'A known day master and another stem with a confirmed relationship are needed.',
      'Tuan hari dan satu lagi batang dengan hubungan yang diketahui diperlukan.',
      'நாள் அதிபதியும் அதனுடன் தொடர்புடைய மற்றொரு தண்டும் தேவை.',
    ),
    polarity: [
      t('阴阳相同', 'Same polarity', 'Polariti sama', 'ஒரே தன்மை'),
      t('阴阳相异', 'Opposite polarity', 'Polariti berbeza', 'எதிர்த் தன்மை'),
    ],
    meanings: [
      t(
        '与日主同属一行，传统上借同辈来比喻彼此的联系。',
        'Both stems share an element. The traditional image is that of peers.',
        'Kedua-dua batang berkongsi unsur yang sama, ibarat rakan sebaya dalam tradisi ini.',
        'இரண்டு தண்டுகளுக்கும் ஒரே தனிமம். மரபில் இது சமமானவர்களின் உறவைக் குறிக்கும்.',
      ),
      t(
        '日主生此干，古人以滋养和表达来形容这类关系。',
        'The day master generates this element. It represents nurturing or expression.',
        'Tuan hari menghasilkan unsur ini, lambang asuhan atau luahan.',
        'இந்தத் தனிமத்தை நாள் அதிபதி உருவாக்குகிறது. இது பேணுதல் அல்லது வெளிப்பாட்டைக் குறிக்கும்.',
      ),
      t(
        '日主克此干，传统以“财”指能掌管的事物。',
        'The day master controls this element. Wealth here symbolizes resources under one’s care.',
        'Tuan hari mengawal unsur ini. Kekayaan melambangkan sumber dalam jagaan seseorang.',
        'இந்தத் தனிமத்தை நாள் அதிபதி கட்டுப்படுத்துகிறது. செல்வம் என்பது பொறுப்பில் உள்ள வளங்களின் குறியீடு.',
      ),
      t(
        '此干克日主，传统借官职的约束来比喻规矩和责任。',
        'This element controls the day master. The image of office represents rules and responsibility.',
        'Unsur ini mengawal tuan hari. Jawatan melambangkan peraturan dan tanggungjawab.',
        'இந்தத் தனிமம் நாள் அதிபதியைக் கட்டுப்படுத்துகிறது. பதவி என்பது விதிகள் மற்றும் பொறுப்பின் குறியீடு.',
      ),
      t(
        '此干生日主，传统借“印”来比喻承接与支持。',
        'This element generates the day master. The traditional seal symbolizes support received.',
        'Unsur ini menghasilkan tuan hari. Cap tradisional melambangkan sokongan yang diterima.',
        'இந்தத் தனிமம் நாள் அதிபதியை உருவாக்குகிறது. மரபு முத்திரை பெறும் ஆதரவைக் குறிக்கும்.',
      ),
    ],
  };
}

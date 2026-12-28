import type { Locale } from '../data/repository';
import { tr } from './common';

export function pairPanelLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    write: t(
      '把你们的回答写进信里',
      'Add your answers to the letters',
      'Masukkan jawapan ke dalam surat',
      'கடிதங்களில் பதில்களைச் சேர்க்கவும்',
    ),
    letters: t('两封信', 'Two letters', 'Dua surat', 'இரு கடிதங்கள்'),
    family: t('家庭话题', 'Family topics', 'Topik keluarga', 'குடும்பத் தலைப்புகள்'),
    months: t('每月日历', 'Monthly calendar', 'Kalendar bulanan', 'மாத நாட்காட்டி'),
    familyNote: t(
      '勾选问卷后，家庭篇也会引用双方的回答。',
      'Including the questionnaire adds your answers to the family chapter as well.',
      'Jika soal selidik disertakan, jawapan juga muncul dalam bab keluarga.',
      'வினாக்களைச் சேர்த்தால் பதில்கள் குடும்பப் பகுதியிலும் வரும்.',
    ),
    portrait: t('相处深读', 'Closer look', 'Kenali satu sama lain', 'ஆழ்ந்த பார்வை'),
    survey: t('双人问卷', 'Questionnaire for two', 'Soal selidik berdua', 'இருவர் வினாக்கள்'),
    years: t('感情时间轴', 'Love timeline', 'Garis masa cinta', 'காதல் காலவரிசை'),
    style: t('封面画作', 'Cover art', 'Ilustrasi kulit', 'அட்டைப் படம்'),
    cranes: t('双鹤', 'Cranes', 'Jenjang', 'கொக்குகள்'),
    pine: t('松间晨光', 'Pines at dawn', 'Pain waktu fajar', 'விடியல் மரங்கள்'),
    unlock: t(
      '先完成双人问卷并一起揭晓，才能加入报告。',
      'Complete and reveal the questionnaire together to include it.',
      'Jawab dan lihat hasil bersama sebelum menyertakannya.',
      'இருவரும் பதிலளித்து முடிவைப் பார்த்த பின்னர் சேர்க்கலாம்.',
    ),
    rainAnswer: t(
      '计划有变时，你会先做什么？',
      'What comes first if plans change?',
      'Apa tindakan pertama jika rancangan berubah?',
      'திட்டம் மாறினால் முதலில் என்ன செய்வீர்கள்?',
    ),
    needAnswer: t(
      '什么样的支持对你有用？',
      'What support would help?',
      'Sokongan apa yang membantu anda?',
      'என்ன ஆதரவு உதவும்?',
    ),
    weddingDetails: t(
      '附上已填写的婚礼时间和父母生肖（请先征得家人同意）',
      'Include ceremony time and parents’ zodiac signs with family consent',
      'Sertakan masa majlis dan zodiak ibu bapa dengan izin keluarga',
      'குடும்ப ஒப்புதலுடன் திருமண நேரத்தையும் பெற்றோரின் சீன விலங்கு ராசிகளையும் சேர்க்கவும்',
    ),
    withAnswers: t('含已选回答', 'Includes your answers', 'Termasuk jawapan anda', 'பதில்கள் உட்பட'),
    overview: t('双人对照小结', 'Comparison overview', 'Ringkasan perbandingan', 'ஒப்பீட்டுச் சுருக்கம்'),
    cover: t('插画封面', 'Illustrated cover', 'Kulit bergambar', 'பட அட்டை'),
    coverTitle: t('双人合盘', 'Chart comparison', 'Perbandingan carta', 'ஜாதக ஒப்பீடு'),
    coverLine: t('给两个人的相处手记', 'A journal for two', 'Catatan untuk berdua', 'இருவருக்கான குறிப்பேடு'),
    topics: t(
      '感情、金钱、家庭与沟通',
      'Love, money, family & communication',
      'Kasih, wang, keluarga dan komunikasi',
      'காதல், பணம், குடும்பம், உரையாடல்',
    ),
    needs: t('需要与安全感', 'Emotional needs', 'Keperluan emosi', 'உணர்வுத் தேவைகள்'),
    life: t('生活与开销', 'Daily life and money', 'Kehidupan dan wang', 'வாழ்வும் பணமும்'),
    explore: t('性格与相处', 'How you relate', 'Cara bergaul', 'பழகும் விதம்'),
    decade: t('十年流年对照', 'Ten lunar years', 'Sepuluh tahun lunar', 'பத்து சந்திர ஆண்டுகள்'),
    from: t('起始农历年', 'First lunar year', 'Tahun lunar pertama', 'தொடக்கச் சந்திர ஆண்டு'),
    follow: t('恢复自动起年', 'Reset start', 'Tetapkan semula', 'தொடக்கத்தை மீட்டமை'),
    current: t(
      '未选年份时，从今年农历年开始。',
      'Without a selection the list starts this lunar year.',
      'Tanpa pilihan, senarai bermula pada tahun lunar ini.',
      'தேர்வு செய்யாவிட்டால் நடப்புச் சந்திர ஆண்டில் தொடங்கும்.',
    ),
    reading: t('双方命盘解读', 'Both perspectives', 'Dua sudut bacaan', 'இருவரின் பார்வை'),
    stars: t('紫微合盘', 'Zi Wei for two', 'Dua carta Zi Wei', 'இணை ஸி வேய்'),
    timing: t('大运与婚期', 'Cycles & date', 'Kitaran dan tarikh', 'காலமும் தேதியும்'),
    report: t('合盘报告', 'Comparison report', 'Laporan perbandingan', 'ஒப்பீட்டு அறிக்கை'),
    linked: t('婚期对应农历年', 'Lunar year of date', 'Tahun lunar tarikh pilihan', 'தேதிக்கான சந்திர ஆண்டு'),
    manual: t('手选农历年', 'Manual lunar year', 'Tahun lunar manual', 'தேர்ந்தெடுத்த சந்திர ஆண்டு'),
    restore: t('跟随婚期', 'Use date', 'Ikut tarikh', 'தேதியைப் பயன்படுத்து'),
    unknown: t(
      '农历年未定',
      'Lunar year unavailable',
      'Tahun lunar tidak tersedia',
      'சந்திர ஆண்டு கிடைக்கவில்லை',
    ),
    run: t('对照双方紫微命盘', 'Compare Zi Wei charts', 'Bandingkan carta Zi Wei', 'ஸி வேய் ஒப்பிடு'),
    basis: t(
      '紫微取出生地钟表时间，双方共用同一闰月规则。时辰未定的一方不排紫微盘。',
      'Zi Wei uses local civil time and a shared leap-month rule. Each chart needs a known birth hour.',
      'Zi Wei menggunakan waktu tempatan dan kaedah bulan lompat yang sama. Masa lahir mesti diketahui untuk setiap carta.',
      'உள்ளூர் நேரமும் ஒரே அதிக மாத விதியும் பயன்படும். ஒவ்வொரு ஜாதகத்திற்கும் பிறந்த நேரம் தேவை.',
    ),
    include: t(
      '附上双方出生日期、时间和城市',
      'Include both dates, times and cities of birth',
      'Sertakan tarikh, masa dan bandar kelahiran kedua-duanya',
      'இருவரின் பிறந்த தேதி, நேரம், நகரம் சேர்க்கவும்',
    ),
    hint: t(
      '先在上方排紫微盘或选婚期，再回来勾选相应内容。',
      'Calculate Zi Wei or choose a date above to include those sections.',
      'Kira Zi Wei atau pilih tarikh di atas untuk menyertakan bahagian itu.',
      'ஸி வேய் கணக்கிடவும் அல்லது மேலே தேதியைத் தேர்ந்தெடுக்கவும். பிறகு அந்தப் பகுதியைச் சேர்க்கலாம்.',
    ),
    exportAlert: t(
      '即使隐藏生日，命盘仍属于个人资料。请确认双方同意导出。打印件和 PDF 在结束合盘后仍会保留。',
      'Even without dates of birth, charts contain personal details. Get both people’s permission. A printout or PDF remains after the session ends.',
      'Walaupun tanpa tarikh lahir, carta mengandungi maklumat peribadi. Dapatkan izin kedua-duanya. Cetakan atau PDF kekal selepas sesi tamat.',
      'பிறந்த தேதி இல்லாவிட்டாலும் ஜாதகம் தனிப்பட்ட தகவல். இருவரின் அனுமதியும் பெறவும். அச்சும் PDF கோப்பும் அமர்வுக்குப் பிறகும் இருக்கும்.',
    ),
    caption: t(
      '把出生的年、月、日、时各写成两个字，就得到四柱',
      'Both sets of pillars',
      'Tiang kedua-duanya',
      'இருவரின் தூண்கள்',
    ),
    private: t('仅供双方参阅', 'Private copy', 'Salinan peribadi', 'தனிப்பட்ட பிரதி'),
  };
}

export function pairTopicLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const descriptions: Partial<Record<keyof ReturnType<typeof pairPanelLabels>, string>> = {
    overview: t(
      '先看两人相处的重点，再找一个值得一起聊的话题。',
      'See the main takeaways and find a topic to discuss together.',
      'Lihat isi utama dan pilih satu topik untuk dibincangkan bersama.',
      'முக்கிய கருத்துகளைப் படித்து, இருவரும் பேச ஒரு தலைப்பைத் தேர்ந்தெடுங்கள்.',
    ),
    portrait: t(
      '看看彼此看重什么',
      'What each of you values',
      'Perkara yang penting bagi setiap orang',
      'ஒவ்வொருவருக்கும் எது முக்கியம்',
    ),
    reading: t(
      '对照两人的八字和各自的回答',
      'Compare both charts and any answers given.',
      'Bandingkan kedua-dua carta dan jawapan yang diberi.',
      'இரு ஜாதகங்களையும் அளித்த பதில்களையும் ஒப்பிடுங்கள்.',
    ),
    stars: t(
      '按出生时辰对照两人的紫微命盘',
      'Compare Zi Wei charts using birth times.',
      'Bandingkan carta Zi Wei mengikut waktu lahir.',
      'பிறந்த நேரத்தைக் கொண்டு ஸி வேய் ஜாதகங்களை ஒப்பிடுங்கள்.',
    ),
    report: t(
      '选好章节后，预览或导出完整报告',
      'Choose chapters, then preview or export your full report.',
      'Pilih bab untuk pratonton atau eksport laporan penuh.',
      'பகுதிகளைத் தேர்ந்தெடுத்து முழு அறிக்கையைப் பார்க்கலாம் அல்லது பதிவிறக்கலாம்.',
    ),
  };
  return {
    headings: {
      start: t('第一次看，从这里开始', 'Start here', 'Mula di sini', 'இங்கே தொடங்குங்கள்'),
      connect: t('了解彼此', 'Understand each other', 'Kenali satu sama lain', 'ஒருவரையொருவர் புரிந்துகொள்ள'),
      plan: t('生活与日期选择', 'Daily life and dates', 'Kehidupan dan tarikh', 'வாழ்க்கையும் தேதிகளும்'),
      compare: t(
        '对照命盘与保存报告',
        'Compare charts and save a report',
        'Bandingkan carta dan simpan laporan',
        'ஜாதகங்களை ஒப்பிட்டு அறிக்கையைச் சேமிக்க',
      ),
    },
    descriptions,
  };
}

import type { Locale } from '../data/repository';
import { tr } from './common';
import type { Emphasis } from './ziweiInsightStars';

export function synthesisLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  // Editorial vocabulary for the existing Ten Gods in engine order.
  const topic = (emphasis: Emphasis, zh: string, en: string, ms: string, ta: string) => ({
    emphasis,
    text: t(zh, en, ms, ta),
  });
  const themes = [
    topic('lead', '自主决定', 'independent decisions', 'keputusan sendiri', 'சுய முடிவு'),
    topic('agree', '共同投入时的分寸', 'terms of sharing', 'syarat perkongsian', 'பகிர்வின் எல்லைகள்'),
    topic('sustain', '持续磨练、逐步做出成果', 'steady practice', 'latihan berterusan', 'தொடர் பயிற்சி'),
    topic('adapt', '发现问题后改进做法', 'revising a method', 'pembaikan cara kerja', 'முறையை மேம்படுத்துவது'),
    topic(
      'adapt',
      '随情况调配时间和资源',
      'flexible allocation',
      'agihan yang anjal',
      'வளங்களை மாற்றி ஒதுக்குவது',
    ),
    topic(
      'sustain',
      '稳定投入、量入为出',
      'sustainable commitments',
      'komitmen yang mampu diteruskan',
      'தொடர முடிந்த பங்களிப்பு',
    ),
    topic(
      'lead',
      '压力下的决断',
      'decisions under pressure',
      'keputusan di bawah tekanan',
      'நெருக்கடியில் முடிவெடுப்பது',
    ),
    topic(
      'lead',
      '履行说好的职责',
      'agreed responsibilities',
      'tanggungjawab yang dipersetujui',
      'ஒப்புக்கொண்ட பொறுப்பு',
    ),
    topic('adapt', '换个角度理解问题', 'a different perspective', 'sudut pandangan lain', 'மாற்றுப் பார்வை'),
    topic('sustain', '稳定的支持和积累', 'reliable support', 'sokongan yang stabil', 'நிலையான ஆதரவு'),
  ];
  return {
    themes,
    guide: t(
      '地支只用来找宫位。八字看天干和地支中最主要的藏干（本气），紫微看本宫主星。两套读法不能互相证明。',
      'Each branch locates a palace. Compare the visible and principal hidden stems with the major stars in that palace. The systems do not verify each other.',
      'Setiap cabang menunjukkan satu istana. Bandingkan batang nyata dan batang tersembunyi utama dengan bintang utama di situ. Kedua-dua sistem tidak saling mengesahkan.',
      'ஒவ்வொரு கிளையும் ஓர் இடத்தைக் காட்டும். வெளிப்படும் தண்டு மற்றும் முதன்மை மறைத் தண்டை அங்குள்ள முதன்மை நட்சத்திரங்களுடன் ஒப்பிடலாம். இவை ஒன்றையொன்று உறுதிப்படுத்தாது.',
    ),
    empty: t(
      '无主星的宫位只读八字，不借对宫星曜。',
      'Where a palace has no major stars, only BaZi is read. No stars are borrowed from the opposite palace.',
      'Jika istana tiada bintang utama, hanya BaZi dibaca tanpa meminjam bintang istana bertentangan.',
      'முதன்மை நட்சத்திரம் இல்லாத இடத்தில் பாசி மட்டும் படிக்கப்படுகிறது. எதிரிடத்து நட்சத்திரங்களை இங்கு சேர்ப்பதில்லை.',
    ),
    main: t('本气', 'Main hidden stem', 'Batang tersembunyi utama', 'முதன்மை மறைத் தண்டு'),
    review: t(
      '这些侧重点来自传统解读，不能据此推断你的性格或未来。',
      'These traditional themes cannot establish character or predict outcomes.',
      'Tema tradisi ini tidak menentukan sifat atau meramalkan hasil.',
      'இந்த மரபுக் குறிப்புகள் குணத்தையோ எதிர்காலத்தையோ தீர்மானிப்பதில்லை.',
    ),
    blank: t(
      '合读需要两张本命盘和能确定的日主。这一章先留白，上方已经排出的内容仍可单独阅读。',
      'This reading needs both natal charts and a known day master. We leave it blank. Available results above can still be read separately.',
      'Bacaan bersama memerlukan kedua-dua carta kelahiran dan tuan hari yang pasti. Bahagian ini dibiarkan kosong. Hasil di atas masih boleh dibaca berasingan.',
      'இரண்டு பிறப்பு ஜாதகங்களும் உறுதியான நாள் அதிபதியும் தேவை. இப்பகுதி காலியாக இருக்கும். மேலுள்ள முடிவுகளைத் தனித்தனியாகப் படிக்கலாம்.',
    ),
    gap: t(
      '依据不足，这一段留白。',
      'Insufficient evidence for this passage.',
      'Maklumat tidak cukup untuk bahagian ini.',
      'இப்பகுதிக்குப் போதிய தகவல் இல்லை.',
    ),
    // Order follows PalaceId, matching ziweiLabels.
    topics: [
      t('自己的选择', 'A personal choice', 'Pilihan sendiri', 'சொந்தத் தேர்வு'),
      t('手足分工', 'Sharing tasks with siblings', 'Tugas adik-beradik', 'உடன்பிறப்புகளுடன் பணிப்பகிர்வு'),
      t('亲密关系', 'Time together', 'Masa bersama', 'சேர்ந்து செலவிடும் நேரம்'),
      t('陪伴晚辈', 'Helping a younger person', 'Menemani anak muda', 'இளையவருக்கு உதவுதல்'),
      t('时间和资源怎么分配', 'Using what you have', 'Guna apa yang ada', 'இருப்பதைப் பயன்படுத்துதல்'),
      t('给自己留点力气', 'Leaving room to rest', 'Ruang untuk berehat', 'ஓய்வுக்கு இடம்'),
      t('适应新环境', 'Somewhere new', 'Tempat baharu', 'புதிய இடம்'),
      t('朋友之间', 'Among friends', 'Sesama kawan', 'நண்பர்களிடையே'),
      t('接到新任务', 'A new assignment', 'Tugasan baharu', 'புதிய பணி'),
      t('共用的家', 'A shared home', 'Rumah bersama', 'பகிர்ந்து வாழும் வீடு'),
      t('怎样才算放松', 'What feels restful', 'Cara bersantai', 'எது நிம்மதி தரும்'),
      t('和长辈商量', 'Talking with elders', 'Berbincang dengan orang tua', 'பெரியோருடன் பேசுதல்'),
    ],
  };
}

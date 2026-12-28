import type { Locale } from '../data/repository';
import { tr } from './common';

export function calendarLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('个人运势日历', 'Personal transit calendar', 'Kalendar peribadi', 'தனிப்பட்ட கால நாட்காட்டி'),
    previous: t('上个月', 'Previous month', 'Bulan lepas', 'முந்தைய மாதம்'),
    next: t('下个月', 'Next month', 'Bulan depan', 'அடுத்த மாதம்'),
    guide: t(
      '点公历日期，查看当天的流年、流月和流日。日格里的两个汉字是当天的干支。',
      'Choose a Gregorian date for its year, month and day readings. The two Chinese characters show each day’s stem and branch.',
      'Pilih tarikh Masihi untuk bacaan tahun, bulan dan hari. Dua aksara Cina menunjukkan batang dan cabang hari.',
      'ஆண்டு, மாதம், நாள் விவரங்களுக்குக் கிரிகோரியன் தேதியைத் தேர்ந்தெடுக்கவும். இரு சீன எழுத்துகள் நாளின் தண்டையும் கிளையையும் காட்டுகின்றன.',
    ),
    note: t(
      '下面按十神或命宫的位置给你一个思考角度。传统名称不代表吉凶，也不能预测会发生什么。',
      'The Ten Gods or Life palace give a starting point for reflection. Their traditional names do not predict good or bad events.',
      'Sepuluh Dewa atau istana Diri memberi topik renungan. Nama tradisi tidak meramalkan peristiwa baik atau buruk.',
      'பத்து உறவுகளும் வாழ்வு இடமும் சிந்திக்க உதவும் தலைப்புகள். மரபுப் பெயர்கள் நல்லதோ கெட்டதோ நடக்கும் என்று கணிப்பதில்லை.',
    ),
    // Questions are editorial prompts, indexed by the existing ten-god order.
    prompts: [
      t(
        '同伴之间，哪件事各自做反而更合适？',
        'Which task could you and a peer each do independently?',
        'Tugas mana lebih sesuai dibuat sendiri oleh setiap rakan?',
        'நண்பர்களுடன் எந்த வேலையைத் தனித்தனியே செய்யலாம்?',
      ),
      t(
        '和别人共用时间或资源，怎样分才公平？',
        'How could you share time or resources fairly?',
        'Bagaimana membahagi masa atau sumber dengan adil?',
        'நேரத்தையும் வளங்களையும் எப்படிச் சமமாகப் பகிரலாம்?',
      ),
      t(
        '哪件喜欢做的事，值得留点时间慢慢做？',
        'What would you enjoy making time for?',
        'Apa yang anda suka dan mahu luangkan masa untuknya?',
        'விரும்பிய எந்தச் செயலுக்கு நேரம் ஒதுக்கலாம்?',
      ),
      t(
        '有不同意见时，怎么说更容易让人听懂？',
        'How could you explain a different view clearly?',
        'Bagaimana menyatakan pandangan berbeza dengan jelas?',
        'மாற்றுக் கருத்தை எப்படித் தெளிவாகச் சொல்லலாம்?',
      ),
      t(
        '有新点子时，可以先用手边什么资源试一试？',
        'What could you use to try a new idea on a small scale?',
        'Apa yang sudah ada untuk mencuba idea baharu?',
        'புதிய முயற்சிக்கு கையில் உள்ள எதைப் பயன்படுத்தலாம்?',
      ),
      t(
        '日常开销里，有哪一笔想仔细看看？',
        'Which everyday expense would you like to review?',
        'Perbelanjaan harian mana yang ingin disemak?',
        'எந்த அன்றாடச் செலவைத் திரும்பிப் பார்க்கலாம்?',
      ),
      t(
        '事情都挤在一起时，哪一件最需要先处理？',
        'When tasks pile up, which one comes first?',
        'Jika tugas bertimbun, yang mana perlu didahulukan?',
        'வேலைகள் குவிந்தால் எதை முதலில் செய்வது?',
      ),
      t(
        '哪项约定需要再确认一次分工和期限？',
        'Which commitment needs clearer roles and deadlines?',
        'Janji mana perlu tugas dan tarikh akhir yang lebih jelas?',
        'எந்தப் பொறுப்பின் பங்கையும் காலக்கெடுவையும் தெளிவாக்கலாம்?',
      ),
      t(
        '换个方法学，哪一步可能更容易理解？',
        'Which step might be clearer with a different approach?',
        'Langkah mana lebih jelas dengan cara belajar lain?',
        'மாற்று முறையில் எந்தப் படி எளிதாகப் புரியும்?',
      ),
      t(
        '想学的事，可以向谁请教？',
        'Who could help you learn something new?',
        'Siapa boleh membantu anda belajar sesuatu?',
        'புதிதாகக் கற்க யாரிடம் உதவி கேட்கலாம்?',
      ),
    ],
    // These themes follow the twelve natal palace IDs.
    themes: [
      t('自己的安排', 'Personal plans', 'Rancangan diri', 'சொந்தத் திட்டங்கள்'),
      t('与手足相处', 'Siblings', 'Adik-beradik', 'உடன்பிறப்புகள்'),
      t('亲密关系', 'Close relationships', 'Hubungan rapat', 'நெருங்கிய உறவுகள்'),
      t(
        '陪伴晚辈',
        'Time with younger relatives',
        'Masa dengan ahli keluarga lebih muda',
        'இளையவர்களுடன் நேரம்',
      ),
      t('日常收支', 'Everyday budget', 'Belanjawan harian', 'அன்றாட வரவு செலவு'),
      t('作息和休息', 'Rest and routines', 'Rehat dan rutin', 'ஓய்வும் பழக்கங்களும்'),
      t('出行安排', 'Travel plans', 'Rancangan perjalanan', 'பயணத் திட்டங்கள்'),
      t('朋友和同事', 'Friends and colleagues', 'Rakan dan teman sekerja', 'நண்பர்களும் சக ஊழியர்களும்'),
      t('工作分工', 'Work responsibilities', 'Pembahagian kerja', 'வேலைப் பொறுப்புகள்'),
      t('居住空间', 'Home life', 'Ruang kediaman', 'வீட்டுச் சூழல்'),
      t('放松和兴趣', 'Rest and hobbies', 'Rehat dan hobi', 'ஓய்வும் பொழுதுபோக்கும்'),
      t('与长辈相处', 'Older relatives', 'Ahli keluarga lebih tua', 'பெரியவர்கள்'),
    ],
    periods: [
      t(
        '这一年，最想慢慢改变什么？',
        'What would you like to change over the year?',
        'Apa yang mahu diubah sepanjang tahun ini?',
        'இந்த ஆண்டில் எதை மாற்ற விரும்புகிறீர்கள்?',
      ),
      t(
        '这个月，哪件事值得提前安排？',
        'What could you plan ahead for this month?',
        'Apa yang boleh dirancang awal bulan ini?',
        'இந்த மாதம் எதை முன்கூட்டியே திட்டமிடலாம்?',
      ),
      t(
        '这一天，能先做哪件小事？',
        'What small step could you take that day?',
        'Apa langkah kecil yang boleh diambil pada hari itu?',
        'அந்த நாளில் என்ன சிறு படி எடுக்கலாம்?',
      ),
    ],
  };
}

// The ten-god pairs use the element direction computed by transitGod.
// Name the generating or controlling element first, whichever side it is on.
export function elementLine(locale: Locale, god: number, natal: string, target: string) {
  const relation = Math.floor(god / 2);
  if (relation === 0)
    return tr(locale, '与日主同属' + natal, 'Both are ' + natal, 'Kedua-duanya ' + natal, 'இரண்டும் ' + natal);
  const [first, second] = relation > 2 ? [target, natal] : [natal, target];
  return relation === 1 || relation === 4
    ? tr(
        locale,
        first + '生' + second,
        first + ' generates ' + second,
        first + ' menjana ' + second,
        first + ' → ' + second + ' (உருவாக்கம்)',
      )
    : tr(
        locale,
        first + '克' + second,
        first + ' controls ' + second,
        first + ' mengawal ' + second,
        first + ' → ' + second + ' (கட்டுப்பாடு)',
      );
}

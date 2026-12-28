import type { Locale } from '../data/repository';
import { tr } from './common';

export const lifeTopics = ['home', 'money', 'education'] as const;
export type LifeTopic = (typeof lifeTopics)[number];

export function lifeLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '一起过日子，怎么商量？',
      'Making everyday decisions together',
      'Cara membuat keputusan bersama',
      'அன்றாட முடிவுகளைச் சேர்ந்து எடுப்பது',
    ),
    scope: t(
      '每题都有两种约定示例。你们可以照着说，也可以改成自己习惯的说法。',
      'These are conversation starters. Change either example to suit you. They make no predictions.',
      'Ini latihan berbual, bukan ramalan. Ubah kedua-dua contoh mengikut kesesuaian anda.',
      'இவை உரையாடல் பயிற்சிகள். இரண்டு எடுத்துக்காட்டுகளையும் உங்களுக்கு ஏற்றபடி மாற்றலாம். இவை கணிப்புகள் அல்ல.',
    ),
    ask: t('轮流问对方', 'Ask each other', 'Tanya satu sama lain', 'மாறி மாறிக் கேளுங்கள்'),
    choose: t('选个说法试试看', 'Try a starting point', 'Cuba satu pendekatan', 'ஒரு வழியைத் தேர்ந்தெடுங்கள்'),
    sample: t('约定示例', 'Sample agreement', 'Contoh persetujuan', 'பேசி ஒப்புக்கொள்ள ஒரு மாதிரி'),
    revisit: t('聊完再问一句', 'One more question', 'Satu soalan lagi', 'இன்னொரு கேள்வி'),
    optional: t(
      '假如你们一起照顾孩子，可以聊聊这一题。不适用就跳过。',
      'If you care for a child together, you can try this exercise. Otherwise, skip it.',
      'Jika anda menjaga anak bersama, cuba topik ini. Jika tidak berkaitan, langkau sahaja.',
      'இருவரும் சேர்ந்து குழந்தையைக் கவனித்தால் இதைப் பேசலாம். பொருந்தாவிட்டால் தவிர்க்கலாம்.',
    ),
    home: {
      name: t('婚后生活', 'Married life', 'Hidup berumah tangga', 'திருமண வாழ்க்கை'),
      scene: t(
        '晚饭后的厨房谁收拾？',
        'Who cleans up after dinner?',
        'Siapa mengemas dapur selepas makan?',
        'இரவு உணவுக்குப் பின் சமையலறையைச் சுத்தம் செய்வது யார்?',
      ),
      situation: t(
        '一个人这周有两晚要加班。做饭、洗碗、擦灶台，平时的分工有点难照办。',
        'One of you works late twice this week. Cooking, dishes and wiping the stove no longer fit the usual routine.',
        'Seorang perlu bekerja lewat dua malam minggu ini. Susah hendak ikut jadual biasa untuk memasak, mencuci pinggan dan mengelap dapur.',
        'இந்த வாரம் இரண்டு இரவுகளில் ஒருவருக்கு வேலை நீள்கிறது. சமைப்பது, பாத்திரம் கழுவுவது, அடுப்பு துடைப்பது ஆகியவற்றை வழக்கம்போல் பகிர முடியவில்லை.',
      ),
      question: t(
        '哪件家务最让你累？这周我能接手哪一件？',
        'Which chore wears you out most? What could I take over this week?',
        'Kerja rumah mana paling meletihkan awak? Apa yang boleh saya ambil alih minggu ini?',
        'எந்த வேலை உன்னை மிகவும் களைப்பாக்குகிறது? இந்த வாரம் நான் எதை எடுத்துக்கொள்ளலாம்?',
      ),
      plans: [
        [
          t('按任务分', 'Split the tasks', 'Bahagi kerja', 'வேலையைப் பகிர்வோம்'),
          t(
            '这周你做饭，我洗碗、擦灶台。哪天赶不回来，午饭时说一声，咱们就换个分工。',
            'This week you cook, I wash up and wipe the stove. If either of us will be late, let’s say so at lunch and swap jobs.',
            'Minggu ini awak masak, saya cuci pinggan dan lap dapur. Kalau balik lewat, beritahu waktu tengah hari supaya kita boleh bertukar tugas.',
            'இந்த வாரம் நீ சமைக்கலாம். நான் பாத்திரம் கழுவி அடுப்பைத் துடைக்கிறேன். தாமதமானால் மதியமே சொல்லி வேலையை மாற்றிக்கொள்வோம்.',
          ),
        ],
        [
          t('轮流包一晚', 'Alternate nights', 'Bergilir ikut malam', 'ஒவ்வொரு இரவும் ஒருவர்'),
          t(
            '加班那两晚，先到家的人包下晚饭和收拾。另一个人周末接手两晚。',
            'On the two late nights, whoever gets home first handles dinner and cleanup. The other takes both weekend nights.',
            'Pada dua malam itu, yang pulang dahulu urus makan malam dan mengemas. Pasangan pula ambil kedua-dua malam hujung minggu.',
            'அந்த இரு இரவுகளில் முதலில் வருபவர் உணவையும் சுத்தம் செய்வதையும் கவனிக்கலாம். வார இறுதியில் இரண்டு இரவுகளையும் மற்றவர் பார்த்துக்கொள்ளலாம்.',
          ),
        ],
      ],
      check: t(
        '星期天再聊时，哪件事你想换一下？',
        'When we check in on Sunday, what might you want to change?',
        'Bila kita bincang pada hari Ahad, apa yang awak mahu ubah?',
        'ஞாயிறன்று மீண்டும் பேசும்போது எதை மாற்ற விரும்புவாய்?',
      ),
    },
    money: {
      name: t('理财', 'Shared spending', 'Belanja bersama', 'கூட்டுச் செலவு'),
      scene: t(
        '一起买沙发，今天定吗？',
        'Do we decide on the sofa today?',
        'Nak buat keputusan tentang sofa hari ini?',
        'சோபா வாங்குவது பற்றி இன்றே முடிவு செய்வோமா?',
      ),
      situation: t(
        '一个人想趁打折下单，另一个人担心这个月还有别的开销。',
        'One person likes the sale price. The other is thinking about this month’s other expenses.',
        'Seorang tertarik dengan harga promosi. Seorang lagi memikirkan belanja lain bulan ini.',
        'ஒருவருக்குத் தள்ளுபடி விலை பிடித்திருக்கிறது. மற்றவர் இந்த மாதத்தின் பிற செலவுகளை நினைக்கிறார்.',
      ),
      question: t(
        '你最在意的是价格、什么时候买，还是我们怎么一起做决定？',
        'What matters most to you here — the price, the timing or how we decide together?',
        'Apa yang paling penting bagi awak, harga, masa membeli atau cara kita membuat keputusan bersama?',
        'விலை, வாங்கும் நேரம், இருவரும் முடிவெடுக்கும் முறை ஆகியவற்றில் உனக்கு எது முக்கியம்?',
      ),
      plans: [
        [
          t('先把顾虑说清楚', 'Share concerns', 'Kongsi kebimbangan', 'கவலைகளைப் பகிர்வோம்'),
          t(
            '我说说想换沙发的理由，你说说担心哪笔开销。等两个人都愿意了再定。',
            'I’ll explain why I want a new sofa. You can tell me which expense worries you. We’ll decide when we both feel ready.',
            'Saya terangkan sebab nak tukar sofa. Awak ceritakan belanja yang merisaukan awak. Kita putuskan apabila kedua-duanya bersedia.',
            'புதிய சோபா எதற்கு என்று நான் சொல்கிறேன். எந்தச் செலவு கவலை தருகிறது என்று நீ சொல்லலாம். இருவரும் தயாரானதும் முடிவு செய்வோம்.',
          ),
        ],
        [
          t('约个时间再谈', 'Pick a time to revisit', 'Tetapkan masa berbincang', 'மீண்டும் பேச நேரம் குறிப்போம்'),
          t(
            '今晚先记下喜欢的款式。周六吃过早饭，咱们再聊要不要买、要不要换一款。',
            'Let’s note the model we like tonight. After breakfast on Saturday we can discuss buying it, choosing another or passing.',
            'Malam ini kita catat model pilihan. Selepas sarapan Sabtu kita bincang sama ada mahu beli, pilih yang lain atau batalkan.',
            'பிடித்த வகையை இன்று குறித்துக்கொள்வோம். சனிக்கிழமை காலை உணவுக்குப் பின் இதை வாங்கலாமா, வேறு வகை பார்க்கலாமா, வேண்டாமா என்று பேசலாம்.',
          ),
        ],
      ],
      check: t(
        '下次碰到类似的开销，哪一步你希望我们一起做？',
        'Which step would you like us to take together next time?',
        'Lain kali, langkah mana yang awak mahu kita buat bersama?',
        'அடுத்த முறை எந்தக் கட்டத்தில் நாம் சேர்ந்து முடிவெடுக்க வேண்டும் என விரும்புகிறாய்?',
      ),
    },
    education: {
      name: t('子女教育', 'Learning at home', 'Pendidikan anak', 'குழந்தையின் கல்வி'),
      scene: t(
        '放学先写作业，还是先歇会儿？',
        'Homework or a break first?',
        'Kerja sekolah atau rehat dahulu?',
        'முதலில் வீட்டுப்பாடமா, ஓய்வா?',
      ),
      situation: t(
        '一个人怕作业拖到睡前，另一个人觉得孩子放学回来需要喘口气。',
        'One adult worries homework will run into bedtime. The other wants the child to unwind after school.',
        'Seorang bimbang kerja sekolah tertangguh hingga waktu tidur. Seorang lagi mahu anak berehat selepas sekolah.',
        'வீட்டுப்பாடம் தூங்கும் நேரம் வரை நீளுமோ என்று ஒருவருக்குக் கவலை. பள்ளியிலிருந்து வந்ததும் குழந்தைக்கு ஓய்வு தேவை என மற்றவர் நினைக்கிறார்.',
      ),
      question: t(
        '咱们各自最担心什么？孩子觉得放学后哪段时间最容易专心？',
        'What worries each of us? When does the child find it easiest to focus?',
        'Apa yang kita masing-masing risaukan? Bila anak rasa paling mudah untuk fokus?',
        'நம் இருவரின் கவலைகள் என்ன? எந்த நேரத்தில் கவனம் செலுத்த முடிகிறது எனக் குழந்தை நினைக்கிறது?',
      ),
      plans: [
        [
          t('先听孩子说', 'Hear the child first', 'Dengar pendapat anak', 'குழந்தையிடம் கேட்போம்'),
          t(
            '我们先问孩子想怎么安排，再一起定个开始时间。周五听听孩子觉得哪里不方便。',
            'Let’s hear the child’s ideas and agree on a start time together. On Friday we’ll ask what was difficult.',
            'Kita dengar idea anak dan pilih masa mula bersama. Hari Jumaat kita tanya apa yang susah bagi anak.',
            'குழந்தையின் கருத்தைக் கேட்டுப் பிறகு தொடங்கும் நேரத்தைச் சேர்ந்து முடிவு செய்வோம். வெள்ளியன்று என்ன சிரமம் இருந்தது என்று கேட்போம்.',
          ),
        ],
        [
          t('试两种安排', 'Try both routines', 'Cuba dua cara', 'இரு முறைகளையும் முயல்வோம்'),
          t(
            '如果孩子也愿意，一天先歇一会儿，另一天先做一道题。试过后一起选更顺手的办法。',
            'If the child agrees, try a break first one day and one homework question first another day. Then choose together.',
            'Kalau anak setuju, satu hari rehat dahulu, hari lain cuba satu soalan dahulu. Kemudian pilih bersama.',
            'குழந்தைக்கும் விருப்பமிருந்தால் ஒரு நாள் முதலில் ஓய்வெடுக்கலாம். மற்றொரு நாள் ஒரு கேள்விக்கு விடை எழுதித் தொடங்கலாம். பிறகு சேர்ந்து தேர்வு செய்வோம்.',
          ),
        ],
      ],
      check: t(
        '如果我们意见不同，怎么避免让孩子夹在中间选边站？',
        'If we disagree, how can we avoid asking the child to take sides?',
        'Kalau kita berbeza pendapat, bagaimana kita elakkan anak terpaksa memilih pihak?',
        'நாம் உடன்படாவிட்டால் குழந்தையை யாராவது ஒருவர் பக்கம் நிற்கச் சொல்லாமல் எப்படி பேசலாம்?',
      ),
    },
  } as const;
}

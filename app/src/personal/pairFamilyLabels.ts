import type { Locale } from '../data/repository';
import { tr } from './common';

export function familyTitle(locale: Locale) {
  return tr(
    locale,
    '婚姻、孩子与两边家庭',
    'Marriage, children and both families',
    'Perkahwinan, anak dan kedua-dua keluarga',
    'திருமணம், குழந்தைகள், இரு குடும்பங்கள்',
  );
}

export function familyLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    guide: t(
      '选个情境，轮流试着说。选项只是练习，不代表你们的家庭情况。',
      'Pick a situation and try both voices. Your selection is for practice only.',
      'Pilih situasi dan bergilir mencuba kedua-dua peranan. Pilihan hanya untuk latihan.',
      'ஒரு சூழலைத் தேர்ந்து இரு பக்கமும் பேசிப் பாருங்கள். தேர்வு பயிற்சிக்கு மட்டுமே.',
    ),
    overview: t(
      '以下是四种假设情境。挑一个适合你们的例子，其余可以跳过。',
      'These are four hypothetical situations. Choose a useful example and skip the rest.',
      'Ini empat contoh situasi. Pilih satu yang sesuai dan langkau yang lain.',
      'இவை நான்கு கற்பனைச் சூழல்கள். பொருத்தமான ஒன்றைத் தேர்ந்து மற்றவற்றைத் தவிர்க்கலாம்.',
    ),
    privacy: t(
      '打印本章会列出四种情境和八字参考，不标记你选了哪种。另勾选问卷，才会附上争执和父母界限两题的回答。',
      'This chapter prints all four examples and the BaZi reference without marking your selection. Include the survey separately to add the answers on disagreements and family boundaries.',
      'Bab bercetak memaparkan empat contoh dan rujukan BaZi tanpa menandakan pilihan anda. Pilih soal selidik secara berasingan untuk menyertakan jawapan tentang perselisihan dan batas keluarga.',
      'அச்சில் நான்கு எடுத்துக்காட்டுகளும் பா ஸி குறிப்பும் வரும். உங்கள் தேர்வு தெரியாது. கேள்வித்தாளையும் தேர்ந்தால் மட்டுமே கருத்து வேறுபாடு, குடும்ப எல்லைகள் குறித்த பதில்கள் சேரும்.',
    ),
    chart: t(
      '八字参考 · 两人的日支',
      'BaZi · Birth day branches',
      'BaZi · Cabang hari lahir',
      'பா ஸி · பிறந்த நாளின் கிளைகள்',
    ),
    limit: t(
      '日柱的第二个字叫日支。这里只借传统说法提个问题，不用它判断婚姻好坏、是否会有孩子或孩子的性格。',
      'The day branch is the second character of the day pillar. This tradition suggests a question only. It cannot predict marriage, parenthood or a child’s traits.',
      'Cabang hari ialah aksara kedua tiang hari. Tradisi ini hanya mencetuskan soalan. Ia tidak meramal perkahwinan, zuriat atau sifat anak.',
      'நாள் தூணின் இரண்டாம் எழுத்து நாள் கிளை. இந்த மரபு உரையாடலுக்கு மட்டுமே. திருமண வாழ்க்கை, குழந்தைப் பேறு அல்லது குழந்தையின் குணத்தை இது கணிக்காது.',
    ),
    answers: t('已揭晓的问卷', 'Revealed survey answers', 'Jawapan yang telah dikongsi', 'பகிர்ந்த பதில்கள்'),
    noAnswers: t(
      '这里没有使用问卷答案。可以直接聊上面的例子。',
      'No survey answers are used here. You can use the examples as they are.',
      'Tiada jawapan soal selidik digunakan di sini. Bincangkan contoh di atas jika sesuai.',
      'கேள்வித்தாள் பதில்கள் இங்கே பயன்படுத்தப்படவில்லை. எடுத்துக்காட்டுகளை நேரடியாகப் பேசலாம்.',
    ),
    note: t(
      '问卷只反映当时的选择，没有问你们想不想要孩子。',
      'These answers reflect preferences at the time. The survey did not ask whether you want children.',
      'Jawapan mencerminkan pilihan ketika itu. Soal selidik tidak bertanya sama ada anda mahukan anak.',
      'அப்போது சொன்ன விருப்பங்கள் மட்டுமே இவை. குழந்தை வேண்டுமா என்று கேள்வித்தாளில் கேட்கவில்லை.',
    ),
    say: t('一方可以说', 'One of you', 'Seorang', 'ஒருவர்'),
    reply: t('另一方可以接着说', 'The other', 'Pasangan', 'மற்றவர்'),
    trial: t('试个约定', 'Try an agreement', 'Cuba persetujuan ini', 'ஒப்பந்தம் செய்து பாருங்கள்'),
    review: t('再问一句', 'Check in', 'Tanya lagi', 'மீண்டும் கேளுங்கள்'),
    start: t('从这件事试起', 'A place to start', 'Langkah pertama', 'முதல் முயற்சி'),
    practice: t('情境练习', 'Practice scenarios', 'Latihan situasi', 'பயிற்சிச் சூழல்கள்'),
  };
}

export function familyCases(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return [
    {
      id: 'couple',
      topics: ['time', 'conflict'],
      bridge: t(
        '“如果今晚想休息，能不能先告诉我明天几点方便再聊？”',
        '“If you’d like a quiet evening, could we first pick a time to talk tomorrow?”',
        '“Kalau awak mahu berehat malam ini, boleh kita pilih waktu untuk berbual esok?”',
        '“இன்றிரவு ஓய்வு வேண்டுமெனில் நாளை எப்போது பேசலாம் என்று இப்போது சொல்லலாமா?”',
      ),
      tab: t('婚后相处', 'Married life', 'Hidup berdua', 'மணவாழ்க்கை'),
      issue: t(
        '临时加班，原定的两人晚餐又取消了',
        'Overtime cancels another dinner together',
        'Makan malam berdua batal lagi kerana kerja lebih masa',
        'மீண்டும் கூடுதல் வேலையால் இரவு உணவுத் திட்டம் ரத்து',
      ),
      say: t(
        '“我知道你走不开。我难受的是一直等，不知道今晚还见不见。”',
        '“I know you’re stuck at work. Waiting without knowing if we’ll meet is hard.”',
        '“Saya tahu awak masih bekerja. Menunggu tanpa tahu sama ada kita akan bertemu itu susah.”',
        '“உனக்கு வேலை இருப்பது தெரியும். சந்திப்போமா என்று தெரியாமல் காத்திருப்பது கஷ்டம்.”',
      ),
      reply: t(
        '“下次六点前我先报个信。今晚你想聊十分钟，还是明早一起吃早餐？”',
        '“I’ll update you by six. Would you prefer a short call tonight or breakfast tomorrow?”',
        '“Saya akan beritahu sebelum enam. Mahu telefon sebentar malam ini atau sarapan esok?”',
        '“ஆறு மணிக்குள் தகவல் சொல்கிறேன். இன்று சிறிது பேசலாமா, நாளை சேர்ந்து காலை உணவு சாப்பிடலாமா?”',
      ),
      trial: t(
        '这周谁要改约，谁先通知，再提一个能做到的新时间。',
        'This week, whoever changes plans gives notice and offers a time they can keep.',
        'Minggu ini, sesiapa yang mengubah rancangan perlu memaklumkan dan mencadangkan waktu baharu yang sesuai.',
        'இந்த வாரம் திட்டத்தை மாற்றுபவர் முன்பே தகவல் தந்து தன்னால் வரக்கூடிய நேரத்தைச் சொல்லட்டும்.',
      ),
      review: t(
        '周末再问，提前说一声有没有让人少等一点？',
        'At the weekend, ask if earlier notice reduced waiting.',
        'Pada hujung minggu, tanya sama ada makluman awal mengurangkan masa menunggu.',
        'முன்பே சொன்னதால் காத்திருப்பு குறைந்ததா என்று வார இறுதியில் கேளுங்கள்.',
      ),
    },
    {
      id: 'none',
      topics: ['parents', 'time'],
      bridge: t(
        '“我想早点离开聚会，你想多陪家人。我们分开回去，还是一起待到八点？”',
        '“I want to leave early and you’d like more family time. Go home separately or stay together until eight?”',
        '“Saya mahu balik awal, awak mahu bersama keluarga lebih lama. Balik berasingan atau bersama pada pukul lapan?”',
        '“நான் முன்னதாகக் கிளம்ப விரும்புகிறேன். நீ இன்னும் இருக்க விரும்புகிறாய். தனியாகச் செல்லலாமா, எட்டு மணி வரை சேர்ந்து இருக்கலாமா?”',
      ),
      tab: t('没有孩子', 'Without children', 'Tanpa anak', 'குழந்தைகள் இல்லாமல்'),
      issue: t(
        '聚餐时，亲戚又问什么时候要孩子',
        'Relatives ask about children at dinner',
        'Saudara bertanya tentang anak ketika makan',
        'விருந்தில் உறவினர்கள் குழந்தை பற்றிக் கேட்கிறார்கள்',
      ),
      say: t(
        '“我不想当着大家解释。如果他们再问，你能帮我换个话题吗？”',
        '“I’d rather keep this private. If they ask again, could you help change the subject?”',
        '“Saya mahu hal ini kekal peribadi. Kalau ditanya lagi, boleh bantu tukar topik?”',
        '“இதை எல்லோரிடமும் பேச விருப்பமில்லை. மீண்டும் கேட்டால் பேச்சை மாற்ற உதவுவாயா?”',
      ),
      reply: t(
        '“好。我会说，谢谢关心，有想分享的事我们会自己说。然后聊聊下次聚餐。”',
        '“I’ll thank them and say we’ll share when we want to. Then I’ll ask about the next dinner.”',
        '“Saya akan ucap terima kasih dan kata kita akan kongsi apabila mahu. Kemudian saya tanya tentang jamuan seterusnya.”',
        '“நன்றி, சொல்ல விரும்பும்போது சொல்கிறோம் எனச் சொல்லிவிட்டு அடுத்த சந்திப்பைப் பற்றிக் கேட்கிறேன்.”',
      ),
      trial: t(
        '聚餐前约好一句共同回应和一个求助暗号。不替对方透露私人原因。',
        'Before dinner agree on one reply and a signal for help. Keep private reasons private.',
        'Sebelum makan, sepakati satu jawapan dan isyarat meminta bantuan. Rahsiakan sebab peribadi.',
        'விருந்துக்கு முன் ஒரு பதிலையும் உதவி கேட்க ஒரு சைகையையும் முடிவு செய்யுங்கள். தனிப்பட்ட காரணங்களைப் பகிர வேண்டாம்.',
      ),
      review: t(
        '回来后问，刚才我接话的时机合适吗？',
        'Afterwards ask if the timing of the support felt right.',
        'Selepas itu tanya sama ada masa untuk membantu tadi sesuai.',
        'பிறகு, சரியான நேரத்தில் உதவினேனா என்று கேளுங்கள்.',
      ),
    },
    {
      id: 'unsure',
      topics: ['future', 'money'],
      bridge: t(
        '“我想先想象未来，你想谈具体开销。能不能先各说一个愿望，再列一个想查清的费用？”',
        '“Could we share one hope each before looking into one cost together?”',
        '“Boleh kita kongsi satu harapan seorang sebelum menyemak satu kos bersama?”',
        '“ஒரு செலவைப் பற்றித் தெரிந்துகொள்ளும் முன் ஆளுக்கொரு விருப்பத்தைப் பகிரலாமா?”',
      ),
      tab: t('还没想好', 'Still deciding', 'Belum pasti', 'இன்னும் முடிவில்லை'),
      issue: t(
        '一方想谈养育计划，另一方还没准备好',
        'One wants to discuss children, the other needs time',
        'Seorang mahu berbincang tentang anak, seorang lagi perlukan masa',
        'ஒருவர் குழந்தை பற்றிப் பேச விரும்புகிறார், மற்றவருக்கு நேரம் தேவை',
      ),
      say: t(
        '“我还没想好。我担心的是照顾的时间会不会全压在一个人身上。”',
        '“I’m undecided. I worry that one of us might end up doing all the care.”',
        '“Saya belum pasti. Saya bimbang semua tugas menjaga anak dipikul seorang sahaja.”',
        '“இன்னும் முடிவெடுக்கவில்லை. முழுப் பராமரிப்பும் ஒருவரிடமே வந்துவிடுமோ எனக் கவலை.”',
      ),
      reply: t(
        '“今天先不做决定。我想听听你最想保留的生活，也说说我的顾虑。”',
        '“No decision today. I’d like to hear what you want to keep in your life and share my worries.”',
        '“Tak perlu putuskan hari ini. Saya mahu dengar apa yang awak mahu kekalkan dan kongsi kebimbangan saya.”',
        '“இன்று முடிவு வேண்டாம். நீ எதைத் தொடர விரும்புகிறாய் என்று கேட்டு என் கவலையையும் சொல்கிறேன்.”',
      ),
      trial: t(
        '各说一件期待和一件担心。双方都愿意时，再约时间聊照顾人手和生活开销。',
        'Share one hope and one concern each. Revisit care and costs only when both of you want to.',
        'Kongsi satu harapan dan satu kebimbangan setiap orang. Bincangkan penjagaan dan kos apabila kedua-duanya bersedia.',
        'ஆளுக்கொரு விருப்பத்தையும் கவலையையும் பகிருங்கள். இருவரும் விரும்பும்போது பராமரிப்பு, செலவு பற்றிப் பேசுங்கள்.',
      ),
      review: t(
        '这次只想让我听，还是想一起找资料？',
        'Do you want me to listen or look into it together?',
        'Awak mahu saya dengar atau cari maklumat bersama?',
        'நான் கேட்டால் போதுமா, சேர்ந்து தகவல் தேடலாமா?',
      ),
    },
    {
      id: 'children',
      topics: ['chores', 'parents'],
      bridge: t(
        '“联系长辈和安排接送都算照顾。你想固定负责一件，还是下周交换？”',
        '“Contacting family and arranging pickup both count as work. Keep one role each or swap next week?”',
        '“Menghubungi keluarga dan mengatur jemputan kedua-duanya tugas. Kekalkan tugas atau tukar minggu depan?”',
        '“பெரியவர்களை அழைப்பதும் குழந்தையை அழைத்து வர ஏற்பாடு செய்வதும் வேலைகள்தான். தொடரலாமா, அடுத்த வாரம் மாற்றலாமா?”',
      ),
      tab: t('一起带孩子', 'Raising children', 'Menjaga anak', 'குழந்தைப் பராமரிப்பு'),
      issue: t(
        '孩子放学没人接，祖辈愿意帮忙，但作息说法不同',
        'Grandparents can help after school but routines differ',
        'Datuk nenek boleh membantu selepas sekolah tetapi rutin berbeza',
        'பள்ளிக்குப் பின் தாத்தா பாட்டி உதவலாம், ஆனால் வழக்கங்கள் வேறு',
      ),
      say: t(
        '“这周我赶不上接孩子。你能负责确认接送和通知学校吗？我来准备晚饭。”',
        '“I can’t make pickup this week. Could you arrange it and tell the school? I’ll handle dinner.”',
        '“Minggu ini saya tak sempat menjemput anak. Boleh urus jemputan dan maklumkan sekolah? Saya sediakan makan malam.”',
        '“இந்த வாரம் குழந்தையை அழைத்து வர முடியாது. ஏற்பாடு செய்து பள்ளிக்குச் சொல்வாயா? இரவு உணவை நான் பார்த்துக்கொள்கிறேன்.”',
      ),
      reply: t(
        '“可以。我先问长辈哪天方便，也听听孩子放学后想怎么休息。”',
        '“Yes. I’ll check which days work for them and ask our child how they want to unwind.”',
        '“Boleh. Saya tanya bila mereka lapang dan bagaimana anak mahu berehat selepas sekolah.”',
        '“சரி. அவர்களுக்கு எந்த நாள் வசதி என்றும் குழந்தை எப்படி ஓய்வெடுக்க விரும்புகிறது என்றும் கேட்கிறேன்.”',
      ),
      trial: t(
        '一起列出接送人、后备人选和联络方式。先跟长辈商量好一条共同的作息安排。',
        'List the pickup person, backup and contacts. Agree on one routine with the grandparents.',
        'Senaraikan penjemput, pengganti dan cara menghubungi mereka. Sepakati satu rutin dengan datuk nenek.',
        'அழைத்து வருபவர், மாற்று நபர், தொடர்பு விவரங்களை எழுதுங்கள். பெரியவர்களுடன் ஒரு வழக்கத்தை ஒப்புக்கொள்ளுங்கள்.',
      ),
      review: t(
        '一周后问孩子和照顾的人，哪天最赶，哪里可以调整？',
        'After a week ask the child and caregivers which day felt rushed and what to change.',
        'Selepas seminggu, tanya anak dan penjaga hari yang paling tergesa-gesa dan apa yang boleh diubah.',
        'ஒரு வாரம் கழித்து எந்த நாள் அவசரமாக இருந்தது, என்ன மாற்றலாம் என்று குழந்தையிடமும் கவனிப்பவரிடமும் கேளுங்கள்.',
      ),
    },
  ] as const;
}

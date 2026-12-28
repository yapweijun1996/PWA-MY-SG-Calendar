import type { Locale } from '../data/repository';
import { tr } from './common';

export function surveyTitle(locale: Locale) {
  return tr(
    locale,
    '两个人的相处问卷',
    'Six questions for two',
    'Enam soalan berdua',
    'இருவருக்கான ஆறு கேள்விகள்',
  );
}

export function surveyLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    intro: t(
      '两人轮流选更接近自己想法的答案。交接时只遮住画面，不加密，也不自动保存。',
      'Take turns choosing the closer answer. The handover hides answers on screen only. No encryption or automatic saving.',
      'Bergilir-gilir pilih jawapan yang paling sesuai. Jawapan hanya disembunyikan pada skrin. Tiada penyulitan atau simpanan automatik.',
      'மாறிமாறி உங்களுக்கு நெருக்கமான பதிலைத் தேருங்கள். திரையில் மட்டுமே பதில்கள் மறையும். மறையாக்கமோ தானியங்கிச் சேமிப்போ இல்லை.',
    ),
    finish: t(
      '答完，遮住答案',
      'Finish and hide answers',
      'Selesai dan sembunyikan jawapan',
      'முடித்து பதில்களை மறை',
    ),
    handoff: t(
      '答案已遮住。请把手机交给另一位。',
      'Answers are hidden. Pass the device to your partner.',
      'Jawapan disembunyikan. Serahkan peranti kepada pasangan.',
      'பதில்கள் மறைக்கப்பட்டன. சாதனத்தைத் துணையிடம் கொடுங்கள்.',
    ),
    start: t('开始填写', 'Start answering', 'Mula menjawab', 'பதிலளிக்கத் தொடங்கு'),
    agree: t(
      '我同意一起看答案',
      'I agree to share my answers',
      'Saya setuju berkongsi jawapan',
      'பதில்களைப் பகிரச் சம்மதிக்கிறேன்',
    ),
    together: t(
      '两人都答完了。请各自勾选同意，再一起揭晓。',
      'Both turns are complete. Each person can now agree to share before opening the results together.',
      'Kedua-duanya selesai. Tandakan persetujuan masing-masing sebelum melihat jawapan bersama.',
      'இருவரும் முடித்துவிட்டீர்கள். ஆளுக்கொரு பெட்டியில் சம்மதம் தெரிவித்து ஒன்றாகப் பாருங்கள்.',
    ),
    reveal: t('一起看答案', 'Reveal together', 'Lihat bersama', 'ஒன்றாகப் பார்'),
    clear: t('清除双方答案', 'Clear both sets of answers', 'Padam semua jawapan', 'இருவரின் பதில்களையும் நீக்கு'),
    redo: t('重新填写', 'Answer again', 'Jawab semula', 'மீண்டும் பதிலளி'),
    same: t('想法相近', 'Same choice', 'Pilihan sama', 'ஒரே விருப்பம்'),
    different: t('想法不同', 'Different choices', 'Pilihan berbeza', 'வெவ்வேறு விருப்பங்கள்'),
    basis: t(
      '以下只根据这次回答整理，不用八字打分。挑一件双方都愿意试的小事，一周后再聊聊感受。',
      'These ideas come from your answers alone. Pick one to try together and check in next week.',
      'Idea ini berdasarkan jawapan anda sahaja. Pilih satu untuk dicuba bersama dan bincang lagi minggu depan.',
      'உங்கள் பதில்களின் அடிப்படையில் வந்த யோசனைகள் இவை. ஒன்றை இருவரும் முயன்று அடுத்த வாரம் பேசுங்கள்.',
    ),
    try: t('可以试试', 'Try this', 'Cuba', 'முயலுங்கள்'),
  };
}

// Each scenario has two preferences and a specific trial for each agreement or difference.
export function surveyScenes(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return [
    {
      id: 'time',
      topic: t('陪伴', 'Time together', 'Masa bersama', 'சேர்ந்து நேரம்'),
      prompt: t(
        '忙了一周，周末空出半天，你想怎么过？',
        'You have half a day free after a busy week. What would you like?',
        'Selepas minggu yang sibuk, bagaimana hendak mengisi setengah hari lapang?',
        'வேலை நிறைந்த வாரத்தின் முடிவில் அரை நாள் ஓய்வு. என்ன விருப்பம்?',
      ),
      choices: [
        t('一起出去走走', 'Go out together', 'Keluar bersama', 'சேர்ந்து வெளியே செல்வது'),
        t('各自放松一下', 'Unwind separately', 'Berehat sendiri', 'தனித்தனியாக ஓய்வெடுப்பது'),
      ],
      actions: [
        t(
          '各提一个想去的地方，这次由一人选，下次换人。',
          'Suggest a place each. Take turns picking the outing.',
          'Cadangkan satu tempat setiap orang. Bergilir memilih.',
          'ஆளுக்கோர் இடம் சொல்லி மாறிமாறித் தேர்ந்தெடுங்கள்.',
        ),
        t(
          '留一小时各做各的，约好几点再碰面。',
          'Keep an hour to yourselves and agree when to meet again.',
          'Luangkan sejam sendiri dan tetapkan waktu bertemu semula.',
          'ஒரு மணி நேரம் தனியாக இருந்து மீண்டும் சந்திக்கும் நேரத்தை முடிவு செய்யுங்கள்.',
        ),
        t(
          '先各自歇半小时，再一起散步十分钟。',
          'Rest separately for half an hour, then take a ten-minute walk together.',
          'Berehat sendiri setengah jam, kemudian berjalan bersama selama sepuluh minit.',
          'அரை மணி தனியாக ஓய்வெடுத்து பத்து நிமிடம் சேர்ந்து நடக்கலாம்.',
        ),
      ],
    },
    {
      id: 'conflict',
      topic: t('争执', 'Disagreements', 'Perselisihan', 'கருத்து வேறுபாடு'),
      prompt: t(
        '说着说着有点上火，你希望接下来怎样？',
        'A conversation gets heated. What would help next?',
        'Apabila perbualan menjadi tegang, apa yang anda mahu?',
        'பேசும்போது கோபம் வந்தால் அடுத்து என்ன வேண்டும்?',
      ),
      choices: [
        t('趁现在说清楚', 'Talk it through now', 'Bincang sekarang', 'உடனே பேசுவது'),
        t('先冷静一会儿', 'Take a break first', 'Bertenang dahulu', 'சிறிது ஓய்வெடுப்பது'),
      ],
      actions: [
        t(
          '各说两分钟，只谈这件事，先让对方说完。',
          'Take two uninterrupted minutes each on this one issue.',
          'Bercakap dua minit seorang tanpa mencelah. Fokus pada satu isu.',
          'ஒரே விஷயத்தில் ஆளுக்கு இரண்டு நிமிடம் இடையூறின்றிப் பேசுங்கள்.',
        ),
        t(
          '暂停前说好今晚几点再谈，由谁来开口。',
          'Before pausing, choose a time tonight and who will restart the talk.',
          'Sebelum berhenti, tetapkan waktu malam ini dan siapa yang akan mula semula.',
          'இன்றிரவு எப்போது யார் மீண்டும் பேச்சைத் தொடங்குவது என முடிவெடுங்கள்.',
        ),
        t(
          '先说“我想把这件事聊完”，约好休息多久再继续。',
          'Say “I want to finish this talk” and agree how long to pause.',
          'Katakan “Saya mahu sambung perbualan ini” dan sepakati tempoh rehat.',
          '“இதைப் பேசி முடிக்க விரும்புகிறேன்” என்று சொல்லி இடைவேளை நேரத்தை முடிவு செய்யுங்கள்.',
        ),
      ],
    },
    {
      id: 'money',
      topic: t('共同花销', 'Shared expenses', 'Belanja bersama', 'கூட்டுச் செலவு'),
      prompt: t(
        '临时想买一件两人共用的东西，你想怎么沟通？',
        'For an unplanned shared purchase, how would you like to talk?',
        'Bagaimana hendak berbincang tentang pembelian bersama yang tidak dirancang?',
        'திட்டமிடாத பொதுப் பொருள் வாங்குவது பற்றி எப்படிப் பேச விருப்பம்?',
      ),
      choices: [
        t('当面商量', 'Talk in person', 'Bincang bersemuka', 'நேரில் பேசுவது'),
        t('先发信息', 'Message first', 'Hantar mesej dahulu', 'முதலில் செய்தி அனுப்புவது'),
      ],
      actions: [
        t(
          '晚饭时各说一个用途，再听听对方的顾虑。',
          'At dinner, each name a use and listen to one concern.',
          'Semasa makan malam, sebut satu kegunaan dan dengar satu kebimbangan.',
          'இரவு உணவில் ஒரு பயனைச் சொல்லி ஒரு தயக்கத்தைக் கேளுங்கள்.',
        ),
        t(
          '试写一条信息，把用途、价格和要问的问题说清楚。',
          'Draft a message with the purpose, price and one question.',
          'Cuba tulis mesej dengan tujuan, harga dan satu soalan.',
          'பயன், விலை, ஒரு கேள்வியுடன் ஒரு செய்தியை எழுதிப் பாருங்கள்.',
        ),
        t(
          '先发图片和价格，晚些时候当面聊要不要买。',
          'Send a photo and price, then discuss the decision in person.',
          'Hantar gambar dan harga dahulu, kemudian bincang keputusan bersemuka.',
          'படத்தையும் விலையையும் அனுப்பி பிறகு நேரில் பேசுங்கள்.',
        ),
      ],
    },
    {
      id: 'chores',
      topic: t('家务', 'Chores', 'Kerja rumah', 'வீட்டு வேலை'),
      prompt: t(
        '晚饭后的收拾工作，你希望怎么分？',
        'How would you split the clean-up after dinner?',
        'Bagaimana hendak membahagi kerja selepas makan malam?',
        'இரவு உணவுக்குப் பிறகான வேலைகளை எப்படிப் பிரிப்பது?',
      ),
      choices: [
        t('固定分工', 'Keep regular roles', 'Tugas tetap', 'நிலையான பொறுப்புகள்'),
        t('轮流负责', 'Take turns', 'Bergilir', 'மாறிமாறிச் செய்வது'),
      ],
      actions: [
        t(
          '各选一项愿意负责的事，试三天再看是否公平。',
          'Choose a task each. After three days, check if it feels fair.',
          'Pilih satu tugas seorang. Selepas tiga hari, semak sama ada adil.',
          'ஆளுக்கு ஒரு வேலையைத் தேர்ந்து மூன்று நாளில் சமமாக உள்ளதா எனப் பாருங்கள்.',
        ),
        t(
          '约好今晚谁收拾，明晚换人，忙时提前说一声。',
          'Pick who starts tonight. Switch tomorrow and flag busy days ahead.',
          'Tentukan giliran malam ini. Tukar esok dan beritahu awal jika sibuk.',
          'இன்றிரவு யார் என முடிவு செய்து நாளை முறை மாறுங்கள். வேலை இருந்தால் முன்பே சொல்லுங்கள்.',
        ),
        t(
          '各固定一项小事，最费时的那项轮流做。',
          'Keep one small task each and alternate the longest one.',
          'Tetapkan satu tugas kecil seorang dan gilirkan tugas paling lama.',
          'சிறு வேலையை ஆளுக்கொன்று வைத்துக்கொண்டு நீண்ட வேலையை மாறிமாறிச் செய்யுங்கள்.',
        ),
      ],
    },
    {
      id: 'parents',
      topic: t('父母界限', 'Family boundaries', 'Batas keluarga', 'குடும்ப எல்லைகள்'),
      prompt: t(
        '父母临时想来家里，你更希望谁来回复？',
        'A parent asks to visit at short notice. Who should reply?',
        'Ibu bapa hendak datang secara tiba-tiba. Siapa patut membalas?',
        'பெற்றோர் திடீரென வர விரும்பினால் யார் பதில் சொல்வது?',
      ),
      choices: [
        t(
          '各自回复自己的父母',
          'Each replies to their own parents',
          'Masing-masing jawab ibu bapa sendiri',
          'அவரவர் பெற்றோருக்குப் பதில் சொல்வது',
        ),
        t('两个人一起回复', 'Reply together', 'Balas bersama', 'சேர்ந்து பதிலளிப்பது'),
      ],
      actions: [
        t(
          '先确认两人是否方便，再各自回复家人。',
          'Check both schedules before replying to your own family.',
          'Semak jadual kedua-duanya sebelum membalas keluarga sendiri.',
          'இருவருக்கும் வசதியா எனப் பார்த்து அவரவர் வீட்டுக்குப் பதில் சொல்லுங்கள்.',
        ),
        t(
          '一起写一句既欢迎又说清方便时间的回复。',
          'Write a welcome together and say what time works.',
          'Tulis ucapan alu-aluan bersama dan nyatakan waktu yang sesuai.',
          'வரவேற்பையும் வசதியான நேரத்தையும் சேர்ந்து எழுதுங்கள்.',
        ),
        t(
          '两人先商量好时间，再由收到邀请的人回复。',
          'Agree on a time together. Whoever received the request replies.',
          'Sepakati waktu bersama. Penerima mesej membalas.',
          'சேர்ந்து நேரம் முடிவு செய்யுங்கள். செய்தி பெற்றவர் பதில் சொல்லலாம்.',
        ),
      ],
    },
    {
      id: 'future',
      topic: t('未来安排', 'Future plans', 'Rancangan masa depan', 'எதிர்காலத் திட்டம்'),
      prompt: t(
        '聊到明年的生活，你想先谈什么？',
        'When discussing next year, where would you start?',
        'Apabila berbincang tentang tahun depan, mahu mula dari mana?',
        'அடுத்த ஆண்டு பற்றி முதலில் எதைப் பேச விருப்பம்?',
      ),
      choices: [
        t('想过怎样的日子', 'The life we want', 'Kehidupan yang diingini', 'விரும்பும் வாழ்க்கை'),
        t('眼前能做的一步', 'A first practical step', 'Langkah pertama', 'முதல் நடைமுறைப் படி'),
      ],
      actions: [
        t(
          '各描述明年理想的一天，找出都想保留的片段。',
          'Describe an ideal day next year. Find one part you both want.',
          'Gambarkan hari idaman tahun depan. Cari satu perkara yang sama-sama diingini.',
          'அடுத்த ஆண்டின் சிறந்த நாளை விவரித்து இருவரும் விரும்பும் ஒன்றைக் கண்டறியுங்கள்.',
        ),
        t(
          '各提一件这周能做的小事，挑一件约个时间。',
          'Suggest one small task each. Pick one and schedule it this week.',
          'Cadangkan satu tugas kecil seorang. Pilih satu dan tetapkan masa minggu ini.',
          'சிறிய செயலை ஆளுக்கொன்று சொல்லி ஒன்றை இந்த வாரத்திற்குத் திட்டமிடுங்கள்.',
        ),
        t(
          '先说一个共同愿望，再约定这周能试的第一步。',
          'Name a shared wish, then agree on a first step for this week.',
          'Namakan satu impian bersama dan sepakati langkah pertama minggu ini.',
          'பொதுவான விருப்பத்தைச் சொல்லி இந்த வாரத்தின் முதல் படியைத் தீர்மானியுங்கள்.',
        ),
      ],
    },
  ] as const;
}

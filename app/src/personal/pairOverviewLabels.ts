import type { Locale } from '../data/repository';
import { tr } from './common';

export function overviewLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('双人对照小结', 'Comparison overview', 'Ringkasan perbandingan', 'ஒப்பீட்டுச் சுருக்கம்'),
    lead: {
      both: t(
        '两人选了相同的做法和支持方式。可以各自说明，这些词具体指什么。',
        'Both choices match. Ask what each person means by those choices.',
        'Kedua-dua pilihan sepadan. Tanya maksud setiap pilihan bagi setiap orang.',
        'இரு தேர்வுகளும் ஒத்துள்ளன. அவற்றின் பொருளை ஒவ்வொருவரிடமும் கேளுங்கள்.',
      ),
      sameAction: t(
        '两人选的做法一样，想得到的支持不同。先听听各自需要什么。',
        'The chosen responses match, but the support requested differs. Ask what each person needs.',
        'Tindakan yang dipilih sama tetapi sokongan yang diminta berbeza. Tanya keperluan masing-masing.',
        'தேர்ந்த செயல் ஒன்றுதான். விரும்பும் ஆதரவு வேறுபடுகிறது. ஒவ்வொருவருக்கும் என்ன தேவை எனக் கேளுங்கள்.',
      ),
      sameNeed: t(
        '两人想得到的支持相同，选的做法不同。可以分开聊怎么做、希望得到什么。',
        'The support requested matches, but the chosen responses differ. Separate what each person would do from what they want.',
        'Sokongan yang diminta sama tetapi tindakan berbeza. Bezakan tindakan daripada kehendak masing-masing.',
        'விரும்பும் ஆதரவு ஒன்று, தேர்ந்த செயல்கள் வேறு. செய்வதையும் விரும்புவதையும் தனியாகப் பேசுங்கள்.',
      ),
      different: t(
        '两项选择都有差异。可以先了解各自希望得到什么支持，再看愿意怎么回应。',
        'Both answers differ. Ask what support each person wants before considering how to respond.',
        'Kedua-dua jawapan berbeza. Tanya sokongan yang diingini sebelum memikirkan respons.',
        'இரு பதில்களும் மாறுபடுகின்றன. எப்படி பதிலளிப்பது எனப் பேசும்முன் விரும்பும் ஆதரவைக் கேளுங்கள்.',
      ),
      needs: t(
        '两人都选了希望得到的支持。可以再问问，在什么情况下这种支持才有帮助？',
        'Both people chose a form of support. When would that support be helpful?',
        'Kedua-duanya memilih bentuk sokongan. Bilakah sokongan itu berguna?',
        'இருவரும் விரும்பும் ஆதரவைத் தேர்ந்துள்ளனர். அந்த ஆதரவு எப்போது உதவும்?',
      ),
      rain: t(
        '两人都选了回应方式。自己愿意做的，跟希望别人为自己做的，有什么不同？',
        'Both people chose how to respond. How does what you would do compare with what you would like to receive?',
        'Kedua-duanya memilih cara memberi respons. Apakah beza antara tindakan anda dan respons yang diharapkan?',
        'இருவரும் பதிலளிக்கும் விதத்தைத் தேர்ந்துள்ளனர். நீங்கள் செய்வதற்கும் எதிர்பார்ப்பதற்கும் என்ன வேறுபாடு?',
      ),
      partial: t(
        '这里只比较本人已选的内容。未回答的部分，先不要替对方推断。',
        'Consider only the answers given. Leave unanswered preferences open.',
        'Lihat jawapan yang diberikan sahaja. Jangan andaikan pilihan yang belum dinyatakan.',
        'தந்த பதில்களை மட்டும் பாருங்கள். சொல்லாத விருப்பங்களை ஊகிக்க வேண்டாம்.',
      ),
    },
    rain: t('回应方式', 'Response', 'Cara bertindak', 'பதில் அளிக்கும் விதம்'),
    ask: t('想要的支持', 'Support wanted', 'Sokongan diminta', 'விரும்பும் ஆதரவு'),
    example: t('可以这样问', 'A question to ask', 'Soalan untuk ditanya', 'கேட்கலாம்'),
    sampleLine: t(
      '想了解对方的偏好时',
      'To understand a preference',
      'Untuk memahami pilihan',
      'விருப்பத்தை அறிய',
    ),
    before: {
      ideas: t('想提供建议时', 'Before offering ideas', 'Sebelum memberi cadangan', 'யோசனை கூறும் முன்'),
      express: t('想表达感受时', 'When sharing a feeling', 'Semasa meluahkan perasaan', 'உணர்வைப் பகிரும்போது'),
      care: t('想表示关心时', 'When offering support', 'Semasa menawarkan sokongan', 'ஆதரவளிக்கும்போது'),
      time: t(
        '想了解时间偏好时',
        'When asking about timing',
        'Ketika bertanya tentang masa',
        'நேர விருப்பத்தைக் கேட்கும்போது',
      ),
      listen: t(
        '想先听对方说时',
        'When inviting someone to speak',
        'Semasa menjemput seseorang bersuara',
        'மற்றவர் பேச வாய்ப்பளிக்கும்போது',
      ),
    },
    reply: {
      listen: t(
        '你希望我先听你说完吗？',
        'Would you like me to listen first?',
        'Anda mahu saya dengar dahulu?',
        'முதலில் நான் கேட்க விரும்புகிறீர்களா?',
      ),
      time: t(
        '什么时候聊，你觉得最自在？',
        'When would you feel comfortable talking?',
        'Bilakah anda selesa untuk berbual?',
        'எப்போது பேசுவது உங்களுக்கு வசதி?',
      ),
      clarity: t(
        '哪些地方你希望我说得更清楚？',
        'What would you like me to clarify?',
        'Apa yang anda mahu saya jelaskan?',
        'நான் எதைத் தெளிவுபடுத்த விரும்புகிறீர்கள்?',
      ),
      space: t(
        '你想先自己想一想，准备好再说吗？',
        'Would you prefer some time to think before talking?',
        'Anda mahu masa untuk berfikir sebelum bercakap?',
        'பேசுவதற்கு முன் சிந்திக்க நேரம் வேண்டுமா?',
      ),
      help: t(
        '有什么具体的事是你希望我帮忙的吗？',
        'Is there anything specific you would like help with?',
        'Ada perkara tertentu yang anda mahu saya bantu?',
        'எதில் குறிப்பாக உதவி விரும்புகிறீர்கள்?',
      ),
    },
    open: t(
      '什么样的回应会让你觉得舒服？',
      'What kind of response would feel right to you?',
      'Respons bagaimana yang membuat anda selesa?',
      'எப்படிப் பதிலளித்தால் உங்களுக்கு வசதி?',
    ),
    day: t('两人的日柱与其他柱位', 'The day pillars in context', 'Konteks tiang hari', 'நாள் தூண்களின் சூழல்'),
    limit: t(
      '下方只列本人填写的选择。命盘不能替人回答，也不能据此判断两人是否合适。',
      'Only explicit responses appear below. Charts cannot supply missing answers or decide compatibility.',
      'Hanya jawapan yang diberikan dipaparkan di bawah. Carta tidak boleh mengisi jawapan kosong atau menentukan keserasian.',
      'அளித்த பதில்கள் மட்டுமே கீழே உள்ளன. கட்டம் விடுபட்ட பதில்களையோ பொருத்தத்தையோ தீர்மானிக்காது.',
    ),
    week: t(
      '按回答继续了解',
      'Follow up on the answers',
      'Susulan berdasarkan jawapan',
      'பதில்களின் அடிப்படையில் தொடரலாம்',
    ),
    practise: t(
      '可以试着这样表达。',
      'One way to put it.',
      'Satu cara untuk menyatakannya.',
      'இப்படிச் சொல்லலாம்.',
    ),
    later: t(
      '本人若有不同说法，以本人现在的回答为准。',
      'If someone clarifies their preference, use their current answer.',
      'Jika pilihan berubah, gunakan jawapan terkini orang itu.',
      'விருப்பம் மாறினால் அவரவர் இன்றைய பதிலையே எடுத்துக்கொள்ளுங்கள்.',
    ),
  };
}

import type { Locale } from '../data/repository';
import { tr } from './common';

export function pairMonthsLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('双人互动月历', 'Calendar for two', 'Kalendar berdua', 'இருவருக்கான நாட்காட்டி'),
    shortcuts: t(
      '从本月起快速看 12 个月。',
      'Jump to any of 12 months starting this month.',
      'Pilih antara 12 bulan mulai bulan ini.',
      'இந்த மாதம் முதல் 12 மாதங்களில் ஒன்றைத் தேர்ந்தெடுங்கள்.',
    ),
    guide: t(
      '点选公历日期，看看两人可以聊什么。浏览不会改动婚期。',
      'Pick a Gregorian day for conversation ideas. Browsing leaves your wedding date unchanged.',
      'Tekan tarikh Masihi untuk idea perbualan. Tarikh perkahwinan tidak berubah semasa melayari.',
      'உரையாடல் யோசனைகளுக்கு ஒரு கிரிகோரியன் தேதியைத் தட்டுங்கள். பார்ப்பதால் திருமணத் தேதி மாறாது.',
    ),
    key: t(
      '左边是男方，右边是女方。● 当天与本命日柱有合、冲、刑或害，○ 未见这些关系，? 日柱未定。只供聊天，不评吉凶。',
      'Man on the left, woman on the right. ● A traditional day-pillar link, ○ none listed, ? unknown. Conversation starters only, no ratings.',
      'Lelaki di kiri, wanita di kanan. ● Ada kaitan tiang hari, ○ tiada kaitan tersenarai, ? belum pasti. Untuk perbualan tanpa penarafan.',
      'இடது ஆண், வலது பெண். ● நாள் தூண் தொடர்பு உள்ளது, ○ பட்டியலிட்ட தொடர்பில்லை, ? தெரியவில்லை. உரையாடலுக்கு மட்டும். மதிப்பீடு இல்லை.',
    ),
    apply: t(
      '用这天对照婚期',
      'Use for wedding comparison',
      'Guna untuk semakan perkahwinan',
      'திருமணத் தேதியை ஒப்பிட இந்த நாளைப் பயன்படுத்து',
    ),
    active: t(
      '已用于婚期对照',
      'In use for wedding comparison',
      'Digunakan untuk semakan perkahwinan',
      'திருமணத் தேதிக்கு தேர்ந்த நாள்',
    ),
    // Each pair of suggestions gives both participants a separate part to try.
    ideas: {
      stem: [
        t(
          '说一件想一起完成的小事，比如整理照片。',
          'Suggest a small project together, like sorting photos.',
          'Cadangkan projek kecil bersama, seperti menyusun foto.',
          'படங்களை அடுக்குவது போன்ற ஒரு சிறிய கூட்டு வேலையைச் சொல்லலாம்.',
        ),
        t(
          '选一件两人都想做的事，问问哪天有空。',
          'Pick a shared interest and ask when you could try it.',
          'Pilih minat bersama dan tanya bila boleh mencubanya.',
          'பொதுவான விருப்பம் ஒன்றை எப்போது முயலலாம் எனக் கேட்கலாம்.',
        ),
      ],
      combine: [
        t(
          '提一个两人都喜欢的晚饭选择。',
          'Suggest a dinner you both enjoy.',
          'Cadangkan makan malam yang disukai bersama.',
          'இருவருக்கும் பிடித்த இரவு உணவைப் பரிந்துரைக்கலாம்.',
        ),
        t(
          '问问对方想在家吃，还是一起出门。',
          'Ask whether to eat at home or go out together.',
          'Tanya sama ada mahu makan di rumah atau di luar.',
          'வீட்டிலா வெளியிலா சாப்பிடலாம் எனக் கேட்கலாம்.',
        ),
      ],
      clash: [
        t(
          '如果安排撞期，先说清哪个时间不能动。',
          'If plans overlap, say which time is fixed.',
          'Jika jadual bertembung, jelaskan masa yang tetap.',
          'திட்டங்கள் மோதினால் மாற்ற முடியாத நேரத்தைச் சொல்லலாம்.',
        ),
        t(
          '如果时间合不上，提两个可替换的时段。',
          'If timing is difficult, suggest two alternatives.',
          'Jika masa tidak sesuai, cadangkan dua waktu lain.',
          'நேரம் பொருந்தாவிட்டால் வேறு இரண்டு நேரங்களைச் சொல்லலாம்.',
        ),
      ],
      punish: [
        t(
          '把容易忘的约定写进两人都能看的日历。',
          'Put an easy-to-forget plan on a shared calendar.',
          'Catat janji yang mudah terlupa dalam kalendar bersama.',
          'மறக்கக்கூடிய திட்டத்தைப் பொது நாட்காட்டியில் குறிக்கலாம்.',
        ),
        t(
          '挑一项反复要做的家务，商量怎样轮流。',
          'Choose a regular chore and agree how to take turns.',
          'Pilih satu tugas rutin dan bincang cara bergilir.',
          'ஒரு வீட்டு வேலையை மாறி மாறிச் செய்வது பற்றிப் பேசலாம்.',
        ),
      ],
      harm: [
        t(
          '拿不准对方想法时，先复述一遍再确认。',
          'When unsure, repeat what you heard and check.',
          'Jika ragu, ulang apa yang didengar dan semak.',
          'சந்தேகம் இருந்தால் கேட்டதைத் திரும்பிச் சொல்லி உறுதிசெய்யலாம்.',
        ),
        t(
          '想让对方帮忙时，直接说出最需要的那一步。',
          'When asking for help, name the exact step you need.',
          'Minta bantuan dengan menyatakan langkah yang diperlukan.',
          'உதவி கேட்கும்போது எந்தப் படியில் உதவி தேவை எனச் சொல்லலாம்.',
        ),
      ],
      none: [
        t(
          '聊聊这一天，最想留哪段时间给彼此？',
          'Which part of this day would you keep for each other?',
          'Bila mahu luangkan masa berdua hari itu?',
          'இந்த நாளில் எந்த நேரத்தை இருவருக்காக ஒதுக்கலாம்?',
        ),
        t(
          '如果能空出半小时，想和对方一起做什么？',
          'What would you do together with half an hour free?',
          'Jika ada setengah jam, apa mahu dibuat bersama?',
          'அரை மணி நேரம் கிடைத்தால் சேர்ந்து என்ன செய்யலாம்?',
        ),
      ],
    },
  };
}

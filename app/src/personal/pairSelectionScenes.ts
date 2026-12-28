import type { Locale } from '../data/repository';
import { tr } from './common';

// The axes select a topic, never a situation or a preference. Each question
// is symmetric so swapping the two charts does not assign a role to anyone.
export function selectionQuestion(row: number, col: number, locale: Locale, contrast: boolean) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  switch ([row, col].sort().join('')) {
    case '00':
      return {
        takeaway: contrast
          ? t(
              '可以先分清从小习惯的和现在认同的。',
              'Distinguish what you grew up with from what you value now.',
              'Bezakan kebiasaan sejak kecil daripada pilihan hari ini.',
              'வளர்ந்தபோது பழகியதையும் இன்று விரும்புவதையும் பிரித்துப் பாருங்கள்.',
            )
          : t(
              '可以先聊聊从小到大愿意保留的习惯。',
              'Start with habits you would like to keep.',
              'Mulakan dengan kebiasaan yang ingin dikekalkan.',
              'தொடர விரும்பும் பழக்கங்களைப் பற்றிப் பேசலாம்.',
            ),
        example: t(
          '从小熟悉的做法里，哪些你现在还愿意保留？',
          'Which habits from your upbringing would you still choose today?',
          'Antara kebiasaan sejak kecil, yang mana masih anda pilih sekarang?',
          'சிறுவயதில் பழகியவற்றில் இன்றும் எவற்றைத் தொடர விரும்புகிறீர்கள்?',
        ),
        check: t(
          '还不知道两人现在怎么选。若都想保留同一种做法，才算有共同偏好。只说从小如此，还不能算。',
          'Present preferences are unknown. Both choosing the same habit suggests common ground. A shared upbringing alone does not.',
          'Pilihan kini belum diketahui. Jika kedua-duanya masih memilih amalan sama, ada persamaan. Kebiasaan lama sahaja tidak memadai.',
          'இன்றைய விருப்பம் தெரியாது. இருவரும் ஒரே பழக்கத்தைத் தொடர விரும்பினால் ஒற்றுமை உண்டு. பழைய வழக்கம் மட்டும் போதாது.',
        ),
      };
    case '01':
      return {
        takeaway: contrast
          ? t(
              '可以看看过去的习惯还适不适应现在的节奏。',
              'See which old routines still fit your day.',
              'Semak kebiasaan lama yang masih sesuai dengan rutin hari ini.',
              'பழைய பழக்கங்களில் எவை இன்றைய நடைமுறைக்குப் பொருந்துகின்றன எனப் பாருங்கள்.',
            )
          : t(
              '从现在还用得上的老习惯谈起。',
              'Start with familiar routines that still work.',
              'Mulakan dengan rutin lama yang masih berguna.',
              'இன்றும் பயனுள்ள பழைய பழக்கங்களிலிருந்து தொடங்கலாம்.',
            ),
        example: t(
          '平时安排时间，你还沿用以前的习惯吗？',
          'When organising your day, do you still follow old habits?',
          'Adakah anda masih mengikut kebiasaan lama semasa mengatur masa?',
          'நேரத்தைத் திட்டமிடும்போது இன்னும் பழைய பழக்கங்களைப் பின்பற்றுகிறீர்களா?',
        ),
        check: t(
          '先听本人说现在怎么安排。若仍按老习惯做事，过去的经验才有参考价值。已经改了，就按现在的说法理解。',
          'Ask about current routines. Earlier habits matter if still followed. If things have changed, use the current answer.',
          'Tanya rutin semasa. Kebiasaan lama hanya relevan jika masih diamalkan. Jika sudah berubah, ikut jawapan terkini.',
          'இன்றைய நடைமுறையைக் கேளுங்கள். பழைய பழக்கம் தொடர்ந்தால் அது பொருத்தமானது. மாறியிருந்தால் இன்றைய பதிலை ஏற்றுக்கொள்ளுங்கள்.',
        ),
      };
    case '02':
      return {
        takeaway: contrast
          ? t(
              '习惯怎样表达，和喜欢怎样被回应可以分开谈。',
              'Separate how you communicate from how you like others to respond.',
              'Bezakan cara anda bercakap daripada cara anda mahu orang lain membalas.',
              'நீங்கள் பேசும் விதத்தையும் விரும்பும் பதிலையும் தனியாகப் பாருங்கள்.',
            )
          : t(
              '可以从让人自在的表达方式谈起。',
              'Start with what feels comfortable to say.',
              'Mulakan dengan cara berkomunikasi yang selesa.',
              'இயல்பாகப் பேச முடியும் விதத்தைப் பற்றித் தொடங்கலாம்.',
            ),
        example: t(
          '别人跟你说话时，哪种方式让你觉得自在？',
          'What way of speaking puts you at ease?',
          'Cara bercakap yang bagaimana membuat anda selesa?',
          'மற்றவர்கள் எப்படிப் பேசினால் உங்களுக்கு இயல்பாக இருக்கும்?',
        ),
        check: t(
          '偏好要听本人说。两人都喜欢直说，才支持这一点相近。一个人平时说话直接，不能证明也喜欢别人直说。',
          'Ask each person. If both prefer direct language, that is a shared preference. Speaking directly does not prove someone wants a direct reply.',
          'Tanya setiap orang. Jika kedua-duanya suka bahasa terus terang, ada persamaan. Bercakap terus terang sahaja tidak membuktikan pilihan itu.',
          'இருவரிடமும் கேளுங்கள். இருவரும் நேரடிப் பேச்சை விரும்பினால் அது ஒற்றுமை. நேராகப் பேசுவதால் மட்டுமே அதே பதிலை விரும்புவதாகத் தெரியாது.',
        ),
      };
    case '03':
      return {
        takeaway: contrast
          ? t(
              '过去熟悉的生活方式，未必是今后的选择。',
              'A familiar way of life need not be a future preference.',
              'Cara hidup yang biasa tidak semestinya pilihan masa depan.',
              'பழகிய வாழ்க்கை முறை எதிர்காலத் தேர்வாக இருக்க வேண்டியதில்லை.',
            )
          : t(
              '聊聊今后还想延续哪些生活习惯。',
              'Discuss the habits you hope to carry forward.',
              'Bincangkan amalan yang ingin diteruskan kelak.',
              'இனி தொடர விரும்பும் பழக்கங்களைப் பேசுங்கள்.',
            ),
        example: t(
          '以后想保留哪些熟悉的做法，哪些想换个方式？',
          'What would you like to keep doing, and what would you like to change?',
          'Apa yang ingin anda teruskan dan apa yang ingin anda ubah?',
          'எவற்றைத் தொடரவும் எவற்றை மாற்றவும் விரும்புகிறீர்கள்?',
        ),
        check: t(
          '未来的打算还不知道。若都想延续同一习惯，方向才相近。若一人想改变，就别凭相似的经历推断。',
          'Future preferences are unknown. Both wanting to keep a habit suggests similar aims. If one wants change, similar pasts do not settle it.',
          'Hasrat masa depan belum diketahui. Mahu meneruskan amalan sama menunjukkan arah serupa. Jika seorang mahu berubah, pengalaman lalu tidak cukup.',
          'எதிர்கால விருப்பம் தெரியாது. இருவரும் ஒரே பழக்கத்தைத் தொடர விரும்பினால் நோக்கம் ஒத்துள்ளது. ஒருவர் மாற்ற விரும்பினால் பழைய அனுபவம் மட்டும் போதாது.',
        ),
      };
    case '11':
      return {
        takeaway: contrast
          ? t(
              '可以先了解各自需要提前多久做安排。',
              'Find out how much notice each person needs.',
              'Tanya berapa awal setiap orang perlu diberitahu.',
              'எவ்வளவு முன்பே தெரிய வேண்டும் என இருவரிடமும் கேளுங்கள்.',
            )
          : t(
              '可以先问对方希望提前多久知道安排。',
              'Ask how far ahead each person likes to plan.',
              'Cari tempoh makluman yang selesa untuk kedua-duanya.',
              'இருவருக்கும் வசதியான முன்னறிவிப்பு நேரத்தை அறியுங்கள்.',
            ),
        example: t(
          '平时安排事情，提前多久知道会让你比较从容？',
          'How much notice helps you plan without feeling rushed?',
          'Berapa awal anda mahu diberitahu supaya dapat merancang dengan tenang?',
          'நிதானமாகத் திட்டமிட எவ்வளவு முன்பே தெரிந்திருக்க வேண்டும்?',
        ),
        check: t(
          '要比较的是各自能接受的时间范围。范围有重叠，就有商量余地。完全错开才值得再问原因。',
          'Ask for a range from each person. Overlap suggests room to agree. If the ranges do not overlap, ask why.',
          'Tanya julat masa setiap orang. Jika bertindih, ada ruang untuk bersetuju. Jika tidak, tanyakan sebabnya.',
          'ஒவ்வொருவருக்கும் ஏற்ற கால வரம்பைக் கேளுங்கள். இரண்டுக்கும் பொதுவான நேரம் இருந்தால் வாய்ப்பு உண்டு. இல்லையெனில் காரணம் கேளுங்கள்.',
        ),
      };
    case '12':
      return {
        takeaway: contrast
          ? t(
              '方便回复的时间，和期待收到回复的时间可以分开问。',
              'Ask when each person can reply and when they expect a reply.',
              'Tanya bila seseorang boleh membalas dan bila mereka mengharapkan balasan.',
              'எப்போது பதில் அளிக்க முடியும், எப்போது எதிர்பார்க்கிறீர்கள் எனக் கேளுங்கள்.',
            )
          : t(
              '可以聊聊怎样联系最不打扰彼此。',
              'Discuss when it is convenient to get in touch.',
              'Bincangkan waktu yang sesuai untuk berhubung.',
              'தொடர்பு கொள்ள வசதியான நேரத்தைப் பற்றிப் பேசலாம்.',
            ),
        example: t(
          '你通常什么时候方便回消息，希望别人多久回复？',
          'When can you usually reply, and how soon would you like a response?',
          'Bila anda biasanya boleh membalas dan berapa cepat anda mengharapkan balasan?',
          'பொதுவாக எப்போது பதில் தர முடியும், எவ்வளவு விரைவில் பதிலை எதிர்பார்க்கிறீர்கள்?',
        ),
        check: t(
          '先问清双方的空闲时间。若一方期待的时间恰好是另一方不方便的时候，才有时间差。单凭回复快慢，看不出重不重视。',
          'Check availability first. A timing gap exists if an expected reply falls outside it. Reply speed alone cannot show how much someone cares.',
          'Semak waktu lapang dahulu. Jangkaan berbeza jika balasan diharap ketika orang lain tidak lapang. Kelajuan membalas sahaja tidak menunjukkan tahap perhatian.',
          'முதலில் வசதியான நேரத்தைக் கேளுங்கள். எதிர்பார்க்கும் நேரத்தில் பதிலளிக்க முடியாவிட்டால் நேர வேறுபாடு உண்டு. பதிலின் வேகம் மட்டும் அக்கறையைக் காட்டாது.',
        ),
      };
    case '13':
      return {
        takeaway: contrast
          ? t(
              '眼下能安排的时间，未必能长期保持。',
              'Time available now may change over the longer term.',
              'Masa yang ada sekarang mungkin berubah dalam jangka panjang.',
              'இப்போது கிடைக்கும் நேரம் நீண்ட காலத்தில் மாறலாம்.',
            )
          : t(
              '可以先问哪种日常节奏能保持得久。',
              'Ask what pace could work over time.',
              'Tanya rutin yang boleh dikekalkan untuk jangka panjang.',
              'எந்த நடைமுறையைத் தொடர்ந்து கடைப்பிடிக்க முடியும் எனக் கேளுங்கள்.',
            ),
        example: t(
          '你目前的时间安排中，哪些能长期保持，哪些只是暂时的？',
          'Which parts of your current schedule can last, and which are temporary?',
          'Bahagian jadual anda yang mana boleh dikekalkan dan yang mana sementara?',
          'இன்றைய அட்டவணையில் எதைத் தொடர முடியும், எது தற்காலிகம்?',
        ),
        check: t(
          '长期能否做到要由本人确认。若双方都能持续，才有稳定的基础。只在最近方便，还不能说明以后也行。',
          'Ask what each person can sustain. If both can keep it up, there is a basis for consistency. Short-term availability alone is inconclusive.',
          'Tanya apa yang boleh dikekalkan. Jika kedua-duanya mampu meneruskan, ada asas untuk rutin tetap. Masa lapang sementara sahaja tidak mencukupi.',
          'தொடர முடிவதைக் கேட்டறியுங்கள். இருவராலும் தொடர முடிந்தால் நிலைத்தன்மைக்கு ஆதாரம் உண்டு. இப்போதைய வசதி மட்டும் போதாது.',
        ),
      };
    case '22':
      return {
        takeaway: contrast
          ? t(
              '可以先了解彼此希望用什么节奏来往。',
              'Ask what pace of contact feels right to each person.',
              'Tanya kekerapan berhubung yang selesa bagi setiap orang.',
              'ஒவ்வொருவருக்கும் எவ்வளவு அடிக்கடி தொடர்பு கொள்வது வசதி எனக் கேட்டறியுங்கள்.',
            )
          : t(
              '先问问哪种联系频率让双方都自在。',
              'Ask how often both people would feel comfortable talking.',
              'Tanya berapa kerap kedua-duanya selesa berhubung.',
              'இருவரும் எவ்வளவு அடிக்கடி பேச விரும்புகிறீர்கள் எனக் கேளுங்கள்.',
            ),
        example: t(
          '多久联系一次，彼此都觉得自在？',
          'How often would each of you feel comfortable getting in touch?',
          'Berapa kerap anda berdua selesa berhubung?',
          'எவ்வளவு அடிக்கடி தொடர்பு கொள்வது இருவருக்கும் வசதியாக இருக்கும்?',
        ),
        check: t(
          '还不知道双方各自的意愿。若都愿意来往，但希望联系的频率不同，才有节奏差异。若频率相近，就不必把差异套在两人身上。',
          'Neither preference is known. If both want contact but prefer different frequencies, there is a difference in pace. Similar answers give no reason to assume one.',
          'Pilihan masing-masing belum diketahui. Jika kedua-duanya mahu berhubung tetapi kekerapannya berbeza, barulah ada perbezaan rentak. Jawapan serupa tidak menyokong andaian itu.',
          'இருவரின் விருப்பமும் தெரியாது. இருவரும் பேச விரும்பியும் எவ்வளவு அடிக்கடி என்பதில் மாறுபட்டால் மட்டுமே வேகத்தில் வேறுபாடு உண்டு. ஒரே பதில் வந்தால் வேறுபாட்டை ஊகிக்க வேண்டாம்.',
        ),
      };
    case '23':
      return {
        takeaway: contrast
          ? t(
              '现在愿意谈到哪一步，可以和未来打算分开问。',
              'Separate what feels comfortable to discuss now from future plans.',
              'Bezakan perkara yang selesa dibincangkan sekarang daripada rancangan masa depan.',
              'இப்போது பேச விரும்புவதையும் எதிர்காலத் திட்டங்களையும் தனியாகக் கேளுங்கள்.',
            )
          : t(
              '先问对方愿意在什么时候聊未来。',
              'Ask when it would feel comfortable to talk about the future.',
              'Tanya bila selesa untuk membincangkan masa depan.',
              'எதிர்காலத்தைப் பற்றி எப்போது பேச விருப்பம் எனக் கேளுங்கள்.',
            ),
        example: t(
          '聊到以后的打算，你愿意早些谈，还是熟悉一点再谈？',
          'Would you prefer to discuss future plans early or wait until you know someone better?',
          'Anda selesa berbincang tentang rancangan masa depan sejak awal atau selepas lebih mengenali seseorang?',
          'எதிர்காலத் திட்டங்களை ஆரம்பத்திலேயே பேச விரும்புகிறீர்களா, இன்னும் பழகிய பிறகா?',
        ),
        check: t(
          '还不知道各自愿意谈的时机。若都想以后再谈，节奏就接近。若一早一晚，只说明时机不同，看不出未来目标是否一致。',
          'Timing preferences are unknown. Both wanting to wait suggests a similar pace. Different timing says nothing about whether future aims match.',
          'Masa pilihan belum diketahui. Jika kedua-duanya mahu menunggu, rentaknya serupa. Perbezaan masa tidak menunjukkan sama ada matlamat masa depan sepadan.',
          'விருப்பமான நேரம் தெரியாது. இருவரும் காத்திருக்க விரும்பினால் வேகம் ஒத்துள்ளது. நேரம் மாறினாலும் எதிர்கால இலக்குகள் ஒத்துள்ளனவா எனத் தெரியாது.',
        ),
      };
    case '33':
      return {
        takeaway: contrast
          ? t(
              '可以分开了解未来的方向和希望实现的时间。',
              'Ask separately about future aims and timing.',
              'Tanya secara berasingan tentang matlamat dan jangka masa.',
              'எதிர்கால நோக்கத்தையும் காலத்தையும் தனித்தனியே கேட்டறியுங்கள்.',
            )
          : t(
              '先聊未来看重什么，再看时间安排。',
              'Explore what matters in the future before discussing timing.',
              'Bincangkan keutamaan masa depan sebelum menentukan masa.',
              'நேரத்தைப் பேசும் முன் எதிர்காலத்தில் எது முக்கியம் எனக் கேளுங்கள்.',
            ),
        example: t(
          '谈未来时，你想先说大致方向，还是也想定个时间范围？',
          'When discussing the future, do you prefer a broad direction or a time frame too?',
          'Apabila berbincang tentang masa depan, anda mahu menyatakan arah sahaja atau juga jangka masa?',
          'எதிர்காலத்தைப் பேசும்போது பொதுவான நோக்கம் போதுமா, கால வரம்பும் வேண்டுமா?',
        ),
        check: t(
          '要听过两人的想法才知道。若方向接近、时间不同，值得谈的是进度。若时间也接近，就没有依据说双方步调不同。',
          'Compare both answers. Similar aims with different time frames suggest a question of pace. If the time frames match too, there is no evidence of different pacing.',
          'Bandingkan kedua-dua jawapan. Arah serupa dengan tempoh berbeza menunjukkan perbezaan rentak. Jika tempoh juga sama, tiada asas untuk menganggap rentaknya berbeza.',
          'இருவரின் பதில்களையும் ஒப்பிடுங்கள். நோக்கம் ஒன்றாகவும் காலம் வேறாகவும் இருந்தால் வேகத்தைப் பேசலாம். காலமும் ஒன்றானால் வேகம் வேறு எனக் கூற ஆதாரமில்லை.',
        ),
      };
    default:
      return null;
  }
}

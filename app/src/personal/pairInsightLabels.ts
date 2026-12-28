import type { Locale } from '../data/repository';
import { tr } from './common';

export function insightLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  // Ten Gods in the engine's order. Each phrase names an interpretive emphasis.
  const focus = [
    t('各自拿主意', 'independent decisions', 'keputusan sendiri', 'சுய முடிவு'),
    t('共享时仍有自己的空间', 'room for autonomy', 'ruang peribadi', 'தனக்கான இடம்'),
    t('自在地表达关心', 'unhurried care', 'perhatian tanpa desakan', 'அழுத்தமற்ற அக்கறை'),
    t('把不同意见说清楚', 'speaking up', 'menyuarakan perbezaan', 'மாற்றுக் கருத்தைச் சொல்வது'),
    t(
      '灵活调配时间和资源',
      'flexible use of resources',
      'keluwesan mengurus sumber',
      'வளங்களை மாற்றிப் பயன்படுத்துவது',
    ),
    t('长期稳定的投入', 'steady commitment', 'komitmen berterusan', 'தொடர்ந்த பங்களிப்பு'),
    t(
      '遇事能否果断担责',
      'decisive action under pressure',
      'ketegasan ketika tertekan',
      'நெருக்கடியில் துணிவு',
    ),
    t('约定能否兑现', 'keeping agreements', 'menepati janji', 'உடன்பாட்டைக் காப்பது'),
    t('独立思考的空间', 'space to reflect', 'ruang untuk berfikir', 'சிந்திக்க அவகாசம்'),
    t('稳定的支持', 'reliable support', 'sokongan yang stabil', 'நிலையான ஆதரவு'),
  ];
  // Each key represents an unordered pair of distinct families. The two
  // actual stars and their direction are shown alongside the distinction.
  const contrast: Record<string, string> = {
    '00': t(
      '同属比劫，平等相处时也要分清哪些事可以各自作主。',
      'The peer family can hold both equality and independence.',
      'Keluarga rakan merangkumi kesetaraan dan kebebasan.',
      'இணை வகையில் சம உரிமையும் சுதந்திரமும் அடங்கும்.',
    ),
    '11': t(
      '食神与伤官都讲表达，温和传达心意和直接指出分歧各有用处。',
      'Both concern expression, from gentle care to candid dissent.',
      'Kedua-duanya tentang luahan, daripada perhatian lembut hingga bantahan terus terang.',
      'அன்பையும் மாற்றுக் கருத்தையும் வெளிப்படுத்தும் முறைகள் வேறுபடும்.',
    ),
    '22': t(
      '同属财星，灵活应变与保持稳定是两种不同的投入方式。',
      'Both concern resources. Flexibility and consistency can serve different needs.',
      'Kedua-duanya berkaitan sumber. Keluwesan dan ketekalan memenuhi keperluan berbeza.',
      'வளங்களைச் சூழலுக்கு ஏற்ப மாற்றுவதும் தொடர்ந்து தருவதும் வேறு.',
    ),
    '33': t(
      '同属官杀，临时能顶上和长期能守约，是两种不同的可靠。',
      'Both concern duty. Acting in a crisis differs from honouring a long commitment.',
      'Kedua-duanya tentang tugas. Bertindak sewaktu krisis berbeza daripada menepati janji jangka panjang.',
      'நெருக்கடியைச் சமாளிப்பதும் நீண்டகால வாக்கைக் காப்பதும் வெவ்வேறு பொறுப்புகள்.',
    ),
    '44': t(
      '同属印星，有时需要陪伴，有时需要独自理清思路。',
      'Support can mean company or space to think.',
      'Sokongan boleh berupa teman atau ruang untuk berfikir.',
      'துணையாக இருப்பதும் சிந்திக்க இடம் தருவதும் ஆதரவின் இரு வடிவங்கள்.',
    ),
    '01': t(
      '能直说，也要给彼此独立决定的余地。',
      'Speaking freely still leaves each person a choice.',
      'Berterus terang tetap memberi ruang untuk memilih.',
      'வெளிப்படையாகப் பேசினாலும் முடிவு செய்யும் உரிமை இருவருக்கும் உண்டு.',
    ),
    '02': t(
      '共同投入和各自能做主的范围，需要分开看。',
      'Sharing resources and sharing authority are different decisions.',
      'Berkongsi sumber dan kuasa membuat keputusan ialah dua hal berbeza.',
      'வளங்களைப் பகிர்வதும் முடிவெடுக்கும் உரிமையும் வேறு.',
    ),
    '03': t(
      '分工可以约定，决定权仍要留给双方。',
      'Agreed duties leave room for individual judgment.',
      'Tugas yang dipersetujui masih memberi ruang untuk pertimbangan sendiri.',
      'பொறுப்புகளைப் பகிர்ந்தாலும் தனியாக முடிவெடுக்க இடமுண்டு.',
    ),
    '04': t(
      '接受照顾和保留自主权可以同时成立。',
      'Receiving help can coexist with independence.',
      'Menerima bantuan masih membolehkan seseorang berdikari.',
      'உதவியை ஏற்பதும் சுயமாக இருப்பதும் ஒன்றாக அமையலாம்.',
    ),
    '12': t(
      '说出的心意和实际能投入的精力，可能并不对等。',
      'What is expressed may exceed what time and energy allow.',
      'Hasrat yang diluahkan mungkin melebihi masa dan tenaga yang ada.',
      'சொல்லும் விருப்பத்திற்கும் செலவிட முடிந்த நேரத்திற்கும் வேறுபாடு இருக்கலாம்.',
    ),
    '13': t(
      '说出异议和履行约定并不矛盾，关键是约定能否重谈。',
      'A disagreement can reopen a commitment without breaking it.',
      'Perbezaan pendapat boleh membuka semula rundingan tentang janji.',
      'கருத்து வேறுபட்டால் ஒப்பந்தத்தை முறிக்காமல் மறுபடி பேசலாம்.',
    ),
    '14': t(
      '愿意听懂对方，和能把自己的感受说清楚，是两种能力。',
      'Listening and naming one’s own feelings are different skills.',
      'Mendengar dan menyatakan perasaan sendiri memerlukan kemahiran berbeza.',
      'கேட்பதும் தன் உணர்வைச் சொல்வதும் தனித்திறன்கள்.',
    ),
    '23': t(
      '投入多少和答应承担什么，需要分别说清。',
      'Contributing time or money differs from accepting a duty.',
      'Sumbangan masa atau wang berbeza daripada menerima tanggungjawab.',
      'நேரம் அல்லது பணம் தருவதும் பொறுப்பை ஏற்கும் முடிவும் வேறு.',
    ),
    '24': t(
      '替对方把事办妥，未必就回应了对方的顾虑。',
      'Solving a practical problem may leave a concern unheard.',
      'Menyelesaikan urusan belum tentu meredakan kebimbangan.',
      'வேலையை முடித்தாலும் மனக்கவலை தீராமல் இருக்கலாம்.',
    ),
    '34': t(
      '守住约定能带来安定，但有时还需要被理解。',
      'Keeping an agreement can reassure without fully addressing a concern.',
      'Menepati janji boleh menenangkan walaupun kebimbangan belum terjawab.',
      'வாக்கைக் காப்பது ஆறுதல் தரலாம். கவலையைப் புரிந்துகொள்வதும் முக்கியம்.',
    ),
  };
  const fields = [
    t('家庭习惯', 'family customs', 'adat keluarga', 'குடும்ப வழக்கம்'),
    t('日常分工', 'daily routines', 'tugas harian', 'அன்றாடப் பணி'),
    t('亲密相处', 'closeness', 'keakraban', 'நெருக்கம்'),
    t('长远安排', 'future plans', 'rancangan masa depan', 'எதிர்காலத் திட்டம்'),
  ];
  return { focus, contrast, fields };
}

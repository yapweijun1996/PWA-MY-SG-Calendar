import type { Locale } from '../data/repository';
import { tr } from './common';

export function readingLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    scope: t(
      '这是传统象意，不代表双方的真实想法，也不能预言关系走向。',
      'These are traditional associations, not evidence of motives or outcomes.',
      'Tafsiran tradisi ini tidak menentukan niat atau masa depan hubungan.',
      'மரபுப் பொருள்கள் ஒருவரின் எண்ணத்தையோ உறவின் முடிவையோ தீர்மானிக்காது.',
    ),
    elements: t(
      '日主的五行关系与两盘明干',
      'How the elements compare',
      'Perbandingan lima unsur',
      'ஐந்து தனிமங்களின் ஒப்பீடு',
    ),
    same: t(
      '两人的日主都属',
      'Both day masters share',
      'Kedua-dua tuan hari seunsur',
      'இரு நாள் அதிபதிகளுக்கும் ஒரே தனிமம்',
    ),
    generates: t('生', 'generates', 'menjana', 'உருவாக்குகிறது'),
    controls: t('克', 'controls', 'mengawal', 'கட்டுப்படுத்துகிறது'),
    sameNote: t(
      '阴和阳是天干的两类标记。五行相同，标记也相同，叫比肩。一阴一阳，叫劫财。两者都借同辈关系来谈自主与合作。',
      'Within one element, matching polarity gives Peer. Opposite polarity gives Rob Wealth.',
      'Bagi unsur yang sama, kutub sama memberi Rakan Sebaya, kutub berbeza memberi Perebut Kekayaan.',
      'ஒரே தனிமத்தில் துருவம் ஒன்றானால் இணை, மாறினால் செல்வப் போட்டி.',
    ),
    generateNote: t(
      '“生”指一种五行被认为能滋养另一种。传统上，从生出的一方看，重点是表达和付出。从受生的一方看，重点是获得支持。',
      'Generation reads as expression in one direction and support in the other.',
      'Penjanaan dibaca sebagai luahan dari satu pihak dan sokongan bagi pihak satu lagi.',
      'உருவாக்கம் ஒரு புறம் வெளிப்பாட்டையும் மறுபுறம் ஆதரவையும் குறிக்கும்.',
    ),
    controlNote: t(
      '这里的“克”指一种五行制约另一种。从有制约作用的那个字看，传统上讨论如何调配时间和资源。从受到制约的那个字看，则讨论要承担什么责任。不能推断谁支配谁。',
      'Control concerns the elements. It links resource choices on one side to obligations on the other, without assigning authority.',
      'Kawalan antara unsur menghubungkan pengurusan sumber dengan tanggungjawab, tanpa memberi kuasa kepada sesiapa.',
      'தனிமக் கட்டுப்பாடு ஒரு புறம் வளப் பயன்பாடு, மறுபுறம் பொறுப்பு. இது யாருக்கும் அதிகாரம் தருவதில்லை.',
    ),
    visible: t('明干', 'Visible stems', 'Batang nyata', 'வெளிப்பட்ட தண்டுகள்'),
    common: t('双方都有', 'In both', 'Kedua-duanya', 'இருவரிடமும்'),
    only: t('仅见于', 'Only in', 'Hanya pada', 'இவரிடம் மட்டும்'),
    missing: t('未定', 'Unresolved', 'Belum pasti', 'உறுதியில்லை'),
    limit: t(
      '这里只看年、月、日、时四柱开头的字，叫作“明干”。某种五行没出现，也不说明谁少了什么、需要对方来补。',
      'This compares the four visible stems in year, month, day and hour order. Differences invite a conversation about sharing tasks. They imply no deficiency or cure.',
      'Ini membandingkan batang tahun, bulan, hari dan jam yang nyata. Perbezaan boleh membuka perbincangan tentang tugas. Ia tidak menandakan kekurangan yang perlu diisi.',
      'ஆண்டு, மாதம், நாள், மணி என்ற வரிசையில் வெளிப்பட்ட தண்டுகளை மட்டும் ஒப்பிடுகிறோம். வேறுபாடுகளை வைத்துப் பொறுப்பைப் பகிர்வது பற்றிப் பேசலாம். யாரிடமும் குறை இருப்பதாகப் பொருளில்லை.',
    ),
    partial: t(
      '下面只看能确定的部分，暂不判断哪些五行只出现在一方。',
      'Some pillars are uncertain. Only known elements are shown. Either person could have others.',
      'Ada tiang yang belum pasti. Hanya unsur yang diketahui ditunjukkan. Kedua-duanya mungkin mempunyai unsur lain.',
      'சில தூண்கள் உறுதியில்லை. தெரிந்த தனிமங்கள் மட்டும் தரப்பட்டுள்ளன. யாரிடம் மட்டும் எது உள்ளது எனக் கூற முடியாது.',
    ),
    palace: t('夫妻宫', 'Partner palace', 'Istana pasangan', 'துணை இடம்'),
    basis: t(
      '出生那天的两个字叫日柱。第一个字叫“日主”，代表自己。第二个字叫“日支”，讨论伴侣关系时称为夫妻宫。传统上每个地支都对应一到三个天干，叫藏干，排在第一位的叫本气。拿日主分别跟本气和对方的第一个字比较，得到的关系各有名称，合称十神。',
      'The two signs for a birth day are its day pillar. The first sign represents the person. The second, the partner palace, has a traditional list of hidden signs. Compare the first sign with the leading hidden sign and with the partner’s first sign. The Ten Gods are names for those relationships.',
      'Dua tanda hari lahir membentuk tiang hari. Tanda pertama mewakili diri. Tanda kedua, istana pasangan, ada senarai tanda tersembunyi. Bandingkan tanda pertama dengan tanda tersembunyi utama dan dengan tanda pertama pasangan. Sepuluh Dewa menamakan hubungan ini.',
      'பிறந்த நாளின் இரு எழுத்துகளே நாள் தூண். முதல் எழுத்து நபரைக் குறிக்கும். இரண்டாவது, துணை இடம். அதற்குச் சில மறை எழுத்துகள் உண்டு. முதல் எழுத்தை முதன்மை மறை எழுத்துடனும் துணையின் முதல் எழுத்துடனும் ஒப்பிடுகிறோம். இந்த உறவுகளின் பெயர்களே பத்துத் தெய்வங்கள்.',
    ),
    branchPair: t('日支对照', 'Day branches', 'Cabang hari', 'நாள் கிளைகள்'),
    noBranch: t(
      '没有形成这里列出的合、冲、刑、害',
      'No listed branch pair, clash, Xing or harm',
      'Tiada gabungan, pertembungan, Xing atau Hai yang disenaraikan',
      'பட்டியலிட்ட இணைவு, மோதல், சிங் அல்லது ஹாய் இல்லை',
    ),
    discuss: t(
      '其余柱位怎样影响解读',
      'Reading the other pillars',
      'Tafsiran tiang lain',
      'மற்ற தூண்களின் பொருள்',
    ),
  };
}

export const conversationZh = {
  hints: {
    combine: '这项联系来自日支，和日干能否相合是两回事。',
    clash: '两支在地支中相对，传统上侧重节奏的差异。',
    punish: '相刑涉及彼此的要求，不能据此断定谁有过错。',
    harm: '相害可以从未说清的期待来看，不能据此推断伤害。',
    mixed: '合与刑并存，意愿相近时也可能各有自己的标准。',
    friction: '同一对日支有两种说法，不能当作两次冲突。',
  },
  noPair: '日柱未定，暂时无法比较两人的日支。',
};

import type { Locale } from '../data/repository';
import { tr } from './common';

// Editorial distinctions, not a new classification of stars or a strength scale.
// Keys are native star IDs in chart order. Each pair is read together.
export type Emphasis = 'lead' | 'sustain' | 'agree' | 'adapt';

type Localized = readonly [zh: string, en: string, ms: string, ta: string];
type StarReading = { emphasis: Emphasis; meaning: string; question: string };

// The emphasis sets the scene. Keep the specific question beside the
// interpretation so two combinations in that scene need not imply the same check.
export function starReadings(locale: Locale): Record<string, StarReading | undefined> {
  const line = (emphasis: Emphasis, meaning: Localized, question: Localized): StarReading => ({
    emphasis,
    meaning: tr(locale, ...meaning),
    question: tr(locale, ...question),
  });
  return {
    '0': line(
      'lead',
      [
        '紫微重统筹，关键在于定了方向后也承担取舍',
        'Zi Wei links setting priorities with owning the trade-offs',
        'Zi Wei mengaitkan penetapan keutamaan dengan tanggungjawab atas pilihan',
        'Zi Wei முன்னுரிமை நிர்ணயிப்பதையும் அதன் விளைவுக்குப் பொறுப்பேற்பதையும் இணைக்கிறது',
      ],
      [
        '先顾哪件事，耽搁了另一件又由谁跟进？',
        'What comes first, and who follows up on what gets delayed?',
        'Apa yang perlu didahulukan dan siapa akan menguruskan perkara yang tertangguh?',
        'எதை முதலில் செய்வது? தள்ளிப்போகும் வேலையை யார் கவனிப்பது?',
      ],
    ),
    '1': line(
      'adapt',
      [
        '天机重应变，先分清哪些条件一变就得改计划',
        'Tian Ji singles out the assumptions that would change a plan',
        'Tian Ji meneliti andaian yang boleh mengubah rancangan',
        'Tian Ji எந்த அடிப்படை மாறினால் திட்டத்தை மாற்ற வேண்டும் என்பதைக் காட்டுகிறது',
      ],
      [
        '哪一个条件一变，就得重新安排？',
        'What change would make you revise the plan?',
        'Perubahan apa yang memerlukan rancangan ini disemak semula?',
        'எது மாறினால் திட்டத்தைத் திருத்த வேண்டியிருக்கும்?',
      ],
    ),
    '2': line(
      'lead',
      [
        '太阳重公开承担，出面说明和实际负责要对得上',
        'Tai Yang asks that public commitments match actual responsibility',
        'Tai Yang menekankan keselarasan antara janji terbuka dengan tanggungjawab sebenar',
        'Tai Yang வெளிப்படையாகத் தரும் உறுதிக்கும் பொறுப்புக்கும் உள்ள பொருத்தத்தைக் குறிக்கிறது',
      ],
      [
        '出面答应的人，能亲自把哪一步做到位？',
        'Which part can the person making the promise actually carry out?',
        'Bahagian mana yang mampu dilakukan sendiri oleh orang yang berjanji?',
        'வாக்குக் கொடுப்பவர் எந்த வேலையைத் தாமே செய்து முடிக்க முடியும்?',
      ],
    ),
    '3': line(
      'sustain',
      [
        '武曲看实际投入，承诺要有时间和资源兑现',
        'Wu Qu weighs a promise against the time and resources to deliver it',
        'Wu Qu menimbang janji dengan masa dan sumber untuk menunaikannya',
        'Wu Qu வாக்குறுதியை நிறைவேற்றத் தேவையான நேரத்தையும் வளங்களையும் முன்வைக்கிறது',
      ],
      [
        '算上准备和收尾，一次实际要花多少时间？',
        'How long does one round take, including preparation and cleanup?',
        'Berapa lama masa yang diambil sekali, termasuk persediaan dan kerja akhir?',
        'தயாராவது முதல் முடித்துவைப்பது வரை ஒரு முறைக்கு எவ்வளவு நேரம் ஆகும்?',
      ],
    ),
    '4': line(
      'agree',
      [
        '天同看相处是否自在，暂时没有争执也可能只是把分歧搁下了',
        'Tian Tong distinguishes ease with one another from a disagreement left on hold',
        'Tian Tong membezakan keselesaan bersama daripada perselisihan yang ditangguh',
        'Tian Tong மனம் ஒத்துப் போவதையும் கருத்து வேறுபாட்டை ஒத்திவைப்பதையும் பிரித்துப் பார்க்கிறது',
      ],
      [
        '大家都觉得合适，还是有人怕扫兴没开口？',
        'Does this suit everyone, or did someone stay quiet to keep things pleasant?',
        'Adakah semua selesa, atau ada yang berdiam diri demi menjaga hati?',
        'இது எல்லோருக்கும் வசதியா? சங்கடம் வரக்கூடாது என்று யாராவது பேசாமல் இருந்தார்களா?',
      ],
    ),
    '5': line(
      'agree',
      [
        '廉贞看界限，尤其是交情碰到原则时怎样拿捏',
        'Lian Zhen tests boundaries when a personal tie meets a principle',
        'Lian Zhen meneliti batas apabila hubungan peribadi bertembung dengan prinsip',
        'Lian Zhen உறவுக்கும் கொள்கைக்கும் இடையிலான எல்லையை முன்வைக்கிறது',
      ],
      [
        '为了顾及对方，哪一步可以让，哪条界限要先说清？',
        'Where could you make a concession, and which limit needs to be clear first?',
        'Di mana anda boleh bertolak ansur dan batas mana yang perlu dijelaskan dahulu?',
        'எதில் விட்டுக்கொடுக்கலாம்? எந்த வரம்பை முன்பே தெளிவுபடுத்த வேண்டும்?',
      ],
    ),
    '6': line(
      'sustain',
      [
        '天府看长期调度，手上有余量才接得住后续安排',
        'Tian Fu connects long-term commitments to the reserves they require',
        'Tian Fu mengaitkan komitmen jangka panjang dengan simpanan yang diperlukan',
        'Tian Fu நீண்டகாலப் பொறுப்புகளை அவற்றுக்குத் தேவையான இருப்புடன் இணைக்கிறது',
      ],
      [
        '连续几周都这样安排，还留得出时间应付临时变化吗？',
        'After several weeks of this, how much time would be left for surprises?',
        'Jika begini selama beberapa minggu, masih adakah masa untuk hal yang tidak dijangka?',
        'சில வாரங்கள் இப்படியே செய்தால் எதிர்பாராத வேலைகளுக்கு நேரம் மிஞ்சுமா?',
      ],
    ),
    '7': line(
      'sustain',
      [
        '太阴重细处的照料，容易漏算的是长期默默付出的工夫',
        'Tai Yin brings the quiet, recurring work of care into view',
        'Tai Yin menonjolkan usaha menjaga yang berulang tetapi jarang kelihatan',
        'Tai Yin அன்றாடம் கண்ணுக்குத் தெரியாமல் செய்யும் பராமரிப்பை முன்வைக்கிறது',
      ],
      [
        '哪件不起眼的小事，每次都得有人花时间做？',
        'Which small, easily missed task takes time every single round?',
        'Kerja kecil apa yang mudah terlepas pandang tetapi perlu dibuat setiap kali?',
        'கவனத்தில் படாத எந்தச் சிறு வேலைக்கு ஒவ்வொரு முறையும் நேரம் தேவை?',
      ],
    ),
    '8': line(
      'adapt',
      [
        '贪狼重尝试和往来，兴趣多时尤其要分辨哪些值得继续',
        'Tan Lang separates curiosity about an opening from a wish to pursue it',
        'Tan Lang membezakan minat mencuba daripada kesediaan meneruskan',
        'Tan Lang முயன்று பார்க்கும் ஆர்வத்தையும் தொடர விரும்புவதையும் வேறுபடுத்துகிறது',
      ],
      [
        '试过几次，新鲜感过去后，哪一点还值得保留？',
        'After a few tries, what is worth keeping once the novelty wears off?',
        'Selepas mencuba beberapa kali, apa yang masih berbaloi apabila rasa teruja mula reda?',
        'சில முறை முயன்று புதுமை குறைந்த பிறகும் எதைத் தொடர விரும்புவீர்கள்?',
      ],
    ),
    '9': line(
      'agree',
      [
        '巨门重辨析，把争议说具体，才知道双方理解差在哪里',
        'Ju Men narrows a dispute to the words each side understood differently',
        'Ju Men meneliti kata yang difahami secara berbeza oleh dua pihak',
        'Ju Men ஒரே சொல்லை இருவர் வெவ்வேறாகப் புரிந்த இடத்தைக் கவனிக்கிறது',
      ],
      [
        '请两边各说一遍，刚才商量好的细节对得上吗？',
        'If each side described the agreement, would the details match?',
        'Jika kedua-dua pihak menjelaskan persetujuan tadi, adakah butirannya sama?',
        'இரு தரப்பும் ஒப்புக்கொண்டதைத் தனித்தனியாகச் சொன்னால் விவரங்கள் பொருந்துமா?',
      ],
    ),
    '10': line(
      'agree',
      [
        '天相重协调，居中帮忙也要分清谁有权答应',
        'Tian Xiang distinguishes mediating from having authority to agree',
        'Tian Xiang membezakan orang tengah daripada pihak yang berkuasa bersetuju',
        'Tian Xiang நடுவருக்கும் ஒப்புதல் அளிக்கும் உரிமையுள்ளவருக்கும் உள்ள வேறுபாட்டைக் காட்டுகிறது',
      ],
      [
        '谁可以帮忙协调，最后还得由谁亲口答应？',
        'Who can help arrange it, and whose own agreement is still needed?',
        'Siapa boleh membantu menyelaras dan siapa sendiri perlu bersetuju?',
        'யார் ஏற்பாடுகளை ஒருங்கிணைக்கலாம்? யாருடைய நேரடி ஒப்புதல் தேவை?',
      ],
    ),
    '11': line(
      'sustain',
      [
        '天梁重照应，既看谁能补位，也看帮助到哪里可以交还责任',
        'Tian Liang weighs when to step in and when to hand responsibility back',
        'Tian Liang menimbang masa untuk membantu dan masa memulangkan tanggungjawab',
        'Tian Liang உதவ முன்வரும் நேரத்தையும் பொறுப்பை மீண்டும் ஒப்படைக்கும் நேரத்தையும் குறிக்கிறது',
      ],
      [
        '若有人暂时帮忙，到哪一步可以把事情交还给原来负责的人？',
        'If someone covers for a while, when can the original person take over again?',
        'Jika seseorang membantu sementara, bila tugas boleh diserahkan semula kepada orang asal?',
        'ஒருவர் தற்காலிகமாக உதவினால் பொறுப்பை முதலில் கவனித்தவரிடம் எப்போது திருப்பித் தரலாம்?',
      ],
    ),
    '12': line(
      'lead',
      [
        '七杀重临场决断，关键是分清哪些决定确实等不得',
        'Qi Sha distinguishes decisions that genuinely cannot wait',
        'Qi Sha membezakan keputusan yang benar-benar mendesak',
        'Qi Sha உடனே எடுக்க வேண்டிய முடிவுகளைப் பிரித்துக் காட்டுகிறது',
      ],
      [
        '哪一步现在就得定，哪一步等问清楚再定也来得及？',
        'What must be decided now, and what can wait until you have checked?',
        'Apa yang mesti diputuskan sekarang dan apa yang boleh menunggu sehingga disemak?',
        'எதை இப்போதே முடிவு செய்ய வேண்டும்? எதை விசாரித்த பிறகு முடிவு செய்யலாம்?',
      ],
    ),
    '13': line(
      'adapt',
      [
        '破军重拆旧重整，改变之前先辨清旧办法究竟卡在哪里',
        'Po Jun examines where an old arrangement fails before rebuilding it',
        'Po Jun meneliti kelemahan cara lama sebelum menyusunnya semula',
        'Po Jun பழைய முறையை மாற்றும் முன் அதன் தடையை ஆராய்கிறது',
      ],
      [
        '旧办法最费事的那一步，换了做法后还在吗？',
        'Does the most troublesome part of the old arrangement still come up?',
        'Adakah bahagian paling menyusahkan dalam cara lama masih ada selepas perubahan ini?',
        'பழைய முறையில் சிரமம் தந்த வேலை புதிய முறையிலும் இருக்கிறதா?',
      ],
    ),

    '0-6': line(
      'sustain',
      [
        '紫微定方向，天府管储备，两星同宫要看长远安排靠什么维持',
        'Zi Wei sets direction while Tian Fu checks the reserves needed to sustain it',
        'Zi Wei menetapkan hala tuju dan Tian Fu menilai sumber untuk mengekalkannya',
        'Zi Wei திசையை நிர்ணயிக்க, Tian Fu அதைத் தொடரத் தேவையான இருப்பைக் கவனிக்கிறது',
      ],
      [
        '为了让这件事一直做得下去，每次要先留出多少时间？',
        'How much time needs to be set aside each round to keep this going?',
        'Berapa banyak masa perlu dikhaskan setiap kali supaya urusan ini boleh diteruskan?',
        'இதைத் தொடர்ந்து செய்ய ஒவ்வொரு முறையும் எவ்வளவு நேரம் ஒதுக்க வேண்டும்?',
      ],
    ),
    '0-8': line(
      'adapt',
      [
        '紫微要定主次，贪狼想多尝试，同宫的难处在于新机会是否值得改掉原来的优先顺序',
        'Zi Wei ranks priorities while Tan Lang explores alternatives. A new option has to justify displacing an old one',
        'Zi Wei menyusun keutamaan dan Tan Lang meneroka pilihan yang mungkin mengubah susunan itu',
        'Zi Wei முன்னுரிமை கொடுக்க, Tan Lang புதிய வாய்ப்புக்காக அந்த வரிசையை மாற்றலாமா என ஆராய்கிறது',
      ],
      [
        '多试这一项，会挤掉原先排在前面的哪件事？',
        'Which earlier priority might this trial push aside?',
        'Keutamaan lama yang mana mungkin terpaksa diketepikan untuk percubaan ini?',
        'இதை முயன்றால் முன்பு முன்னுரிமை கொடுத்த எந்த வேலை தள்ளிப்போகும்?',
      ],
    ),
    '0-10': line(
      'agree',
      [
        '紫微负责取舍，天相顾及各方，同宫时要分清听取意见与交出决定权的区别',
        'Zi Wei makes the call and Tian Xiang consults others. Consultation need not transfer authority',
        'Zi Wei membuat keputusan dan Tian Xiang berunding tanpa semestinya menyerahkan kuasa',
        'Zi Wei முடிவெடுக்க, Tian Xiang மற்றவர்களிடம் ஆலோசிப்பதையும் அதிகாரத்தை ஒப்படைப்பதையும் வேறுபடுத்துகிறது',
      ],
      [
        '对方是请你出主意，还是请你代为决定？',
        'Did the other person ask for ideas or ask you to make the decision?',
        'Adakah orang itu meminta pendapat atau meminta anda membuat keputusan bagi pihaknya?',
        'அவர் உங்கள் கருத்தைக் கேட்டாரா அல்லது தன் சார்பாக முடிவெடுக்கச் சொன்னாரா?',
      ],
    ),
    '0-12': line(
      'lead',
      [
        '紫微管全局，七杀重决断，合看要先定好紧急时谁能破例',
        'Zi Wei oversees the whole and Qi Sha acts under pressure. Authority to make exceptions matters',
        'Zi Wei menjaga arah keseluruhan dan Qi Sha menekankan kuasa bertindak ketika mendesak',
        'Zi Wei முழுப் பொறுப்பையும் Qi Sha அவசரத்தில் விதிவிலக்கு தரும் அதிகாரத்தையும் முன்வைக்கின்றன',
      ],
      [
        '真来不及时，谁有权改变原先说好的顺序？',
        'If time runs out, who can change the agreed order of priorities?',
        'Jika masa suntuk, siapa boleh mengubah turutan yang telah dipersetujui?',
        'நேரம் போதாவிட்டால் ஒப்புக்கொண்ட வரிசையை மாற்ற யாருக்கு அதிகாரம் உண்டு?',
      ],
    ),
    '0-13': line(
      'adapt',
      [
        '紫微要守住方向，破军要换做法，同宫时目标与手段值得分开看',
        'Zi Wei holds the aim steady while Po Jun changes the method',
        'Zi Wei mengekalkan tujuan sementara Po Jun mengubah caranya',
        'Zi Wei இலக்கைத் தக்கவைக்க, Po Jun வழிமுறையை மாற்றுகிறது',
      ],
      [
        '做法变了，最初想办成的那件事还能做到吗？',
        'With the new approach, can you still achieve the original aim?',
        'Dengan cara baharu ini, masih bolehkah matlamat asal dicapai?',
        'புதிய முறையிலும் முதலில் நினைத்ததைச் செய்து முடிக்க முடியுமா?',
      ],
    ),
    '1-7': line(
      'adapt',
      [
        '天机筹划，太阴留意细节，方案能否调整取决于那些没说出口的需要',
        'Tian Ji adapts plans to the quiet needs that Tai Yin brings to light',
        'Tian Ji menyesuaikan rancangan dengan keperluan tersirat yang diperhatikan Tai Yin',
        'Tai Yin கவனிக்கும் சொல்லப்படாத தேவைகளுக்கு ஏற்ப Tian Ji திட்டத்தை மாற்றுகிறது',
      ],
      [
        '哪处细节还没问清楚，可能让新安排不方便？',
        'Which unchecked detail could make the change inconvenient?',
        'Butiran apa yang belum disemak dan mungkin menyukarkan aturan baharu?',
        'இன்னும் விசாரிக்காத எந்தச் சிறு விவரம் புதிய முறையில் சிரமம் தரலாம்?',
      ],
    ),
    '1-9': line(
      'agree',
      [
        '天机想出备选，巨门追问依据，同宫时要把不同方案背后的假设说清',
        'Tian Ji develops options and Ju Men tests the assumptions behind each',
        'Tian Ji menyediakan pilihan dan Ju Men menguji andaian di sebaliknya',
        'Tian Ji மாற்று வழிகளைத் தர, Ju Men அவற்றின் அடிப்படையை ஆராய்கிறது',
      ],
      [
        '你们各自的打算，依赖哪一个还没核实的条件？',
        'Which assumption behind each proposal still needs checking?',
        'Andaian mana dalam setiap cadangan yang masih perlu disemak?',
        'ஒவ்வொருவரின் யோசனைக்கும் அடிப்படையான எந்த ஊகத்தை இன்னும் சரிபார்க்க வேண்டும்?',
      ],
    ),
    '1-11': line(
      'adapt',
      [
        '天机找变通，天梁顾后续，临时替代要连同善后一起考虑',
        'Tian Ji finds a workaround and Tian Liang checks who will follow through',
        'Tian Ji mencari jalan lain dan Tian Liang memeriksa siapa yang akan menyusul',
        'Tian Ji மாற்று வழி காண, Tian Liang தொடர்ந்த பொறுப்பை ஆராய்கிறது',
      ],
      [
        '临时换了办法，事后还有哪一步需要跟进？',
        'If this is a temporary change, what will still need attention afterwards?',
        'Jika perubahan ini sementara, apa yang masih perlu diuruskan selepas itu?',
        'இது தற்காலிக மாற்றமென்றால் பிறகு எந்த வேலையைத் தொடர்ந்து கவனிக்க வேண்டும்?',
      ],
    ),
    '2-7': line(
      'sustain',
      [
        '太阳出面，太阴在背后照料，公开的承诺得算上看不见的准备',
        'Tai Yang speaks publicly while Tai Yin accounts for the preparation behind that promise',
        'Tai Yang menyatakan janji dan Tai Yin mengambil kira persiapan di sebaliknya',
        'Tai Yang வெளிப்படையாக உறுதியளிக்க, Tai Yin பின்னணித் தயாரிப்பை முன்வைக்கிறது',
      ],
      [
        '答应下来之前，谁得提前准备，又要留出多久？',
        'Before anyone agrees, who would do the preparation and how long would it take?',
        'Sebelum bersetuju, siapa yang perlu membuat persediaan dan berapa lama masanya?',
        'ஒப்புக்கொள்ளும் முன் யார் தயாரிப்பு வேலையைச் செய்வார், எவ்வளவு நேரம் பிடிக்கும் என்று பார்த்தீர்களா?',
      ],
    ),
    '2-9': line(
      'agree',
      [
        '太阳重表态，巨门重辨析，公开说清立场也得容得下不同理解',
        'Tai Yang takes a visible position and Ju Men makes room to challenge its wording',
        'Tai Yang menyatakan pendirian dan Ju Men membuka ruang untuk menyemak maksudnya',
        'Tai Yang நிலைப்பாட்டைக் கூற, Ju Men அதன் பொருளை மறுபரிசீலிக்கிறது',
      ],
      [
        '把各自的理解说出来，哪一点和刚才听到的不一样？',
        'What did each person understand differently from what was said?',
        'Apabila semua menjelaskan apa yang difahami, bahagian mana yang berbeza daripada apa yang didengar tadi?',
        'ஒவ்வொருவரும் புரிந்ததைச் சொல்லும்போது கேட்டதிலிருந்து எந்த விவரம் மாறுகிறது?',
      ],
    ),
    '2-11': line(
      'lead',
      [
        '太阳愿出面，天梁重保护，合看要分清替人争取和替人决定',
        'Tai Yang speaks up and Tian Liang protects. Advocacy can stop short of deciding for someone',
        'Tai Yang bersuara dan Tian Liang melindungi tanpa mengambil alih keputusan orang lain',
        'Tai Yang குரல் கொடுக்க, Tian Liang மற்றவரின் முடிவை எடுக்காமல் காப்பதைச் சுட்டுகிறது',
      ],
      [
        '替别人着想时，哪一步还是得留给本人决定？',
        'When looking out for someone, which choice is still theirs to make?',
        'Apabila menjaga kepentingan seseorang, keputusan mana yang masih perlu dibuat olehnya sendiri?',
        'ஒருவரின் நலனைக் கருதும்போதும் எதை அவரே முடிவு செய்ய வேண்டும்?',
      ],
    ),
    '3-6': line(
      'sustain',
      [
        '武曲核算当下，天府留给长远，眼前够用和往后有余是两笔账',
        'Wu Qu checks current costs and Tian Fu protects future reserves',
        'Wu Qu mengira kos sekarang dan Tian Fu menjaga baki untuk masa depan',
        'Wu Qu இன்றைய செலவையும் Tian Fu எதிர்கால இருப்பையும் கவனிக்கின்றன',
      ],
      [
        '这次刚好够用的时间，下回若有耽搁，还够吗？',
        'If the time available just covers this round, what if the next one runs late?',
        'Jika masa kali ini cukup-cukup sahaja, bagaimana jika berlaku kelewatan pada kali seterusnya?',
        'இந்த முறை நேரம் சரியாக இருந்தால் அடுத்த முறை தாமதமானால் சமாளிக்க முடியுமா?',
      ],
    ),
    '3-8': line(
      'adapt',
      [
        '武曲看实际投入，贪狼重尝试。两星同宫时，可以比较试一次和长期坚持各要付出多少',
        'Wu Qu weighs the effort and Tan Lang explores an opportunity. Compare a trial with the cost of keeping it up',
        'Wu Qu menilai usaha dan Tan Lang meneroka peluang. Bandingkan usaha untuk mencuba sekali dengan usaha untuk meneruskannya',
        'Wu Qu முயற்சியையும் Tan Lang புதிய வாய்ப்பையும் குறிக்கின்றன. ஒரு முறை முயல்வதற்கும் தொடர்ந்து செய்வதற்கும் தேவைப்படும் உழைப்பை ஒப்பிடலாம்',
      ],
      [
        '试一次要花多少时间？如果每个月都这样安排，这段时间还留得出来吗？',
        'How long would one trial take? Could you set aside that time every month?',
        'Berapa lama masa untuk mencuba sekali? Bolehkah anda meluangkan masa sebanyak itu setiap bulan?',
        'ஒரு முறை முயல எவ்வளவு நேரம் தேவை? ஒவ்வொரு மாதமும் அவ்வளவு நேரம் ஒதுக்க முடியுமா?',
      ],
    ),
    '3-10': line(
      'agree',
      [
        '武曲要求账目清楚，天相顾分配公平，平均分与按承担分未必相同',
        'Wu Qu counts contributions and Tian Xiang weighs fairness. Equal shares may overlook unequal work',
        'Wu Qu mengira sumbangan dan Tian Xiang menilai pembahagian yang adil apabila beban berbeza',
        'Wu Qu பங்களிப்பைக் கணக்கிட, Tian Xiang உழைப்பு மாறும்போது சமபங்கு நியாயமா என ஆராய்கிறது',
      ],
      [
        '如果连准备的工夫也算进去，两边分担得一样多吗？',
        'If preparation counts too, do both sides do the same amount?',
        'Jika masa persediaan juga dikira, adakah kedua-dua pihak menanggung bahagian yang sama?',
        'தயாரிப்பு வேலையையும் சேர்த்தால் இரு தரப்பும் சமமாகப் பங்களிக்கிறார்களா?',
      ],
    ),
    '3-12': line(
      'lead',
      [
        '武曲看代价，七杀重决断，急事也需要明确可以动用的上限',
        'Wu Qu measures the cost of urgent action under Qi Sha and sets a limit',
        'Wu Qu mengukur kos tindakan segera Qi Sha dan menetapkan hadnya',
        'Qi Sha முன்வைக்கும் அவசர முடிவின் செலவுக்கு Wu Qu எல்லை வைக்கிறது',
      ],
      [
        '临时要多花工夫，没来得及商量前最多能答应多少？',
        'If more effort is needed, how much can you commit to before checking with others?',
        'Jika perlu usaha tambahan, setakat mana anda boleh berjanji sebelum berbincang dengan orang lain?',
        'கூடுதல் முயற்சி தேவைப்பட்டால் பிறரிடம் கேட்கும் முன் எவ்வளவு வரை ஏற்கலாம்?',
      ],
    ),
    '3-13': line(
      'adapt',
      [
        '武曲看投入，破军重调整。改变做法时，新旧安排同时运行的那段时间也要算进去',
        'Wu Qu counts the effort and Po Jun changes the approach. Allow for the period when both arrangements are in use',
        'Wu Qu menilai usaha manakala Po Jun mengubah cara. Ambil kira tempoh apabila aturan lama dan baharu berjalan serentak',
        'Wu Qu முயற்சியையும் Po Jun மாற்றத்தையும் குறிக்கின்றன. பழைய முறையும் புதிய முறையும் ஒருசேர நடக்கும் காலத்தையும் கணக்கில் எடுக்கலாம்',
      ],
      [
        '新旧安排交替的那几天，有哪件事可能得做两遍？',
        'While the old and new arrangements overlap, what might you end up doing twice?',
        'Ketika aturan lama dan baharu bertindih, kerja mana yang mungkin perlu dibuat dua kali?',
        'பழைய முறையும் புதிய முறையும் ஒரே நேரத்தில் இருக்கும்போது எந்த வேலையை இரண்டு முறை செய்ய நேரிடலாம்?',
      ],
    ),
    '4-7': line(
      'sustain',
      [
        '天同求安稳，太阴顾细节，舒适往往靠细小而持续的照料维持',
        'Tian Tong seeks ease and Tai Yin reveals the recurring care that sustains it',
        'Tian Tong mencari keselesaan dan Tai Yin meneliti usaha berterusan di sebaliknya',
        'Tian Tong விரும்பும் நிம்மதிக்கு Tai Yin அன்றாடப் பராமரிப்பை இணைக்கிறது',
      ],
      [
        '平常哪一步有人默默做完，少一次就会觉得不方便？',
        'Which quiet bit of work would you notice if it were missed just once?',
        'Kerja apa yang biasanya dibuat tanpa disedari tetapi akan terasa jika terlepas sekali?',
        'கவனத்தில் படாமல் நடக்கும் எந்த வேலையை ஒரு முறை செய்யாவிட்டால் அதன் தேவை தெரியும்?',
      ],
    ),
    '4-9': line(
      'agree',
      [
        '天同想保留和气，巨门要讲清分歧，合看要区分真正同意与暂时让步',
        'Tian Tong favours harmony and Ju Men names disagreement. A concession may fall short of consent',
        'Tian Tong menjaga harmoni dan Ju Men membezakan sikap mengalah daripada persetujuan sebenar',
        'Tian Tong இணக்கத்தை விரும்ப, Ju Men விட்டுக்கொடுப்பதையும் உண்மையான சம்மதத்தையும் பிரிக்கிறது',
      ],
      [
        '这次点头，是赞成这样做，还是只愿意这回让一步？',
        'Was that a shared preference or a one-time concession?',
        'Adakah kedua-duanya memang setuju atau seorang hanya mengalah kali ini?',
        'இருவருக்கும் இதில் விருப்பமா அல்லது ஒருவர் இந்த முறை மட்டும் விட்டுக்கொடுத்தாரா?',
      ],
    ),
    '4-11': line(
      'sustain',
      [
        '天同重宽缓，天梁会补位，合看要分清体谅一次与长期代劳',
        'Tian Tong allows leeway while Tian Liang steps in. A favour can turn into an ongoing duty',
        'Tian Tong memberi kelonggaran dan bantuan Tian Liang boleh berlanjutan menjadi tugas tetap',
        'Tian Tong இடமளிக்க, Tian Liang ஒருமுறை தரும் உதவி தொடர்ந்து பொறுப்பாவதைக் கவனிக்கிறது',
      ],
      [
        '有人愿意帮忙这一次，下一次也说好由这个人接手了吗？',
        'If someone helps this time, did they agree to take it on next time too?',
        'Jika seseorang membantu kali ini, adakah dia juga bersetuju mengambil alih pada kali seterusnya?',
        'இந்த முறை உதவுபவர் அடுத்த முறையும் இதைப் பார்த்துக்கொள்ள ஒப்புக்கொண்டாரா?',
      ],
    ),
    '5-6': line(
      'sustain',
      [
        '廉贞定边界，天府管积累，先划清哪些资源能共用、哪些要保留',
        'Lian Zhen sets boundaries around what Tian Fu keeps in reserve or shares',
        'Lian Zhen menetapkan batas antara sumber yang dikongsi dan yang disimpan oleh Tian Fu',
        'Tian Fu சேமிக்கும் வளங்களில் எதைப் பகிரலாம் என Lian Zhen வரம்பிடுகிறது',
      ],
      [
        '能拿出多少时间，哪些时段得留给自己？',
        'How much time can you offer, and which hours do you need to keep for yourself?',
        'Berapa banyak masa yang boleh diberi dan bila anda perlu masa sendiri?',
        'எவ்வளவு நேரம் கொடுக்கலாம்? உங்களுக்காக எந்த நேரத்தை வைத்துக்கொள்ள வேண்டும்?',
      ],
    ),
    '5-8': line(
      'agree',
      [
        '廉贞看分寸，贪狼重交往，交情加深时尤其要分清邀请和承诺',
        'Lian Zhen defines limits as Tan Lang builds connections. An invitation need not be a promise',
        'Lian Zhen menjaga batas ketika Tan Lang menjalin hubungan supaya pelawaan tidak dianggap janji',
        'Tan Lang தொடர்பு வளர்க்கும்போது அழைப்பையும் உறுதியையும் Lian Zhen பிரித்துக் காட்டுகிறது',
      ],
      [
        '两边都提过的想法里，哪一件已经明确答应要做？',
        'Of the ideas you discussed, which one did someone actually agree to carry out?',
        'Antara idea yang dibincangkan, yang mana sudah dipersetujui untuk dilaksanakan?',
        'பேசிய யோசனைகளில் எதைச் செய்ய ஒருவர் தெளிவாக ஒப்புக்கொண்டார்?',
      ],
    ),
    '5-10': line(
      'agree',
      [
        '廉贞守原则，天相顾协调，破例照顾一方时还得向另一方解释标准',
        'Lian Zhen sets the rule and Tian Xiang weighs how to explain an exception fairly',
        'Lian Zhen menetapkan aturan dan Tian Xiang menimbang cara menerangkan pengecualian dengan adil',
        'Lian Zhen விதியை வகுக்க, Tian Xiang விதிவிலக்கை நியாயமாக விளக்குவதை முன்வைக்கிறது',
      ],
      [
        '如果这次为一方破例，换到另一方，同样的理由还算数吗？',
        'If there is an exception for one side, would the same reason count for the other?',
        'Jika satu pihak diberi pengecualian, adakah alasan yang sama diterima untuk pihak satu lagi?',
        'ஒரு தரப்புக்கு விதிவிலக்கு அளித்தால் அதே காரணம் மறுதரப்புக்கும் பொருந்துமா?',
      ],
    ),
    '5-12': line(
      'lead',
      [
        '廉贞定底线，七杀抓时机，合看先辨清哪些原则再急也不能略过',
        'Lian Zhen identifies the limits that still apply when Qi Sha calls for speed',
        'Lian Zhen menetapkan batas yang tetap penting ketika Qi Sha memerlukan tindakan segera',
        'Qi Sha அவசரத்தை வலியுறுத்தினாலும் Lian Zhen மீறக்கூடாத எல்லையைக் குறிக்கிறது',
      ],
      [
        '就算只剩几分钟，哪一步也必须先确认？',
        'Even with minutes left, which check cannot be skipped?',
        'Walaupun tinggal beberapa minit, apa yang mesti disahkan dahulu?',
        'சில நிமிடங்களே இருந்தாலும் எதை முதலில் உறுதி செய்ய வேண்டும்?',
      ],
    ),
    '5-13': line(
      'adapt',
      [
        '廉贞看约定，破军重改制，旧规则要改也得先厘清原有承诺',
        'Lian Zhen brings earlier promises into the changes proposed by Po Jun',
        'Lian Zhen mengingatkan janji lama apabila Po Jun mencadangkan perubahan',
        'Po Jun மாற்றம் கொண்டுவரும்போது Lian Zhen பழைய வாக்குறுதிகளை நினைவுபடுத்துகிறது',
      ],
      [
        '改了做法，原先答应的哪件事还得照办？',
        'After the change, which earlier promise still needs to be kept?',
        'Selepas perubahan ini, janji lama mana yang masih perlu ditunaikan?',
        'முறை மாறினாலும் முன்பு கொடுத்த எந்த வாக்கை இன்னும் காப்பாற்ற வேண்டும்?',
      ],
    ),
  };
}

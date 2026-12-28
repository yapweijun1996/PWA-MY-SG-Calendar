import type { Locale } from '../data/repository';
import { tr } from './common';

export function portraitLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '相处画像 · 两人各自看重什么',
      'What might matter to each person',
      'Perkara yang mungkin penting bagi setiap orang',
      'இருவருக்கும் எது முக்கியமாக இருக்கலாம்',
    ),
    intro: t(
      '同一个人，从自己的日支看，和从对方的日主看，含义可能不同。以下先分开说明，再对照实际作答。',
      'The same stem can take a different role from each perspective. The two readings are separate from your answers.',
      'Batang yang sama boleh berbeza peranan mengikut sudut pandang. Bacaan ini diasingkan daripada jawapan anda.',
      'ஒரே தண்டு ஒவ்வொருவரின் பார்வையிலும் மாறலாம். இரு வாசிப்புகளும் உங்கள் பதில்களிலிருந்து பிரிக்கப்பட்டுள்ளன.',
    ),
    basis: t('两人的日柱', 'Both day pillars', 'Kedua-dua tiang hari', 'இரு நாள் தூண்கள்'),
    missing: t(
      '日柱未定，暂不解读这一方的夫妻宫。',
      'The day is unresolved, so this partner palace cannot be read.',
      'Hari belum pasti. Istana pasangan ini belum dapat dibaca.',
      'நாள் உறுதியில்லை. இந்தத் துணை இடத்தை விளக்க முடியாது.',
    ),
    partial: t(
      '有柱未定，只列能核实的位置。未列出不代表整盘没有。',
      'Some pillars are unresolved. A missing match may appear elsewhere.',
      'Ada tiang belum pasti. Padanan yang belum dilihat mungkin muncul di tempat lain.',
      'சில தூண்கள் உறுதியாகவில்லை. தெரியாத தூணில் பொருத்தம் இருக்கலாம்.',
    ),
    readings: {
      union: t(
        '日柱见合，可以从双方容易达成共识的地方理解。对同一承诺各自愿意承担多少，仍取决于实际约定。',
        'A traditional link points to possible common ground. The share each person accepts still depends on actual agreements.',
        'Gabungan tradisi memberi ruang untuk sepakat. Bahagian yang dipikul bergantung pada persetujuan sebenar.',
        'மரபு இணைவு ஒற்றுமைக்கு இடமளிக்கலாம். பொறுப்பின் பங்கு உண்மையான உடன்பாட்டைப் பொறுத்தது.',
      ),
      tension: t(
        '日柱之间有牵制。两人重视的事情即使相近，做事的先后也可能不同，不能由此判定感情好坏。',
        'Friction between the day pillars can point to different priorities in practice, even when your aims align. It cannot determine an outcome.',
        'Ketegangan antara tiang hari boleh mencerminkan perbezaan keutamaan walaupun matlamat serupa. Hasil hubungan tidak dapat ditentukan.',
        'நோக்கம் ஒத்திருந்தாலும் நாள் தூண்களின் முரண்பாடு முன்னுரிமை வேறுபாட்டைக் குறிக்கலாம். இது உறவின் முடிவல்ல.',
      ),
      mixed: t(
        '日柱既见合也有牵制。认同同一目标与对执行方式有分歧，可以同时发生。',
        'The day pillars show both connection and friction. An agreed goal can coexist with disagreement over how to reach it.',
        'Tiang hari menunjukkan gabungan dan ketegangan. Matlamat sama boleh disertai perbezaan cara.',
        'நாள் தூண்களில் இணைவும் முரண்பாடும் உள்ளன. இலக்கு ஒன்றாக இருந்தாலும் அணுகுமுறை மாறலாம்.',
      ),
      neutral: t(
        '两根日柱之间没有列出的合、冲、刑、害。十神仍可分别对照，不能把没列出关系理解为疏远。',
        'The listed day links are absent. Each stem can still be read in context. This implies no emotional distance.',
        'Tiada hubungan hari yang disenaraikan. Batang masih boleh dibandingkan. Ini tidak menunjukkan kerenggangan.',
        'பட்டியலிட்ட தொடர்புகள் இல்லை. தண்டுகளை ஒப்பிடலாம். இதனால் உணர்ச்சி விலகலை அறிய முடியாது.',
      ),
    },
    love: t(
      '练习作答 · 希望得到的支持',
      'Your answers · Support wanted',
      'Jawapan · Sokongan yang diingini',
      'பதில்கள் · விரும்பும் ஆதரவு',
    ),
    home: t(
      '练习作答 · 计划有变时的反应',
      'Your answers · When plans change',
      'Jawapan · Apabila rancangan berubah',
      'பதில்கள் · திட்டம் மாறும்போது',
    ),
    requests: {
      listen: t(
        '需要先有机会把话说完。',
        'Room to finish speaking.',
        'Ruang untuk bercakap hingga selesai.',
        'முழுமையாகப் பேச இடம்.',
      ),
      time: t(
        '重视这段时间里对方能专心在场。',
        'Undivided attention matters.',
        'Perhatian penuh penting.',
        'முழுக் கவனம் முக்கியம்.',
      ),
      clarity: t(
        '希望接下来的安排有明确着落。',
        'Knowing what happens next matters.',
        'Kepastian tentang langkah seterusnya penting.',
        'அடுத்த படி தெளிவாக வேண்டும்.',
      ),
      space: t(
        '暂时独处和拒绝沟通是两回事。',
        'Time alone can leave room to reconnect.',
        'Masa sendiri masih membolehkan perbualan disambung.',
        'தனிநேரத்துக்குப் பிறகும் பேசலாம்.',
      ),
      help: t(
        '具体分担一件事，更贴近这项需求。',
        'Sharing a specific task addresses this need.',
        'Berkongsi tugas tertentu menepati keperluan ini.',
        'ஒரு வேலையைப் பகிர்வது உதவும்.',
      ),
    },
    tasks: {
      ideas: t(
        '先保留其他可行的选择。',
        'Keeping alternatives open.',
        'Mengekalkan pilihan lain.',
        'மாற்று வழிகளை வைத்திருத்தல்.',
      ),
      express: t(
        '先让对方知道变化对自己的影响。',
        'Making the impact of the change known.',
        'Menyatakan kesan perubahan itu.',
        'மாற்றத்தின் தாக்கத்தைத் தெரிவித்தல்.',
      ),
      care: t(
        '先确认对方目前的需要。',
        'Finding out what the other person needs.',
        'Memahami keperluan orang lain dahulu.',
        'மற்றவரின் தேவையை முதலில் அறிதல்.',
      ),
      time: t(
        '先把时间确定下来，再安排其他事。',
        'Settling the timing before other details.',
        'Menetapkan masa dahulu.',
        'முதலில் நேரத்தை உறுதி செய்தல்.',
      ),
      listen: t(
        '先弄清楚对方的考虑。',
        'Understanding the other perspective first.',
        'Memahami pertimbangan orang lain dahulu.',
        'மற்றவரின் பார்வையை முதலில் அறிதல்.',
      ),
    },
    affection: {
      open: t(
        '回答未齐，无法比较双方的需要。',
        'Both answers are needed to compare needs.',
        'Perbandingan memerlukan dua jawapan.',
        'ஒப்பிட இரு பதில்களும் தேவை.',
      ),
      same: t(
        '支持方式一致，期待的时机仍可能不同。',
        'You selected the same support, possibly at different times.',
        'Pilihan sokongan sama, masanya mungkin berbeza.',
        'ஒரே ஆதரவை வெவ்வேறு நேரத்தில் விரும்பலாம்.',
      ),
      different: t(
        '双方想得到的支持不同，自己喜欢的方式不一定适合对方。',
        'The support each wants differs. What helps one may not help the other.',
        'Sokongan yang diingini berbeza. Cara sendiri belum tentu sesuai untuk orang lain.',
        'இருவரும் விரும்பும் ஆதரவு மாறுகிறது. ஒருவருக்கு உதவுவது மற்றவருக்கு உதவாமல் இருக்கலாம்.',
      ),
      space: t(
        '一方需要独处，另一方需要回应。约好恢复联系的时间，有助于区分暂时安静与疏远。',
        'One wants space and the other a response. A time to reconnect can make a pause easier to understand.',
        'Seorang mahu ruang, seorang lagi mahu respons. Masa untuk berhubung semula boleh menjelaskan jeda itu.',
        'ஒருவர் தனிநேரத்தையும் மற்றவர் பதிலையும் விரும்புகிறார்கள். மீண்டும் பேசும் நேரம் இடைவெளியைப் புரிந்துகொள்ள உதவலாம்.',
      ),
    },
    routine: {
      open: t(
        '回答未齐，不推测另一方的做法。',
        'An unanswered reaction stays open.',
        'Reaksi yang belum dijawab tidak diandaikan.',
        'தெரியாத பதில் ஊகிக்கப்படவில்லை.',
      ),
      same: t(
        '第一反应相同，后续分工还没有由这道题决定。',
        'The first step matches. Later responsibilities are still open.',
        'Langkah awal sama. Tugas seterusnya belum ditetapkan.',
        'முதல் படி ஒத்துள்ளது. அடுத்த பொறுப்புகள் முடிவாகவில்லை.',
      ),
      different: t(
        '两人先注意到的事情不同。若能同时处理，差异也可能成为分工的依据。',
        'Your first priorities differ. They may suggest tasks that can run in parallel.',
        'Keutamaan awal berbeza. Tugas mungkin boleh dibuat serentak.',
        'முதல் முன்னுரிமைகள் மாறுகின்றன. இரு வேலைகளையும் ஒரே நேரத்தில் செய்யலாம்.',
      ),
    },
    repair: t(
      '两项回答放在一起看',
      'Reading the two answers together',
      'Gabungan dua jawapan',
      'இரு பதில்களையும் சேர்த்துப் பார்த்தல்',
    ),
    fix: {
      open: t(
        '没有作答的部分留空。命盘不能替任何一方回答。',
        'Unanswered items remain open. A chart cannot answer for either person.',
        'Jawapan kosong tidak diisi berdasarkan carta.',
        'ஜாதகம் இருவரின் பதில்களையும் நிரப்பாது.',
      ),
      both: t(
        '两题都选得相同，只说明这次的选择接近，不能推断每次都合拍。',
        'Both choices match in these exercises only.',
        'Kedua-dua pilihan sama dalam latihan ini sahaja.',
        'இந்தப் பயிற்சிகளில் மட்டும் இரு தேர்வுகளும் ஒத்துள்ளன.',
      ),
      needs: t(
        '两人期待的支持一样，处理变化的顺序却不同。先怎么做，不一定就是自己想得到的安慰。',
        'The same support is wanted despite different initial reactions. A first action need not be a request.',
        'Sokongan yang diingini sama walaupun reaksi awal berbeza. Tindakan awal belum tentu permintaan.',
        'முதல் செயல்கள் மாறினாலும் விரும்பும் ஆதரவு ஒன்று. செயல் ஒரு கோரிக்கையாக இருக்க வேண்டியதில்லை.',
      ),
      reaction: t(
        '两人应变的第一步相同，需要的支持却不同。一起解决了事情，仍可能有一方觉得没被理解。',
        'The first step matches but support needs differ. Solving a problem can still leave a need unmet.',
        'Langkah awal sama tetapi keperluan berbeza. Masalah selesai belum tentu keperluan dipenuhi.',
        'முதல் செயல் ஒத்தாலும் தேவைகள் மாறுகின்றன. சிக்கல் தீர்ந்தாலும் தேவை நிறைவேறாமல் இருக்கலாம்.',
      ),
      different: t(
        '处理变化的方式和希望收到的支持都不同。实际分工与情感回应需要分别理解。',
        'Both reactions and support needs differ. Practical roles and emotional support are separate matters.',
        'Reaksi dan sokongan yang diingini berbeza. Tugas dan sokongan emosi perlu difahami berasingan.',
        'செயலும் ஆதரவும் வேறுபடுகின்றன. பொறுப்பையும் உணர்வையும் தனியாகப் புரிவது உதவும்.',
      ),
    },
  };
}

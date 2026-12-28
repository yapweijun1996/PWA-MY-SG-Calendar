import type { Locale } from '../data/repository';
import { tr } from './common';

export function financeLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '两个人的家庭开销与计划',
      'Household spending and plans',
      'Belanja dan rancangan isi rumah',
      'வீட்டுச் செலவும் திட்டங்களும்',
    ),
    intro: t(
      '命盘只用来选话题。正财、偏财是八字里的名称，看不出收入或谁该出钱。以下是对话示例，不预测财运，也不提供理财建议。',
      'The chart offers prompts. Wealth labels cannot tell you what someone earns or who should pay. These are sample conversations, with no forecasts or financial advice.',
      'Carta memberi topik sahaja. Label kekayaan tidak menentukan pendapatan atau siapa perlu membayar. Ini contoh perbualan tanpa ramalan atau nasihat kewangan.',
      'ஜாதகம் பேசுவதற்கான தலைப்பை மட்டும் தருகிறது. செல்வக் குறிகள் வருமானத்தையோ யார் பணம் தர வேண்டும் என்பதையோ கூறுவதில்லை. இவை உரையாடல் உதாரணங்கள். கணிப்போ நிதி ஆலோசனையோ இல்லை.',
    ),
    choose: t('换个说法试试', 'Try a way to start', 'Cuba cara berbual', 'பேசத் தொடங்க ஒரு வழி'),
    daily: {
      name: t('日常开销', 'Daily costs', 'Belanja harian', 'தினச் செலவு'),
      situation: t(
        '一张超市小票里有米、洗衣液，还有各自爱吃的零食。哪些算家用？',
        'One grocery receipt lists rice, detergent and personal snacks. What counts as shared?',
        'Satu resit ada beras, sabun dobi dan snek masing-masing. Mana satu belanja bersama?',
        'ஒரே ரசீதில் அரிசி, சலவைத் தூள், தனித்தனி தின்பண்டங்கள் உள்ளன. எவை பொதுச் செலவு?',
      ),
      ask: t(
        '各挑一件最难归类的东西，说说为什么。',
        'Each pick one item that is hard to classify and explain why.',
        'Pilih satu barang yang sukar dikelaskan dan ceritakan sebabnya.',
        'வகைப்படுத்தக் கடினமான ஒரு பொருளை ஆளுக்கொன்று தேர்ந்தெடுத்துக் காரணம் சொல்லுங்கள்.',
      ),
      partial: t(
        '资料不全也可以聊。你们平常说的“家用”包括哪些东西？',
        'Some chart details are missing. What do you each mean by shared costs?',
        'Carta belum lengkap. Apa maksud belanja bersama bagi setiap orang?',
        'சில விவரங்கள் இல்லை. பொதுச் செலவு என்றால் என்னென்ன சேரும்?',
      ),
      options: [
        [
          t('看谁会用', 'Who uses it?', 'Siapa guna?', 'யார் பயன்படுத்துவது?'),
          t(
            '米是一起吃的。只有我爱吃的饼干，你会放在哪一类？',
            'We both eat the rice. Where would you put the biscuits only I eat?',
            'Kita sama-sama makan nasi. Biskut yang saya saja makan pula masuk kategori mana?',
            'அரிசி இருவருக்கும். நான் மட்டும் சாப்பிடும் பிஸ்கட்டை எந்த வகையில் சேர்ப்பாய்?',
          ),
        ],
        [
          t('看买来做什么', 'What is it for?', 'Untuk apa?', 'எதற்காக?'),
          t(
            '上回买咖啡是为了招待朋友，这次我带去上班。两次都算家用吗？',
            'Last time the coffee was for guests. This time it’s for my desk at work. Are both shared?',
            'Dulu kopi itu untuk tetamu. Kali ini saya bawa ke pejabat. Kedua-duanya belanja bersama?',
            'சென்ற முறை காபி விருந்தினருக்கு. இப்போது என் அலுவலகத்துக்கு. இரண்டும் பொதுச் செலவா?',
          ),
        ],
      ],
      basis: t(
        '用日主对照年、月、时的天干',
        'Day master compared with year, month and hour stems',
        'Tuan hari berbanding batang tahun, bulan dan jam',
        'நாள் அதிபதியுடன் ஆண்டு, மாதம், மணி தண்டுகளின் ஒப்பீடு',
      ),
    },
    goal: {
      name: t('共同目标', 'Shared goals', 'Matlamat bersama', 'பொது இலக்கு'),
      situation: t(
        '两人都想去旅行。一人希望住得近，另一人想多留一天，两样都要就超出原来的计划了。',
        'You want a trip together. Staying close to the sights and adding an extra day would exceed your plan.',
        'Kamu mahu bercuti bersama. Menginap dekat tempat lawatan dan menambah sehari melebihi rancangan asal.',
        'இருவரும் சுற்றுலா செல்ல விரும்புகிறீர்கள். அருகில் தங்குவதும் ஒரு நாள் கூடுதலாக இருப்பதும் சேர்ந்தால் திட்டமிட்ட செலவை மீறும்.',
      ),
      common: t(
        '你们都希望这趟旅行留下什么回忆？',
        'What would you both like to remember about the trip?',
        'Kenangan apa yang kamu berdua mahu bawa pulang?',
        'இந்தப் பயணம் இருவருக்கும் எப்படி நினைவில் இருக்க வேண்டும்?',
      ),
      trade: t(
        '如果只能保留一项，另一项怎么换个方式实现？',
        'If you keep one wish, how else could you meet the other?',
        'Jika kekalkan satu hasrat, apa cara lain memenuhi yang kedua?',
        'ஒன்றைத் தேர்ந்தெடுத்தால் இன்னொன்றை வேறு எப்படிச் செய்யலாம்?',
      ),
      open: t(
        '各说一个最期待的时刻，再听听对方的理由。',
        'Each name a moment you look forward to and hear why it matters.',
        'Masing-masing sebut saat paling ditunggu dan dengar sebabnya.',
        'ஆளுக்கொரு எதிர்பார்ப்பைச் சொல்லி அதன் காரணத்தைக் கேளுங்கள்.',
      ),
      partial: t(
        '日柱未定，先聊聊各自最想保留的安排。',
        'A day pillar is unknown. Which part would each of you keep?',
        'Tiang hari belum pasti. Apa yang masing-masing mahu kekalkan?',
        'நாள் தூண் தெரியவில்லை. இருவரும் எதைத் தக்கவைக்க விரும்புகிறீர்கள்?',
      ),
      options: [
        [
          t('先说期待', 'Share a wish', 'Kongsi hasrat', 'விருப்பம்'),
          t(
            '我想住得近，是想少赶路。你想多留的那一天，最想一起做什么？',
            'I’d like less time in transit. What would you love us to do on that extra day?',
            'Saya nak kurangkan masa di jalan. Apa yang awak mahu kita buat pada hari tambahan itu?',
            'எனக்கு அலைச்சல் குறைய வேண்டும். கூடுதல் நாளில் சேர்ந்து என்ன செய்ய விரும்புகிறாய்?',
          ),
        ],
        [
          t('找个替代办法', 'Explore an alternative', 'Cari pilihan lain', 'மாற்று வழி'),
          t(
            '如果我们少跑一个景点，腾出半天慢慢逛，和多住一天相比，你更喜欢哪种？',
            'How would a free afternoon with one less stop compare with staying another night?',
            'Kalau kurang satu destinasi untuk bersantai setengah hari, awak lebih suka itu atau tambah semalam?',
            'ஒரு இடத்தைக் குறைத்து அரை நாள் ஓய்வாகச் சுற்றலாமா? இன்னொரு இரவு தங்குவது பிடிக்குமா?',
          ),
        ],
      ],
      basis: t('两人的日柱', 'Day pillars', 'Tiang hari', 'நாள் தூண்கள்'),
    },
    family: {
      name: t('家人求助', 'Family requests', 'Bantu keluarga', 'குடும்ப உதவி'),
      situation: t(
        '家人搬家，问你们能否分担运费，也想请人周末帮忙打包。',
        'A relative is moving and asks for help with transport costs and packing this weekend.',
        'Ahli keluarga berpindah dan minta bantuan kos pengangkutan serta mengemas hujung minggu ini.',
        'உறவினர் வீடு மாறுகிறார். வண்டிச் செலவுக்கும் வார இறுதியில் பொருட்களை அடுக்கவும் உதவி கேட்கிறார்.',
      ),
      ask: t(
        '两边家里遇到这类事，平常会怎么开口？',
        'How do your families usually ask for help?',
        'Biasanya bagaimana keluarga masing-masing meminta bantuan?',
        'உங்கள் இரு குடும்பங்களிலும் வழக்கமாக எப்படி உதவி கேட்பார்கள்?',
      ),
      check: t(
        '哪些事可以自己答复，哪些需要两人都点头？',
        'What can you answer alone, and what needs both people to agree?',
        'Apa yang boleh dijawab sendiri dan apa yang perlu dipersetujui bersama?',
        'எதைத் தனியாக முடிவு செய்யலாம்? எதற்கு இருவரின் சம்மதம் தேவை?',
      ),
      partial: t(
        '月柱未定，先听听彼此能腾出的时间。',
        'A month pillar is unknown. Ask how much time each person has.',
        'Tiang bulan belum pasti. Tanya masa yang ada bagi setiap orang.',
        'மாதத் தூண் தெரியவில்லை. இருவருக்கும் எப்போது நேரம் உள்ளது எனக் கேளுங்கள்.',
      ),
      options: [
        [
          t('先问家人', 'Clarify the request', 'Tanya keluarga', 'தேவை'),
          t(
            '这次最缺的是车、运费，还是打包的人手？什么时候要给你答复？',
            'Do you most need a vehicle, help with costs or extra hands? When do you need an answer?',
            'Paling perlukan kenderaan, bantuan kos atau tenaga mengemas? Bila perlu jawapan?',
            'இப்போது வண்டி, செலவுக்கு உதவி, ஆட்கள் இவற்றில் எது முக்கியம்? எப்போது பதில் வேண்டும்?',
          ),
        ],
        [
          t('说清能做什么', 'Explain what’s possible', 'Nyatakan kemampuan', 'செய்ய முடிவது'),
          t(
            '周六上午我能来打包。运费的事我们还得一起商量，周四前回复你，好吗？',
            'I can pack on Saturday morning. We’ll talk about the transport costs and get back to you by Thursday. Does that work?',
            'Sabtu pagi saya boleh bantu mengemas. Kami bincang kos dahulu dan jawab sebelum Khamis, boleh?',
            'சனி காலை பொருட்களை அடுக்க வரலாம். வண்டிச் செலவு பற்றி இருவரும் பேசி வியாழனுக்குள் சொல்கிறோம். சரியா?',
          ),
        ],
      ],
      basis: t('两人的月柱', 'Month pillars', 'Tiang bulan', 'மாதத் தூண்கள்'),
    },
  } as const;
}

import type { Locale } from '../data/repository';
import { tr } from './common';
import type { Emphasis } from './ziweiInsightStars';

type Example = readonly [zh: string, en: string, ms: string, ta: string];

// Illustrations follow natal palace order and the emphasis of the complete
// star combination. They are never used to infer facts about a reader.
const examples: Record<Emphasis, Example>[] = [
  // Life
  {
    lead: [
      '假如班车临时取消，负责这趟出行的你得决定先退票，还是替大家改签。',
      'A bus is cancelled just before a group trip. As organiser, you have to choose between refunds and rebooking.',
      'Bas dibatalkan sebelum rombongan bertolak. Sebagai penganjur, anda perlu memilih antara bayaran balik dengan tempahan baharu.',
      'பயணத்திற்கு முன் பேருந்து ரத்தாகிறது. ஏற்பாட்டாளராகக் கட்டணத்தைத் திரும்பப் பெறுவதா அல்லது மீண்டும் முன்பதிவு செய்வதா என்று முடிவு செய்ய வேண்டும்.',
    ],
    sustain: [
      '想每周上两晚课，原来那两天的家务就得和家人重新分担。',
      'Taking two evening classes a week would mean sharing those evenings’ chores with your family.',
      'Untuk menghadiri kelas dua malam seminggu, kerja rumah pada waktu itu perlu dibahagikan semula bersama keluarga.',
      'வாரத்தில் இரண்டு மாலை வகுப்புகளுக்குச் செல்ல அந்த நேரத்து வீட்டு வேலைகளை வீட்டாருடன் மீண்டும் பகிர வேண்டியிருக்கும்.',
    ],
    agree: [
      '朋友请你一起挑合租的房子，你们正在商量租金上限和看房时间。',
      'A friend invites you to help choose a shared flat. You are discussing the rent limit and when to view it.',
      'Rakan mengajak anda memilih rumah sewa bersama. Anda berdua sedang membincangkan had sewa dan masa untuk melihat rumah.',
      'நண்பர் பகிர்ந்து வாடகைக்கு எடுக்கும் வீட்டைத் தேர்வு செய்ய உங்களை அழைக்கிறார். வாடகை வரம்பையும் வீடு பார்க்கும் நேரத்தையும் பேசுகிறீர்கள்.',
    ],
    adapt: [
      '原本一直上夜课，现在想转去周末班，周六却已排了值班。',
      'You are considering moving from evening classes to a weekend course, but you already have a Saturday shift.',
      'Anda ingin beralih daripada kelas malam kepada kelas hujung minggu, tetapi anda sudah dijadualkan bertugas pada hari Sabtu.',
      'மாலை வகுப்பிலிருந்து வார இறுதி வகுப்புக்கு மாற நினைக்கிறீர்கள். ஆனால் சனிக்கிழமை ஏற்கெனவே வேலை இருக்கிறது.',
    ],
  },
  // Siblings
  {
    lead: [
      '假设聚餐只剩一桌，手足中有人得马上替大家付订金。',
      'Suppose only one table is left and a sibling must pay a deposit now for everyone.',
      'Katakan tinggal satu meja dan salah seorang adik-beradik perlu segera membayar deposit untuk semua.',
      'ஒரே மேசை இருப்பதால் உடன்பிறந்தோரில் ஒருவர் உடனே அனைவருக்கும் முன்பணம் தர வேண்டும் எனக் கொள்வோம்.',
    ],
    sustain: [
      '比如手足这阵子每逢周六都需要有人开车接送。',
      'A sibling might need a lift both ways every Saturday for a while.',
      'Misalnya, adik perlu dihantar dan dijemput setiap Sabtu buat sementara waktu.',
      'உதாரணமாக, சில வாரங்களுக்கு ஒவ்வொரு சனியும் உடன்பிறந்தவரை அழைத்துச் சென்று திரும்பக் கூட்டிவர வேண்டியிருக்கலாம்.',
    ],
    agree: [
      '假如手足一起买家具，正在商量谁出钱、谁跑店。',
      'Suppose siblings are discussing who pays for furniture and who visits the shops.',
      'Katakan adik-beradik sedang berbincang siapa membayar perabot dan siapa pergi ke kedai.',
      'உடன்பிறந்தோர் தளவாடம் வாங்க யார் பணம் தருவது, யார் கடைக்குச் செல்வது எனப் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如手足中有人开始轮班，大家想试着换个时间探望长辈。',
      'Imagine siblings trying new visiting hours with an elder after one starts shift work.',
      'Misalnya, adik-beradik mahu mencuba waktu baharu melawat orang tua selepas seorang mula bekerja syif.',
      'ஒருவர் மாறும் பணி நேரத்தில் வேலை தொடங்கியதால் மூத்தவரைச் சந்திக்கும் நேரத்தை மாற்றிப் பார்க்க உடன்பிறந்தோர் நினைப்பதாகக் கொள்வோம்.',
    ],
  },
  // Spouse
  {
    lead: [
      '假设特价机票快到期，一方得决定要不要先订两张。',
      'Suppose a fare expires in minutes and one partner must decide whether to book for both.',
      'Katakan tambang promosi hampir tamat dan seorang pasangan perlu memutuskan sama ada mahu menempah dua tiket.',
      'சலுகை நேரம் முடியுமுன் இருவருக்கும் சீட்டு எடுப்பதா என ஒருவர் உடனே முடிவு செய்ய வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如一方连续几周晚归，另一方每晚得买菜做饭。',
      'Imagine one partner coming home late for weeks and the other shopping and cooking each night.',
      'Misalnya, seorang pulang lewat selama beberapa minggu dan pasangannya membeli barang serta memasak setiap malam.',
      'ஒருவர் சில வாரங்கள் தாமதமாக வருவதால் துணை தினமும் பொருள் வாங்கிச் சமைப்பதாகக் கொள்வோம்.',
    ],
    agree: [
      '假如两人正在商量，今后每个月要一起参加几次家庭聚餐。',
      'Suppose a couple are discussing how many family meals to attend together each month.',
      'Katakan pasangan berbincang berapa kali sebulan mereka akan makan bersama keluarga.',
      'மாதத்தில் எத்தனை குடும்ப விருந்துகளுக்கு ஒன்றாகச் செல்வது என இருவரும் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如一方换了班次，两人想试着把周五晚餐改成周日早餐。',
      'After a shift change, a couple might try Sunday breakfast instead of Friday dinner.',
      'Selepas syif berubah, pasangan mungkin mahu mencuba sarapan Ahad menggantikan makan malam Jumaat.',
      'பணி நேரம் மாறினால் வெள்ளி இரவு உணவுக்குப் பதிலாக ஞாயிறு காலை உணவில் இருவரும் சந்திக்க முயலலாம்.',
    ],
  },
  // Children
  {
    lead: [
      '假设兴趣班今天截止，家长得决定是否替孩子报名。',
      'Suppose enrolment closes today and a parent must decide whether to sign a child up.',
      'Katakan pendaftaran kelas tamat hari ini dan ibu bapa perlu memutuskan sama ada mahu mendaftarkan anak.',
      'வகுப்புக்கான பதிவு இன்றே முடிவதால் குழந்தையைச் சேர்ப்பதா எனப் பெற்றோர் முடிவெடுக்க வேண்டும் எனக் கொள்வோம்.',
    ],
    sustain: [
      '比如孩子每周上两次兴趣班，每次都得有人接送和等候。',
      'A child might need a lift and someone to wait during a class twice a week.',
      'Misalnya, anak perlu dihantar, ditunggu dan dijemput untuk kelas dua kali seminggu.',
      'உதாரணமாக, வாரம் இருமுறை குழந்தையை வகுப்புக்கு அழைத்துச் சென்று காத்திருந்து கூட்டிவர வேண்டியிருக்கலாம்.',
    ],
    agree: [
      '假如家长和孩子在商量，做功课时哪些步骤要一起看。',
      'Suppose a parent and child are deciding which parts of the homework to review together.',
      'Katakan ibu bapa dan anak berbincang bahagian kerja sekolah yang perlu disemak bersama.',
      'பாடத்தில் எந்தப் பகுதிகளைச் சேர்ந்து பார்க்கலாம் எனப் பெற்றோரும் குழந்தையும் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如书包一向由家长收拾，孩子想试着自己整理。',
      'Imagine a child trying to pack the schoolbag a parent usually packs.',
      'Misalnya, anak mahu mencuba mengemas sendiri beg sekolah yang biasanya diuruskan ibu bapa.',
      'வழக்கமாகப் பெற்றோர் தயாரிக்கும் பள்ளிப்பையை இப்போது குழந்தையே தயாரிக்க விரும்புவதாகக் கொள்வோம்.',
    ],
  },
  // Wealth
  {
    lead: [
      '假设民宿只保留十分钟，同行者中有人得先垫订金。',
      'Suppose a guesthouse holds a room for ten minutes and one traveller must front the deposit.',
      'Katakan bilik inap desa hanya disimpan sepuluh minit dan seorang perlu mendahulukan deposit.',
      'பத்து நிமிடங்கள் மட்டுமே அறையை வைத்திருப்பதால் பயணிகளில் ஒருவர் முன்பணம் தர வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如合用一台打印机，每月得有人买墨盒、记账和收款。',
      'Imagine sharing a printer and someone buying ink, keeping accounts and collecting shares each month.',
      'Misalnya, pencetak dikongsi dan setiap bulan seseorang membeli dakwat, mencatat kos dan mengutip bayaran.',
      'பகிரும் அச்சுப்பொறிக்கு மாதந்தோறும் ஒருவர் மை வாங்கிக் கணக்கெழுதிப் பங்குத்தொகை பெறுவதாகக் கொள்வோம்.',
    ],
    agree: [
      '假如室友想合购冰箱，正在商量各付多少、搬走时归谁。',
      'Suppose housemates are discussing how to split the cost of a fridge and who keeps it later.',
      'Katakan rakan serumah berbincang cara membahagi kos peti sejuk dan siapa yang akan memilikinya nanti.',
      'ஒரே வீட்டில் வசிப்பவர்கள் குளிர்சாதனப் பெட்டியின் செலவையும் பிறகு யார் வைத்துக்கொள்வது என்பதையும் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '为了省下每月的记账费，店主想试着每周自己整理收据。',
      'To save the monthly bookkeeping fee, a shop owner might try sorting receipts each week.',
      'Untuk menjimatkan yuran simpan kira bulanan, pemilik kedai mahu cuba menyusun sendiri resit setiap minggu.',
      'கணக்குப் பராமரிப்புக்கான மாதக் கட்டணத்தை மிச்சப்படுத்த கடைக்காரர் வாரந்தோறும் தாமே ரசீதுகளை ஒழுங்குபடுத்திப் பார்க்க விரும்புகிறார்.',
    ],
  },
  // Health (daily routines only)
  {
    lead: [
      '假设今晚临时要替人接送，得马上挪出一小时。',
      'Suppose a last-minute lift for someone means freeing up an hour tonight.',
      'Katakan seseorang tiba-tiba perlu dijemput dan satu jam perlu dilapangkan malam ini.',
      'இன்றிரவு ஒருவரை அவசரமாக அழைத்து வர ஒரு மணி நேரம் ஒதுக்க வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如每晚帮家里收拾厨房，睡前得固定留出半小时。',
      'Helping clean the kitchen each evening might take half an hour before bed.',
      'Misalnya, membantu mengemas dapur setiap malam mengambil setengah jam sebelum tidur.',
      'உதாரணமாக, தினமும் இரவு சமையலறையைச் சுத்தம் செய்ய உதவத் தூங்குமுன் அரை மணி நேரம் தேவைப்படலாம்.',
    ],
    agree: [
      '假如两人都想早点休息，正在商量晚饭后谁负责收拾。',
      'Suppose two people want an earlier night and are discussing who clears up after dinner.',
      'Katakan dua orang mahu berehat awal dan sedang membincangkan siapa mengemas selepas makan malam.',
      'இருவரும் சீக்கிரம் ஓய்வெடுக்க விரும்பி இரவு உணவுக்குப் பின் யார் சுத்தம் செய்வது எனப் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如平时晚饭后散步，想改到早饭前试一周。',
      'Imagine moving the usual after-dinner walk to before breakfast for a trial week.',
      'Misalnya, seseorang mahu cuba berjalan sebelum sarapan selama seminggu dan bukannya selepas makan malam.',
      'உதாரணமாக, இரவு உணவுக்குப் பின் நடக்கும் வழக்கத்தை ஒரு வாரம் காலை உணவுக்கு முன் மாற்றிப் பார்க்கலாம்.',
    ],
  },
  // Travel
  {
    lead: [
      '假设刚到新团队就有人请假，今天得替大家重排班次。',
      'Imagine joining a team and having to revise the rota today because someone is away.',
      'Katakan baru menyertai pasukan dan perlu segera menyusun semula syif hari ini kerana seorang bercuti.',
      'புதிய குழுவில் ஒருவர் விடுப்பில் இருப்பதால் இன்றே அனைவரின் பணி நேரத்தையும் மாற்ற வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如每周陪人去外地办事，来回都得转车和等候。',
      'Imagine accompanying someone out of town weekly, with transfers and waits both ways.',
      'Misalnya, setiap minggu perlu menemani seseorang ke luar bandar, bertukar kenderaan dan menunggu pergi balik.',
      'உதாரணமாக, வாரந்தோறும் ஒருவருடன் வெளியூர் சென்று இருவழியிலும் வண்டி மாறிக் காத்திருக்க வேண்டியிருக்கலாம்.',
    ],
    agree: [
      '假如第一次和新伙伴出行，大家正在商量集合和出发时间。',
      'Suppose a group planning its first outing is discussing when to meet and when to leave.',
      'Katakan kumpulan baharu sedang berbincang waktu berkumpul dan bertolak untuk perjalanan pertama.',
      'புதிய குழு முதல் பயணத்திற்கு எப்போது கூடுவது, எப்போது புறப்படுவது எனப் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如活动一直在老地方办，这次想试着换个场地。',
      'Imagine trying a new venue for an event always held at the same place.',
      'Misalnya, penganjur mahu mencuba tempat baharu bagi acara yang biasanya diadakan di lokasi yang sama.',
      'வழக்கமாக ஒரே இடத்தில் நடக்கும் நிகழ்ச்சியை இம்முறை புதிய இடத்தில் நடத்திப் பார்ப்பதாகக் கொள்வோம்.',
    ],
  },
  // Friends
  {
    lead: [
      '假设球赛报名今晚截止，队长得决定要不要替朋友留位。',
      'Suppose registration closes tonight and the captain must decide whether to reserve a place for a friend.',
      'Katakan pendaftaran perlawanan tamat malam ini dan kapten perlu memutuskan sama ada mahu menyimpan tempat untuk rakan.',
      'போட்டிப் பதிவு இன்றிரவு முடிவதால் நண்பருக்கு இடம் வைப்பதா என அணி தலைவர் முடிவெடுக்க வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如朋友每月出差几天，想请人定时上门喂猫。',
      'A friend who travels for work every month might need regular visits to feed a cat.',
      'Misalnya, rakan yang bertugas di luar beberapa hari sebulan memerlukan bantuan memberi kucing makan di rumah.',
      'மாதந்தோறும் சில நாட்கள் வெளியூர் செல்லும் நண்பரின் பூனைக்கு வீட்டில் நேரத்துக்கு உணவளிக்க உதவி தேவைப்படலாம்.',
    ],
    agree: [
      '假如朋友要搬家，两人正在商量谁装箱、谁借车。',
      'Suppose two friends are discussing who will pack and who will borrow a vehicle for a move.',
      'Katakan dua rakan berbincang siapa akan mengemas dan siapa akan meminjam kenderaan untuk berpindah.',
      'வீடு மாறுவதற்கு யார் பொருட்களை அடுக்குவது, யார் வண்டி இரவல் வாங்குவது என நண்பர்கள் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如原来每月聚会都由一个人张罗，朋友们想试着轮流办。',
      'Friends might try taking turns organising a monthly gathering usually arranged by one person.',
      'Rakan-rakan mungkin mahu bergilir mengurus perjumpaan bulanan yang biasanya diurus seorang sahaja.',
      'ஒருவரே ஏற்பாடு செய்யும் மாதச் சந்திப்பை நண்பர்கள் மாறி மாறி நடத்திப் பார்க்க விரும்புவதாகக் கொள்வோம்.',
    ],
  },
  // Career
  {
    lead: [
      '假设客户临时要求提前交付，今天就得决定能否调人手。',
      'Suppose a client asks for earlier delivery and the team must decide today whether to reassign staff.',
      'Katakan pelanggan meminta serahan lebih awal dan pasukan perlu memutuskan hari ini sama ada boleh mengubah tugasan staf.',
      'வாடிக்கையாளர் முன்னதாகத் தரச் சொன்னால் பணியாளர்களை மாற்ற முடியுமா என இன்றே முடிவு செய்ய வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如网站改版上线后，每周还得有人答疑、修错和交接。',
      'A redesigned website might need someone each week to answer questions, fix errors and hand over work.',
      'Misalnya, selepas laman baharu dilancarkan, setiap minggu ada tugas menjawab soalan, membetulkan ralat dan menyerahkan kerja.',
      'மாற்றிய இணையதளத்தை வெளியிட்ட பிறகு வாரந்தோறும் ஒருவர் கேள்விகளுக்குப் பதிலளிக்கவும் பிழைகளைத் திருத்திப் பணியை ஒப்படைக்கவும் வேண்டியிருக்கலாம்.',
    ],
    agree: [
      '假如作者和编辑正在商量，稿件改到什么程度才算交付。',
      'Suppose a writer and editor are discussing how much revision a draft needs before acceptance.',
      'Katakan penulis dan penyunting berbincang sejauh mana draf mesti disemak sebelum diterima.',
      'வரைவை ஏற்க எந்த அளவு திருத்த வேண்டும் என எழுத்தாளரும் பதிப்பாசிரியரும் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如团队想试用新系统替代旧表格，本周报表仍要按时交。',
      'Imagine trying a new system in place of spreadsheets with this week’s reports still due.',
      'Misalnya, pasukan mahu mencuba sistem baharu menggantikan hamparan lama sementara laporan minggu ini masih perlu dihantar tepat waktu.',
      'பழைய அட்டவணைக்குப் பதில் புதிய முறையை முயன்றாலும் இவ்வார அறிக்கைகளை நேரத்தில் தர வேண்டும் எனக் கொள்வோம்.',
    ],
  },
  // Home
  {
    lead: [
      '假设客厅的桌子坏了，今晚有客人，得赶紧决定怎么换。',
      'Imagine a broken table in the lounge and a decision about a replacement before guests arrive tonight.',
      'Katakan meja ruang tamu rosak dan perlu segera diputuskan cara menggantinya sebelum tetamu tiba malam ini.',
      'வரவேற்பறை மேசை உடைந்து இன்றிரவு விருந்தினர் வருமுன் மாற்று ஏற்பாடு செய்ய வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如阳台种了一排花，每天都得有人浇水、清扫。',
      'Imagine a row of balcony plants needing daily watering and sweeping up.',
      'Misalnya, bunga di balkoni memerlukan seseorang menyiram dan menyapu setiap hari.',
      'உதாரணமாக, மாடியில் பூச்செடிகளுக்கு தினமும் ஒருவர் நீர் ஊற்றிச் சுத்தம் செய்ய வேண்டியிருக்கலாம்.',
    ],
    agree: [
      '假如同住的人正在商量，客厅什么时候开视频会、什么时候看电视。',
      'Suppose housemates are agreeing on times for video calls and TV in the lounge.',
      'Katakan penghuni rumah berbincang waktu untuk panggilan video dan menonton TV di ruang tamu.',
      'வரவேற்பறையில் எப்போது காணொலிக் கூட்டம் நடத்துவது, எப்போது தொலைக்காட்சி பார்ப்பது என வீட்டார் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如原来只用来吃饭的桌子，白天想试着兼作办公桌。',
      'Imagine trying to use the dining table as a desk during the day as well.',
      'Misalnya, seseorang mahu cuba menggunakan meja makan sebagai meja kerja pada waktu siang.',
      'வழக்கமாக உணவுக்கு மட்டும் பயன்படும் மேசையைப் பகலில் வேலைக்கும் பயன்படுத்திப் பார்ப்பதாகக் கொள்வோம்.',
    ],
  },
  // Leisure
  {
    lead: [
      '假设临时有人请你代班，得马上决定能让出多少周日的空闲。',
      'Suppose a last-minute request for cover means deciding now how much of Sunday to give up.',
      'Katakan diminta menggantikan syif secara tiba-tiba dan perlu segera memutuskan berapa lama masa lapang Ahad boleh diberikan.',
      'திடீரென மாற்றுப் பணிக்கு அழைத்தால் ஞாயிறு ஓய்வில் எவ்வளவு நேரம் தரலாம் என உடனே முடிவெடுக்க வேண்டுமெனக் கொள்வோம்.',
    ],
    sustain: [
      '比如打算每周画画，光是摆好画具、收拾场地就得花半小时。',
      'Imagine painting weekly, with half an hour just to set up and put everything away.',
      'Misalnya, untuk melukis setiap minggu, menyediakan dan mengemas alat sahaja mengambil setengah jam.',
      'உதாரணமாக, வாரந்தோறும் ஓவியம் வரையப் பொருட்களை எடுத்து வைக்கவும் திரும்ப அடுக்கவும் மட்டும் அரை மணி நேரம் ஆகலாம்.',
    ],
    agree: [
      '假如朋友们在商量周末去聚会，还是一起安静地散步。',
      'Suppose friends are discussing a weekend party or a quiet walk together.',
      'Katakan rakan-rakan berbincang sama ada mahu ke majlis atau berjalan santai bersama hujung minggu ini.',
      'வார இறுதியில் விருந்துக்குச் செல்வதா அமைதியாகச் சேர்ந்து நடப்பதா என நண்பர்கள் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如周末一向排满活动，想试着空出半天在家看书。',
      'Imagine leaving half a day for reading at home instead of filling the whole weekend with activities.',
      'Misalnya, hujung minggu biasanya padat dan kini mahu cuba meluangkan setengah hari membaca di rumah.',
      'வழக்கமாக நிகழ்ச்சிகள் நிறைந்த வார இறுதியில் அரை நாள் வீட்டில் படிக்க ஒதுக்கிப் பார்ப்பதாகக் கொள்வோம்.',
    ],
  },
  // Parents
  {
    lead: [
      '假设长辈推荐的住处今天就要答复，家人得决定是否先付订金。',
      'Suppose a home suggested by an elder needs an answer today and the family must decide about a deposit.',
      'Katakan rumah yang dicadangkan orang tua memerlukan jawapan hari ini dan keluarga perlu memutuskan soal deposit.',
      'மூத்தவர் பரிந்துரைத்த வீட்டுக்கு இன்றே பதில் தர வேண்டியதால் குடும்பம் முன்பணம் தருவதா என முடிவெடுப்பதாகக் கொள்வோம்.',
    ],
    sustain: [
      '比如长辈每月要办一次手续，得有人陪同、提前备好材料。',
      'An elder might need help each month preparing paperwork and attending an appointment.',
      'Misalnya, orang tua memerlukan bantuan menyediakan dokumen dan teman untuk urusan bulanan.',
      'உதாரணமாக, மாதந்தோறும் மூத்தவருக்கு ஆவணங்களைத் தயாரித்து உடன் செல்ல ஒருவர் தேவைப்படலாம்.',
    ],
    agree: [
      '假如长辈提议全家出游，大家正在商量哪天请假、谁订票。',
      'Suppose an elder suggests a family trip and everyone is discussing leave dates and who will book.',
      'Katakan orang tua mencadangkan percutian keluarga dan semua berbincang tentang tarikh cuti serta siapa akan menempah tiket.',
      'மூத்தவர் குடும்பப் பயணம் பரிந்துரைக்க, எப்போது விடுப்பு எடுப்பது, யார் பதிவு செய்வது என அனைவரும் பேசுவதாகக் கொள்வோம்.',
    ],
    adapt: [
      '比如过节一向陪长辈吃晚饭，今年想试着改成午餐。',
      'Imagine trying lunch this year instead of the usual festive dinner with family elders.',
      'Misalnya, keluarga mahu mencuba makan tengah hari bersama orang tua menggantikan makan malam perayaan.',
      'மூத்தவர்களுடன் வழக்கமாகச் சாப்பிடும் பண்டிகை இரவு உணவை இவ்வாண்டு மதியத்துக்கு மாற்றிப் பார்ப்பதாகக் கொள்வோம்.',
    ],
  },
];

export function everydayExample(locale: Locale, palace: number, emphasis: Emphasis) {
  const example = examples[palace]?.[emphasis];
  return example ? tr(locale, ...example) : null;
}

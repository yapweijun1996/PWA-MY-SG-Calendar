// Malay wording for the BaZi reading. Same meaning as words.zh.ts; not yet reviewed by a practitioner or native editor.
import type { Words } from './words.zh';

const stems = [
  'Jia 甲',
  'Yi 乙',
  'Bing 丙',
  'Ding 丁',
  'Wu 戊',
  'Ji 己',
  'Geng 庚',
  'Xin 辛',
  'Ren 壬',
  'Gui 癸',
];
const branches = [
  'Zi 子',
  'Chou 丑',
  'Yin 寅',
  'Mao 卯',
  'Chen 辰',
  'Si 巳',
  'Wu 午',
  'Wei 未',
  'Shen 申',
  'You 酉',
  'Xu 戌',
  'Hai 亥',
];
const seats = ['tiang tahun', 'tiang bulan', 'tiang hari', 'tiang jam'];
const elements = ['Kayu', 'Api', 'Tanah', 'Logam', 'Air'];
const gods = [
  'Rakan Sebaya 比肩',
  'Perebut Kekayaan 劫财',
  'Dewa Makanan 食神',
  'Pencabar Pegawai 伤官',
  'Kekayaan Tidak Langsung 偏财',
  'Kekayaan Langsung 正财',
  'Tujuh Pembunuhan 七杀',
  'Pegawai Langsung 正官',
  'Sokongan Tidak Langsung 偏印',
  'Sokongan Langsung 正印',
];
const themes = [
  'Kawan dan pesaing',
  'Idea dan luahan',
  'Wang dan sumber',
  'Kerja dan tanggungjawab',
  'Belajar dan sokongan',
];
const places = [
  'asal-usul dan orang tua',
  'suasana kerja dan rumah',
  'anda dan orang paling rapat',
  'anak dan rancangan jangka panjang',
];
const both = (list: string[]) =>
  list.length > 1 ? `${list.slice(0, -1).join(', ')} dan ${list.at(-1)}` : (list[0] ?? '');
const month = new Intl.DateTimeFormat('ms', { month: 'long', timeZone: 'UTC' });
const link = {
  clash: 'bertembung dengan',
  harm: 'mengganggu',
  combine: 'berpasangan dengan',
  none: 'tiada pertembungan, pasangan atau gangguan dengan',
};

export const ms: Words = {
  lang: 'ms',
  stem: (i) => stems[i]!,
  branch: (i) => branches[i]!,
  pair: (s, b) =>
    `${stems[s]!.slice(0, -2)} ${branches[b]!.slice(0, -2)} ${stems[s]!.slice(-1)}${branches[b]!.slice(-1)}`,
  seats,
  shortSeats: ['Tahun', 'Bulan', 'Hari', 'Jam'],
  elements,
  gods,
  themes,
  shortThemes: ['Kawan', 'Idea', 'Wang', 'Kerja', 'Belajar'],
  animals: [
    'Tikus',
    'Lembu',
    'Harimau',
    'Arnab',
    'Naga',
    'Ular',
    'Kuda',
    'Kambing',
    'Monyet',
    'Ayam',
    'Anjing',
    'Babi',
  ],
  list: both,
  monthName: (m, next) =>
    `${month.format(new Date(Date.UTC(2000, m - 1, 1)))}${next ? ' tahun berikutnya' : ''}`,

  nature: [
    [
      'Anda seperti pokok besar: sekali memilih arah, anda terus tumbuh ke situ',
      'Anda berprinsip dan menepati janji. Untuk mengubah fikiran anda, orang perlu tunjukkan sebabnya.',
    ],
    [
      'Anda seperti pokok menjalar: lembut, tetapi susah putus',
      'Anda pandai mencari ruang dan menumpang kekuatan. Nampak mudah, tetapi hati anda tetap berpegang.',
    ],
    [
      'Anda seperti matahari: kehangatan anda susah disembunyikan',
      'Anda terus terang, murah hati dan suka memeriahkan suasana. Anda lebih terasa apabila tidak dipedulikan.',
    ],
    [
      'Anda seperti lampu: tenang, tetapi nampak perkara kecil',
      'Anda perasan apa yang orang lain terlepas. Orang yang anda sayang tidak ramai, tetapi sayang anda dalam.',
    ],
    [
      'Anda seperti gunung: teguh dan susah digerakkan',
      'Orang mencari anda apabila mereka panik. Anda tidak tergesa-gesa, tetapi keputusan anda susah berubah.',
    ],
    [
      'Anda seperti sawah: boleh menerima hampir semuanya',
      'Anda pandai menjaga orang dan mengatur kerja. Apabila terlalu banyak, anda ingat diri sendiri paling akhir.',
    ],
    [
      'Anda seperti pisau: tajam kerana diasah',
      'Anda mahukan keadilan dan bercakap terus terang. Lebih susah tugas itu, lebih bersemangat anda.',
    ],
    [
      'Anda seperti barang kemas: halus dan tidak suka dilayan sembarangan',
      'Anda peka terhadap mutu dan budi bahasa. Satu kata orang boleh lama tinggal dalam ingatan anda.',
    ],
    [
      'Anda seperti sungai besar: sentiasa bergerak',
      'Fikiran anda pantas dan mahu mencuba semuanya. Membuat perkara yang sama selamanya membuat anda bosan.',
    ],
    [
      'Anda seperti hujan: tenang, tetapi meresap ke mana-mana',
      'Anda peka dan cepat merasai suasana. Apa yang anda fikir jauh lebih banyak daripada yang anda cakap.',
    ],
  ],
  followType: [
    'Anda maju dengan menyertai apa yang sudah berjaya',
    'Kerja yang sedang berjalan baik, anda cepat kuasai.',
  ],
  followPeriod: {
    0: [
      'Persaingan bertambah',
      'Makin ramai buat kerja yang sama, makin kecil bahagian anda.',
      'Tentukan pembahagian dari awal.',
    ],
    4: [
      'Terlalu banyak nasihat',
      'Nasihat yang bercanggah boleh membuat anda terlepas peluang.',
      'Makin banyak pendapat, makin sukar anda membuat keputusan.',
    ],
  },
  followReason: 'Anda cepat menangkap cara orang di sekeliling bekerja.',
  ground: {
    follow:
      'Anda lebih maju bila ikut arus. Di tempat yang sesuai, dengan orang yang serasi, anda berkembang. Bergerak sendiri lebih susah.',
    ownRoots:
      'Asas anda kukuh dan anda jarang memerlukan persetujuan orang. Yang susah ialah mendengar pendapat lain.',
    ownLight: 'Anda bersemangat, tetapi anda pergi lebih jauh apabila ada orang berdiri bersama anda.',
    outRoots:
      'Banyak yang diminta daripada anda, dan anda mampu menanggungnya. Orang sangka mudah kerana anda tidak bersuara.',
    outLight: 'Anda pandai menyesuaikan diri. Risikonya, lama-lama anda lupa apa yang anda sendiri mahu.',
    carried: 'Anda teguh kerana orang di sekeliling. Tanpa mereka, anda cepat rasa kehilangan.',
    loaded: 'Anda tahan lasak, tetapi beban anda lebih banyak daripada orang lain. Serahkan sebahagiannya.',
  },
  coreWhy: (me, el, command, own, roots) =>
    `Tuan hari anda ialah ${me}, unsur ${el}. Bulan lahir anda dipimpin oleh ${command}, yang ${own ? 'menyokong anda' : 'tidak menyokong anda secara langsung'}. ${
      roots.length
        ? `Unsur anda sendiri tersembunyi dalam ${both(roots)}. Ini dipanggil mempunyai akar, jadi anda ${roots.length > 1 ? 'mampu berdiri teguh sendiri' : 'ada sedikit asas'}.`
        : 'Tiada tiang yang menyimpan unsur anda sendiri, jadi keadaan dan orang sekeliling lebih penting bagi anda.'
    }`,

  outer: [
    'Berpendirian dan jarang meminta tolong',
    'Murah hati, setia kawan dan suka bersaing',
    'Mudah mesra, menyeronokkan dan tidak tergesa-gesa',
    'Bijak, lantang dan tidak mudah mengalah',
    'Murah hati, fleksibel dan cepat nampak peluang',
    'Praktikal, boleh dipercayai dan teliti dengan kira-kira',
    'Tegas, pantas dan jangan dicabar',
    'Tenang, beradab dan meyakinkan',
    'Sedikit misteri, dengan idea yang luar biasa',
    'Lembut, sabar dan pandai menjaga orang',
  ],
  inner: [
    'Anda perlukan ruang sendiri. Orang paling rapat pun tidak boleh membuat keputusan untuk anda.',
    'Anda sebenarnya kisah tentang menang dan tidak suka dikalahkan oleh orang terdekat.',
    'Anda mahu hidup selesa. Makan sedap dan berbual mesra sudah cukup.',
    'Anda mengharapkan banyak daripada orang rapat. Kalau ada yang tidak kena, anda mesti menegur.',
    'Anda suka kepelbagaian. Hidup yang terlalu tetap membuat anda mahu keluar.',
    'Anda perlukan kestabilan. Hati anda tenang apabila wang dan kehidupan sudah teratur.',
    'Anda tegas dengan diri sendiri. Di rumah pun fikiran anda masih berlari.',
    'Anda memandang berat pada janji. Janji yang tidak ditepati akan terus bermain di fikiran.',
    'Anda kerap perlu bersendirian. Apabila terlalu banyak berfikir, orang susah mendekati anda.',
    'Anda perlu difahami. Itu lebih penting bagi anda daripada dibantu.',
  ],
  faceSame: 'Luar dan dalam anda hampir sama. Apa yang orang nampak, lebih kurang itulah anda.',
  faceApart:
    'Orang yang baru kenal dan orang yang tinggal bersama anda mungkin menggambarkan dua orang berbeza.',
  faceWhy: (top, g1, branch, main, g2) =>
    `Bahagian atas tiang bulan anda, ${top}, ialah ${g1} dan paling mudah dilihat orang. Cabang hari anda, ${branch}, dipimpin oleh ${main}, iaitu ${g2}, dan melambangkan sisi peribadi anda.`,

  pull: {
    '01': [
      'Mahu bersama orang ramai, tetapi mahu jalan sendiri',
      'Anda suka berteman dan mahu menghasilkan sesuatu sendiri. Menyimpan idea demi orang lain lama-lama meletihkan anda.',
      'Sebut idea anda dahulu, kemudian tanya siapa mahu ikut.',
    ],
    '02': [
      'Setia kawan, tetapi realistik juga',
      'Anda murah hati tetapi tetap mengira. Kalau orang mengambil kesempatan, anda diam dan ingat.',
      'Terangkan hal wang dan tugas dari awal.',
    ],
    '03': [
      'Mahu bebas, tetapi tidak sanggup melepaskan tanggungjawab',
      'Anda tidak suka dikawal. Namun apabila tugas diserahkan, anda buat sebaik mungkin. Lama-lama anda rasa semua orang bergantung pada anda.',
      'Sebelum menerima tugas, tanya bahagian mana yang boleh anda putuskan.',
    ],
    '04': [
      'Berdikari, tetapi perlukan sokongan',
      'Anda biasa menanggung sendiri, tetapi hanya lega apabila ada sokongan. Kalau tidak dicakap, orang tidak tahu.',
      'Katakan “saya perlukan bantuan”, jangan tunggu orang meneka.',
    ],
    '12': [
      'Mahu buat apa yang disukai, dan mahu hasilnya',
      'Anda banyak idea dan memikirkan hasilnya. Susah untuk terus tanpa pulangan.',
      'Tetapkan satu matlamat kecil supaya kemajuan nampak.',
    ],
    '13': [
      'Mahu bersuara tanpa melanggar peraturan',
      'Anda nampak apa yang tidak munasabah tetapi tidak mahu suasana tegang. Kalau lama dipendam, ia meletup.',
      'Tegur perkara kecil lebih awal, satu demi satu.',
    ],
    '14': [
      'Berfikir dalam dan pandai menerangkan',
      'Anda cepat belajar dan pandai bercakap. Tetapi anda terus belajar dan membaiki tanpa menunjukkannya.',
      'Tunjukkan kepada orang apabila sudah siap 70%.',
    ],
    '23': [
      'Mahu hasil, dan mahu bertanggungjawab',
      'Anda mahu buat dengan baik dan melihat hasilnya. Orang anggap anda cekap, tetapi anda jarang berehat.',
      'Simpan setengah hari seminggu tanpa kerja dan kira-kira.',
    ],
    '24': [
      'Mahu stabil, dan mahu belajar lagi',
      'Anda mahu bersedia dahulu, tetapi bimbang peluang terlepas.',
      'Tetapkan tarikh akhir untuk persediaan.',
    ],
    '34': [
      'Boleh diharap, tetapi kerap menunggu arahan',
      'Anda memahami peraturan dahulu, kemudian membuatnya dengan baik. Tetapi anda cenderung menunggu orang lain bersuara.',
      'Kalau nampak cara lebih baik, cuba satu langkah kecil, kemudian tanya.',
    ],
  },
  share: (t, n) => `“${t}” ialah ${n}%`,
  pullWhy: (a, b) =>
    `Dalam carta anda, ${a} dan ${b}. Dua bahagian ini paling kuat, jadi mudah saling menarik.`,

  stress: [
    [
      'Anda bertahan dahulu, kemudian naik marah',
      'Yang membuat anda marah selalunya bukan perkara itu, tetapi rasa tiada orang menyebelahi anda.',
    ],
    [
      'Anda bercakap lebih banyak dan lebih tajam',
      'Anda sering menyesal kemudian, walaupun kebanyakannya benar.',
    ],
    ['Anda mahu memegang semuanya', 'Wang, masa dan butiran: anda lega selepas menyemak semuanya sendiri.'],
    [
      'Anda buat lebih banyak dan cakap lebih sedikit',
      'Orang sangka anda tiada masalah, lalu menambah lagi.',
    ],
    [
      'Anda menyendiri untuk berfikir',
      'Anda diam sehingga jelas, dan orang mungkin sangka anda tidak kisah.',
    ],
  ],
  ease: {
    follow: [
      'Tukar suasana dan anda lebih mudah bertenang.',
      'Membuat semuanya sendiri paling meletihkan anda.',
    ],
    strong: [
      'Bergerak, hasilkan sesuatu, berbual dengan orang. Anda cepat pulih apabila tenaga disalurkan.',
      'Sokongan dalam carta anda banyak, jadi tradisi mencadangkan supaya tenaga digunakan.',
    ],
    weak: [
      'Tidur cukup dahulu, kemudian cari orang yang dipercayai. Pulihkan tenaga sebelum membuat keputusan.',
      'Sokongan dalam carta anda sedikit, jadi tradisi mencadangkan supaya anda mendapat sokongan dahulu.',
    ],
    even: [
      'Berhenti sejenak dan buat dua longgokan: yang benar-benar perlukan anda, dan yang orang lain boleh buat.',
      'Sokongan dan tekanan dalam carta anda hampir sama, jadi utamakan yang penting.',
    ],
  },
  stressWhy: (a, ease) =>
    `Dalam carta anda, ${a}. Ini bahagian terkuat anda, jadi inilah yang anda gunakan semasa tertekan. ${ease}`,
  blind: [
    [
      'Anda tidak biasa berbincang',
      'Bertanya kepada orang bukan tindakan pertama anda. Apabila mahu bertanya, anda sudah letih.',
      'Berbual sepuluh minit dengan seseorang sebelum bertindak.',
    ],
    [
      'Anda menyimpan isi hati',
      'Anda sangka orang boleh nampak, tetapi mereka tidak tahu. Banyak salah faham bermula di sini.',
      'Akhiri perbualan dengan “sebenarnya saya fikir…”.',
    ],
    [
      'Anda lupa mengira untuk diri sendiri',
      'Anda memikirkan kos paling akhir. Anda mampu mencari wang, cuma tidak merancang untuk diri dahulu.',
      'Tanya berapa wang dan masa diperlukan sebelum bersetuju.',
    ],
    [
      'Terlalu banyak peraturan membuat anda mahu lari',
      'Anda mahukan kebebasan. Akibatnya, ada kerja yang tertangguh.',
      'Untuk perkara penting, tetapkan tarikh bersama seseorang.',
    ],
    [
      'Anda tidak biasa meminta bantuan',
      'Anda lebih rela mencuba sendiri. Satu soalan boleh menjimatkan jalan yang jauh.',
      'Apabila belajar perkara baharu, cari orang yang pernah membuatnya.',
    ],
  ],
  blindWhy: (a) =>
    `Dalam carta anda, ${a}. Ini bahagian paling kecil. Bukan bermakna anda tidak mampu, cuma anda tidak memikirkannya dahulu.`,

  types: [
    [
      'jenis berdikari',
      'Anda berdiri di atas kaki sendiri. Apa pun yang keluarga beri, akhirnya anda memilih jalan sendiri.',
      'Berhati-hati supaya tidak membuat semuanya seorang diri.',
    ],
    [
      'jenis berani',
      'Anda berani mencuba dan bersaing. Pesaing memberi anda tenaga.',
      'Berhati-hati supaya wang dan persahabatan tidak dipertaruhkan kerana terburu-buru.',
    ],
    [
      'jenis murah rezeki',
      'Anda hidup dengan kemahiran, kata-kata dan hubungan baik tanpa perlu terlalu berebut.',
      'Berhati-hati supaya tidak terlalu selesa sehingga bakat tersimpan.',
    ],
    [
      'jenis berbakat',
      'Pantas, lantang dan kreatif, anda mengubah yang lama menjadi baharu.',
      'Berhati-hati supaya tidak menyinggung orang, terutama orang atasan.',
    ],
    [
      'jenis pencari peluang',
      'Kenalan anda ramai dan anda mendapat hasil di tempat yang orang tidak perasan.',
      'Berhati-hati supaya tidak membuat terlalu banyak perkara serentak.',
    ],
    [
      'jenis pembina yang tekun',
      'Usaha anda membuahkan hasil, dan makin lama makin kukuh.',
      'Berhati-hati supaya tidak terlalu berjimat dan takut bertindak.',
    ],
    [
      'jenis pemikul beban besar',
      'Lebih besar tekanan, lebih jelas kebolehan anda.',
      'Berhati-hati supaya tidak terlalu keras pada diri dan orang sekeliling.',
    ],
    [
      'jenis bertanggungjawab',
      'Teratur dan boleh dipercayai, anda sesuai membina kedudukan perlahan-lahan.',
      'Berhati-hati supaya tidak hidup demi harapan orang lain sahaja.',
    ],
    [
      'jenis pakar',
      'Idea anda luar biasa. Apabila mendalami sesuatu, orang susah mengejar.',
      'Berhati-hati supaya tidak terlalu banyak berfikir dan mengurung diri.',
    ],
    [
      'jenis yang disokong',
      'Anda mudah belajar dan kerap bertemu orang yang sudi mengajar.',
      'Berhati-hati supaya tidak terlalu bergantung dan menangguhkan keputusan sendiri.',
    ],
  ],
  typeName: (g, peer) =>
    peer
      ? {
          salary: 'corak Kemakmuran 建禄格',
          blade: 'corak Bilah Bulan 月刃格',
          peer: 'corak Rakan Bulan 月劫格',
        }[peer]
      : `corak ${gods[g]!.slice(0, -3)} ${gods[g]!.slice(-2)}格`,
  typeRival: (level) => ` (ada pengamal menganggapnya ${level})`,
  helpRival: (mine, other, els) =>
    `Pengamal membaca carta anda dengan dua cara. Yang menganggapnya ${other} memilih ${both(els)}. Halaman ini kekal dengan ${mine}.`,
  typeTitle: (_name, title) => `${title[0]!.toUpperCase()}${title.slice(1)}`,
  levels: { follow: 'ikut arus', strong: 'kuat', weak: 'lembut', even: 'seimbang' },
  typeLine: (me, el, level, name) => `Tuan hari ${me} ${el}, ${level}, ${name}`,
  typeWhy: (branch, stem, shown, g, name) =>
    `Jenis carta bermula daripada bulan lahir. Dalam ${branch}, ${shown ? `${stem} juga muncul di atas satu tiang` : `${stem} memimpin`}. Bagi anda ia ialah ${g}, jadi dipilih ${name}.`,
  levelWhy: (side, level, firm) =>
    level === 'follow'
      ? `Anda sesuai ikut arus. Sokongan berjumlah ${side}%. Cabang hari dan jam tiada akar. Ada pengamal yang membacanya secara terbalik.`
      : `Kira-kira ${side}% carta menyokong anda. Berdasarkan peratusan ini dan akar pada cabang hari atau jam, carta ini ${ms.levels[level]}. ${firm ? 'Kaedah bulan yang lebih ketat juga memberi hasil yang sama.' : 'Ada pengamal yang menilainya sebaliknya.'}`,

  work: [
    [
      'Kerja dengan bidang sendiri yang jelas sesuai untuk anda',
      'Pergeseran bermula apabila tidak jelas siapa yang memutuskan.',
    ],
    [
      'Kerja pantas, bersaing dan banyak bergerak sesuai untuk anda',
      'Apa yang diterima demi kawan boleh menjadi beban.',
    ],
    [
      'Kerja yang dibina dengan kemahiran, khidmat atau kandungan sesuai untuk anda',
      'Tempat yang terlalu tergesa-gesa menghilangkan seri kerja anda.',
    ],
    [
      'Kerja kreatif yang perlukan pembaharuan dan suara sesuai untuk anda',
      'Susah bagi anda apabila bos hanya mahu anda menurut.',
    ],
    [
      'Kerja yang pelbagai, mencari pelanggan dan sumber, sesuai untuk anda',
      'Apabila peluang terlalu banyak, anda mungkin hanya memulakan semuanya.',
    ],
    [
      'Kerja teliti, dipercayai dan jangka panjang sesuai untuk anda',
      'Kerana terlalu berhati-hati, anda mungkin terlepas masa berunding.',
    ],
    [
      'Kerja mencabar yang perlukan penyelesaian pantas sesuai untuk anda',
      'Anda mungkin menganggap semuanya mendesak.',
    ],
    [
      'Kerja dengan sistem dan tugas yang jelas sesuai untuk anda',
      'Anda mungkin mengikut ukuran orang lain dan lupa kehendak sendiri.',
    ],
    [
      'Kerja penyelidikan, kepakaran atau pertimbangan sendiri sesuai untuk anda',
      'Idea yang luar biasa perlukan usaha untuk diterangkan.',
    ],
    [
      'Kerja mengajar, menjaga orang atau mengurus ilmu sesuai untuk anda',
      'Kerana biasa dibimbing, anda mungkin teragak-agak memutuskan sendiri.',
    ],
  ],
  jobs: [
    ['Juruteknik', 'Jurulatih', 'Perunding bebas', 'Pengurus kedai'],
    ['Jualan', 'Pembangunan perniagaan', 'Sukan', 'Pengurusan acara'],
    ['Makanan dan minuman', 'Pengajaran', 'Reka bentuk', 'Kandungan digital'],
    ['Reka bentuk produk', 'Penulisan', 'Guaman', 'Latihan'],
    ['Perdagangan', 'Ejen', 'Pemasaran', 'Pembelian'],
    ['Perakaunan', 'Kewangan', 'Mengurus kedai', 'Pentadbiran'],
    ['Pengurusan projek', 'Kejuruteraan', 'Penguatkuasaan atau keselamatan', 'Rawatan kecemasan'],
    ['Penjawat awam', 'Perbankan', 'Sumber manusia', 'Pengurusan'],
    ['Penyelidikan', 'Pengaturcaraan', 'Analisis data', 'Kaunseling'],
    ['Guru', 'Kejururawatan', 'Penerbitan', 'Perpustakaan dan arkib'],
  ],
  workStyle: {
    steady: 'Bekerja di tempat yang teratur lebih mudah bagi anda daripada memulakan perniagaan.',
    free: 'Anda lebih bersemangat apabila membuat keputusan sendiri atau dibayar mengikut hasil.',
    both: 'Makan gaji dan bekerja sendiri kedua-duanya sesuai. Terpulang sama ada anda mahu stabil atau bebas.',
  },
  fields: [
    'pendidikan, perkebunan, kerja kayu, tekstil',
    'makanan, elektronik, media, lampu',
    'hartanah, pembinaan, pertanian, gudang',
    'kewangan, jentera, undang-undang, barang kemas',
    'logistik, perdagangan, pelancongan, hasil laut',
  ],
  workWhy: (branch, main, g) =>
    `Tiang bulan melambangkan kerja dan persekitaran. Cabang bulan anda, ${branch}, dipimpin oleh ${main}, iaitu ${g}.`,

  money: {
    open: [
      'Anda terbuka tentang wang dan nampak peluang',
      'Wang kebanyakannya datang apabila anda mengejar pelanggan dan peluang. Cepat masuk, cepat keluar.',
    ],
    inside: [
      'Anda mampu mencari wang, tetapi jarang menyebutnya',
      'Wang datang perlahan-lahan daripada kerja yang baik. Ingat untuk berbincang tentang bayaran.',
    ],
    none: [
      'Wang jarang menjadi dorongan utama anda',
      'Wang kebanyakannya mengikut tanggungjawab, minat atau kepercayaan orang, bukan kerana dikejar.',
    ],
  },
  keep: {
    friends:
      'Untuk menyimpan wang, jaga hal orang. Tulis semua pinjaman, perkongsian dan jaminan, dan pinjamkan hanya jumlah yang sanggup hilang.',
    chase:
      'Untuk menyimpan wang, jaga saiz. Peluang nampak banyak, tetapi jangan melebihi tenaga anda. Bayar hutang sebelum berkembang.',
    steady:
      'Untuk menyimpan wang, jaga tabiat. Simpan jumlah tetap secara automatik pada hari gaji, kemudian belanjakan bakinya.',
  },
  moneyWhy: (el, mode, at) =>
    `Bagi anda, ${el} melambangkan wang. ${mode === 'open' ? `Ia muncul di atas ${both(at)}, jadi orang boleh nampak.` : mode === 'inside' ? `Ia tidak muncul di atas dan hanya tersembunyi dalam ${both(at)}.` : 'Ia tiada dalam carta anda.'} Nasihat menyimpan wang melihat berapa banyak unsur anda sendiri dan kekuatan anda.`,

  need: [
    'Anda perlukan orang yang berjalan bersama dan menghormati ruang anda',
    'Anda perlukan orang yang faham kata-kata anda dan pandai bergurau',
    'Anda perlukan orang yang praktikal dan mengotakan janji',
    'Anda perlukan orang yang bertanggungjawab tetapi tidak asyik mengawal',
    'Anda perlukan orang yang sudi mendengar dengan sabar',
  ],
  close: {
    clash: 'Rentak anda dan orang rapat mudah berbeza: seorang mahu cepat, seorang mahu menunggu.',
    harm: 'Apabila terasa hati, anda tidak terus bersuara. Selalunya orang tahu kemudian.',
    combine: 'Anda mudah serasi dengan orang rapat, dan mungkin menganggap masalah mereka masalah anda.',
    none: 'Hubungan anda agak stabil. Baik buruknya bergantung pada layanan setiap hari.',
  },
  loveYears: (years) => `Mengikut tradisi, ${years} lebih sesuai untuk mengikat atau memulihkan hubungan.`,
  linkWords: { clash: 'bertembung', harm: 'mengganggu', combine: 'berpasangan', none: 'tiada kaitan khas' },
  loveWhy: (branch, g, kind, seat, other) =>
    `Cabang hari melambangkan anda dan pasangan. Cabang anda, ${branch}, dipimpin oleh ${g}. ${kind === 'none' ? 'Tiada pertembungan, pasangan atau gangguan dengan cabang lain.' : `Ia ${link[kind]} ${other} dalam ${seat}.`} Tahun yang sesuai dilihat daripada bintang pasangan, padanan dengan cabang hari, dan tahun Hong Luan atau Tian Xi.`,

  home: [
    'Anda awal belajar berdikari, dan kawan banyak mempengaruhi anda',
    'Anda awal mempunyai pendapat sendiri dan berani menyuarakannya',
    'Anda awal memahami erti wang dan kenyataan hidup',
    'Keluarga mengharapkan banyak, jadi anda cepat matang',
    'Keluarga mementingkan pelajaran atau kasih sayang, dan anda tahu ada orang di belakang anda',
  ],
  parents: {
    clash:
      'Anda dan ibu bapa mudah berbeza pendapat. Sedikit jarak boleh merapatkan. Untuk hal besar, dengar dahulu sampai habis.',
    harm: 'Kasih sayang antara anda dan ibu bapa sering tidak diucapkan. Selesaikan salah faham kecil lebih awal.',
    combine: 'Anda dan ibu bapa rapat, dan pendapat mereka besar pengaruhnya.',
    none: 'Anda dan ibu bapa ada rentak masing-masing. Kerap berhubung supaya tidak renggang.',
  },
  homeWhy: (branch, main, g, m, kind) =>
    `Tiang tahun melambangkan zaman kecil dan orang tua, tiang bulan pula ibu bapa dan suasana membesar. Cabang tahun anda, ${branch}, dipimpin oleh ${main}, iaitu ${g}. Cabang ini ${link[kind]} cabang bulan anda, ${m}.`,

  later: [
    'Anak atau orang muda lebih seperti kawan dan tidak suka dikawal',
    'Anak atau orang muda penuh idea dan memberi keceriaan',
    'Anda awal merancang wang untuk anak atau hari tua',
    'Anda mengharapkan banyak daripada anak atau orang muda, dan risau tentang mereka',
    'Anak atau orang muda memahami anda, dan kelak anda suka belajar dengan tenang',
  ],
  laterText: 'Kalau tiada anak, anggaplah ini orang muda yang anda bimbing, atau hari tua anda.',
  laterWhy: (branch, main, g) =>
    `Tiang jam melambangkan anak dan hari kemudian. Cabang jam anda, ${branch}, dipimpin oleh ${main}, iaitu ${g}.`,

  helpTitle: (els) => `${both(els)} paling membantu anda`,
  helpText: (level) =>
    ({
      follow: 'Anda maju bila kerja dan orang di sekeliling serasi dengan anda.',
      strong: 'Tenaga anda sendiri sudah cukup. Gunakannya untuk menghasilkan sesuatu.',
      weak: 'Tenaga anda tidak banyak. Tambah dahulu: belajar dan dekati orang yang menyokong anda.',
      even: 'Anda seimbang secara keseluruhan. Tambah sahaja bahagian yang paling kecil.',
    })[level],
  helpOpen: 'Kaedah yang lebih ketat tidak mengesahkan bacaan ini, jadi anggap ini sebagai anggaran.',
  helpWhy: (side, level, els) =>
    level === 'follow'
      ? `Bila anda ikut arus, unsur yang sesuai ialah ${both(els)}.`
      : `Kira-kira ${side}% carta menyokong anda. Selepas mengambil kira akar, carta ini dianggap ${ms.levels[level]}, jadi dipilih ${both(els)}. Pengamal memanggilnya unsur berguna (用神) dan unsur baik (喜神).`,
  guideTitle: (animals) =>
    `Mengikut tradisi, orang yang lahir pada tahun ${both(animals)} mudah membantu anda`,
  guideText: [
    'Yang benar-benar membantu anda selalunya rakan yang sudi bekerja bersama.',
    'Yang benar-benar membantu anda selalunya orang yang menghargai idea anda.',
    'Yang benar-benar membantu anda selalunya orang yang pandai mengurus wang.',
    'Yang benar-benar membantu anda selalunya orang yang berpengalaman dan berkedudukan.',
    'Yang benar-benar membantu anda selalunya orang tua atau guru yang sudi membimbing.',
  ],
  guideWhy: (me, list) =>
    `Bagi tuan hari ${me}, Pembantu Mulia (天乙贵人) berada di ${both(list)}. Ayat kedua datang daripada unsur yang membantu anda.`,

  body: [
    'hati, mata dan urat sendi',
    'jantung, peredaran darah dan tidur',
    'perut dan penghadaman',
    'paru-paru, saluran pernafasan dan kulit',
    'buah pinggang, pinggang, tulang dan telinga',
  ],
  careHeavy: [
    'Kurangkan berjaga malam, kerap meregang badan, dan berjalan dahulu apabila marah.',
    'Simpan telefon lebih awal pada waktu malam, kurangkan teh dan kopi pekat.',
    'Makan pada waktu tetap, kurangkan manis dan berminyak, berjalan sepuluh minit selepas makan.',
    'Kerap ke tempat berudara segar dan jaga badan apabila cuaca berubah.',
    'Kurangkan duduk lama, jaga pinggang, dan jangan tahan kencing.',
  ],
  careLight: [
    'Pandang jauh dan lihat kehijauan setiap hari untuk merehatkan mata.',
    'Buat senaman yang melajukan jantung, mulakan dengan ringan.',
    'Jangan bekerja dengan perut kosong. Ambil sarapan hangat.',
    'Tarik nafas dalam dan perlahan beberapa kali sehari.',
    'Minum air mengikut masa dan perlahankan badan selepas gelap.',
  ],
  vigour: {
    follow: ['Anda bertenaga bila kerja lancar', 'Memaksa diri membuat anda cepat letih.'],
    deep: [
      'Asas badan anda agak kukuh dan cepat pulih',
      'Kerana mampu bertahan, anda mudah mengabaikan masalah kecil.',
    ],
    even: [
      'Asas badan anda sederhana, bergantung pada cara hidup',
      'Dengan waktu yang teratur, keadaan anda jelas lebih baik.',
    ],
    light: [
      'Asas badan anda ringan, jadi gunakan tenaga dengan cermat',
      'Menguatkan diri perlahan-lahan lebih sesuai daripada memaksa sekali gus.',
    ],
  },
  healthText: (heavy, light) => `Mengikut tradisi, jaga lebih ${heavy}, dan perhatikan juga ${light}.`,
  lifespan:
    'Bagaimana dengan umur? Kitab lama melihat “akar” untuk menilai tenaga, tetapi tiada kaedah yang dapat mengira berapa lama seseorang hidup, jadi tiada angka umur di sini.',
  healthNote:
    'Bahagian ini untuk rujukan dan hiburan sahaja, bukan diagnosis. Kalau tidak sihat, jumpa doktor, dan teruskan pemeriksaan tahunan.',
  healthWhy: (heavy, light, roots) =>
    `Tradisi mengaitkan Kayu dengan hati, Api dengan jantung, Tanah dengan penghadaman, Logam dengan paru-paru dan Air dengan buah pinggang. Carta anda paling banyak ${heavy} dan paling sedikit ${light}. Tenaga dilihat pada bilangan akar unsur anda. Anda ada ${roots}.`,

  luck: [
    [
      'hijau dan hijau kebiruan',
      'timur',
      'Letakkan pokok hidup di tempat anda selalu duduk, dan jaganya.',
      'Berjalan setiap pagi, atau belajar sesuatu yang baharu.',
    ],
    [
      'merah dan jingga',
      'selatan',
      'Baiki lampu, buka langsir dan biarkan cahaya masuk.',
      'Tegur orang dahulu dan kongsi satu idea.',
    ],
    [
      'kuning dan krim',
      'bahagian tengah rumah',
      'Kemaskan lantai dan meja dahulu, pastikan laluan kosong.',
      'Makan dan tidur pada waktu sama, dan tepati janji.',
    ],
    [
      'putih dan warna logam',
      'barat',
      'Buang barang rosak dan tidak digunakan. Baiki kunci dan paip.',
      'Kemaskan wang dan dokumen setiap minggu, dan belajar menolak satu perkara.',
    ],
    [
      'biru dan hitam',
      'utara',
      'Pastikan bilik air dan dapur kering, baiki kebocoran segera.',
      'Simpan masa tenang dan berjalan berhampiran air.',
    ],
  ],
  luckTitle: 'Untuk mengubah tuah, mulakan dengan perkara kecil',
  luckRow: (el, color, way) => `${el}: ${color}, ${way}`,
  luckNote: 'Anggap sebagai tabiat harian. Jangan belanjakan wang untuknya atau membeli barang tuah.',
  luckWhy: (els) =>
    `Berdasarkan ${both(els)} yang membantu anda, dipadankan dengan warna, arah dan tabiat tradisi. Ini kepercayaan rakyat tanpa bukti saintifik.`,

  situations: ['Makan gaji', 'Berniaga', 'Menjaga anak', 'Mencari kerja', 'Belajar', 'Bersara'],
  loves: ['Bujang', 'Ada pasangan'],
  advice: [
    [
      'Cari satu tugas yang boleh anda urus sepenuhnya, dan jelaskan batasnya dengan bos.',
      'Tulis satu cadangan dalam satu halaman dan serahkan kepada orang yang membuat keputusan.',
      'Catat berapa yang anda jimatkan atau hasilkan untuk syarikat. Gunakannya semasa berbincang gaji.',
      'Senaraikan tugas dan tanya bos tiga mana yang paling penting. Yang lain tangguh dahulu.',
      'Jangan tunggu bersedia. Ambil projek kecil dan belajar sambil membuatnya.',
    ],
    [
      'Sebelum berkongsi niaga, tulis hal modal, tugas dan cara menarik diri.',
      'Tumpukan satu produk dahulu. Jual sepuluh, baru fikir yang kedua.',
      'Semak tunai pada hari tetap setiap minggu, bukan jumlah jualan.',
      'Anda mahu mengurus semuanya. Serahkan satu tugas harian dahulu.',
      'Cari orang yang pernah menjalankan perniagaan sama dan minta nasihat sebulan sekali.',
    ],
    [
      'Simpan dua jam seminggu untuk diri sendiri. Biar keluarga mengambil alih, tanpa penjelasan.',
      'Buat sesuatu bersama anak yang anda juga suka. Tidak semestinya berfaedah.',
      'Bahagikan belanja rumah kepada keperluan dan kehendak, dan lihat bersama.',
      'Tidak semua perlu sempurna. Pilih satu hari ini dan cukup sekadar baik.',
      'Tanya ibu bapa yang anaknya lebih besar sedikit. Lebih cepat daripada mencari semalaman.',
    ],
    [
      'Minta kenalan memperkenalkan anda, jangan bergantung pada laman kerja sahaja.',
      'Sediakan satu hasil kerja atau cerita yang boleh dihabiskan dalam tiga minit.',
      'Tetapkan gaji terendah sebelum temu duga, bukan semasa.',
      'Anda mudah memilih yang stabil sahaja. Mohon satu dua kerja yang benar-benar anda mahu.',
      'Berhenti mengubah resume. Hantar tiga hari ini.',
    ],
    [
      'Belajar tetap bersama seorang dua rakan. Lebih berkesan daripada bersusah sendiri.',
      'Selepas satu bab, terangkan kepada orang. Kalau tidak boleh, belum faham.',
      'Lihat subjek mana paling penting dan beri masa di situ dahulu.',
      'Anda mudah mengisi jadual terlalu penuh. Kosongkan satu jam setiap hari.',
      'Jangan baca sahaja. Untuk setiap jam, buat latihan dua puluh minit.',
    ],
    [
      'Jumpa kawan lama pada hari tetap. Hidup lebih bertenaga.',
      'Ajar kemahiran anda kepada orang muda.',
      'Bahagikan wang kepada belanja harian, kecemasan dan impian.',
      'Anda suka apabila diperlukan. Ambil satu tugas kecil, bukan semuanya.',
      'Sertai kelas yang belum pernah anda pelajari.',
    ],
  ],
  nowTheme: [
    'Dalam dekad ini, orang sekeliling besar pengaruhnya.',
    'Dalam dekad ini, anda kuat mahu meluahkan dan mengubah sesuatu.',
    'Dalam dekad ini, wang mengambil banyak tenaga anda.',
    'Dalam dekad ini, tanggungjawab anda bertambah.',
    'Dekad ini sesuai untuk belajar dan mengecas tenaga.',
  ],
  loveAdvice: [
    {
      clash: 'Dengan orang baharu, lihat dahulu sama ada anda selesa. Jangan cepat mengikat janji.',
      harm: 'Kalau tidak selesa, sebut dengan lembut pada kali pertama.',
      combine: 'Anda cepat terlibat. Lihat tiga bulan dahulu sebelum memberi lebih.',
      none: 'Jodoh selalunya datang dalam hidup harian. Sertai satu aktiviti tetap.',
    },
    {
      clash: 'Rentak anda berdua berbeza. Bincang hal besar seminggu lebih awal.',
      harm: 'Jangan simpan rasa terkilan. Cari masa setiap minggu untuk berbincang.',
      combine: 'Anda berdua serasi, tetapi simpan juga masa untuk diri masing-masing.',
      none: 'Hubungan dijaga dengan perkara harian. Tetapkan satu waktu makan bersama.',
    },
  ],
  nowWhy: (decade, t, share) =>
    `${decade ? `Anda berada dalam dekad ${decade}. ` : ''}Bahagian terkuat carta anda ialah ${t.toLowerCase()}, ${share}%, jadi nasihat bermula dari situ.`,

  decade: [
    [
      'Dekad maju bersama orang lain',
      'Orang sekeliling besar pengaruhnya. Lebih banyak kerjasama, dan lebih banyak perbandingan.',
      'Jelaskan dahulu siapa buat apa dan siapa memutuskan.',
    ],
    [
      'Dekad menjadikan idea nyata',
      'Banyak yang mahu dikata dan dibuat. Sesuai untuk memulakan karya atau jalan baharu.',
      'Habiskan satu perkara sebelum memulakan yang lain.',
    ],
    [
      'Dekad sibuk dengan wang dan sumber',
      'Mencari, membelanja dan mengurus wang semuanya bertambah.',
      'Semak secara tetap ke mana wang pergi.',
    ],
    [
      'Dekad beban bertambah dan lebih dilihat orang',
      'Tugas dan harapan orang meningkat. Kalau dibuat baik, kedudukan lebih kukuh.',
      'Bincang batas sebelum menerima tugas baharu.',
    ],
    [
      'Dekad belajar perlahan dan disokong',
      'Sesuai untuk menambah ilmu atau bersedia berubah. Lebih mudah bertemu orang yang mengajar.',
      'Kalau tidak tahu, tanya awal.',
    ],
  ],
  before: [
    'Sebelum dekad pertama',
    'Mengikut tradisi, tempoh sepuluh tahun belum bermula semasa kecil, jadi lihat setiap tahun.',
  ],
  turnLabels: { past: 'Dekad lalu', now: 'Dekad ini', next: 'Dekad akan datang' },
  turn: {
    same: (t) => `Temanya masih ${t.toLowerCase()}. Apa yang dipelajari pada dekad lalu mula berguna.`,
    low: (t) =>
      `${t} ialah bahagian kecil anda, dan dekad ini terus mendesak anda belajar. Terasa susah, tetapi di sinilah anda paling banyak berkembang.`,
    mid: (t) => `${t} bukan perkara asing bagi anda. Dekad ini memberi lebih peluang menggunakannya.`,
    high: (t) =>
      `${t} memang bahagian kuat anda, dan dekad ini menambahnya lagi. Kebolehan anda dilihat orang, tetapi mudah juga berlebihan.`,
  },
  turnWhy: (label, word, t, share) =>
    `${label} ialah ${word}, membawa ${t.toLowerCase()}. Asalnya anda ada ${share}%. `,
  year: [
    [
      'Lebih banyak hubungan dengan kawan dan rakan sekerja',
      'Lebih peluang bekerjasama, dan mudah membandingkan diri.',
    ],
    ['Tahun sesuai untuk memulakan sesuatu', 'Anda lebih banyak idea dan mahu dilihat orang.'],
    [
      'Tahun wang lebih banyak keluar masuk',
      'Pendapatan dan belanja mungkin berubah. Sesuai untuk menyusun semula.',
    ],
    ['Tahun tuntutan kerja lebih tinggi', 'Lebih banyak tugas dan peraturan, dan kerja baik mudah dilihat.'],
    ['Tahun sesuai untuk belajar dan berehat', 'Rentak boleh perlahan sambil menguatkan asas.'],
  ],
  yearName: (y) => `${y}`,
  places,
  clash: [
    'Hal kampung atau orang tua mungkin perlukan perhatian',
    'Tempat kerja atau rumah mungkin berubah',
    'Lebih banyak perubahan antara anda dan orang rapat',
    'Rancangan jangka panjang mungkin perlu diubah',
  ],
  combine: [
    'Lebih rapat dengan orang tua dan kawan lama',
    'Lebih mudah mencari rakan kerjasama',
    'Lebih rapat dengan orang penting',
    'Rancangan jangka panjang lebih mudah dipersetujui',
  ],
  clashText: 'Rancangan asal mudah terganggu.',
  combineText: 'Tahun yang lebih sesuai untuk berbincang.',
  clashTip: 'Beri lebih masa untuk keputusan besar. Jangan tergesa-gesa.',
  combineTip: 'Hubungi orang yang anda mahu bekerjasama atau berbaik.',
  calmTip: 'Teruskan rentak biasa.',
  tags: { clash: 'Perubahan', combine: 'Lebih rapat', decade: 'Dekad baharu' },
  stemWhy: (me, mine, stem, it, t) =>
    `Tuan hari anda ialah ${me}, unsur ${mine}. ${stem} ialah ${it}. ${[`Unsurnya sama dengan anda`, `${mine} melahirkan ${it}`, `${mine} mengawal ${it}`, `${it} mengawal ${mine}`, `${it} melahirkan ${mine}`][t]}, dan tradisi membacanya sebagai ${themes[t]!.toLowerCase()}.`,
  decadeWhy: (word) => `Mulai sini, tiang sepuluh tahun anda bertukar kepada ${word}.`,
  yearWhy: (y, word) => `${y} ialah tahun ${word}.`,
  linkWhy: (b, seat, other, kind) =>
    `${b} dan ${other} dalam ${seats[seat]} anda ${kind === 'clash' ? 'bertentangan, dipanggil pertembungan (冲)' : 'ialah satu pasangan, dipanggil gabungan (合)'}. Tiang ini melambangkan ${places[seat]}.`,
  liChun: 'Tahun BaZi bermula pada Li Chun, sekitar 4 Februari.',

  tools: {
    years: 'Banding tahun',
    months: 'Bulan demi bulan',
    shares: 'Lima bahagian',
    topic: 'Cari tahun',
    part: 'Bacaan peribadi',
    yearsTitle: (y) => `${y} paling perlu diberi perhatian`,
    yearsCalm: 'Tahun-tahun ini agak tenang',
    yearsSay: (y, title) => `Antara tahun-tahun ini, ${y} paling perlu diberi perhatian: ${title}.`,
    yearsCalmSay: 'Tiada tahun yang menonjol. Teruskan rentak biasa.',
    yearsWhy:
      'Setiap tahun dibandingkan dengan empat tiang anda. Tahun bermulanya dekad baharu paling penting, diikuti tahun yang bertembung atau berpasangan dengan tiang anda.',
    monthsTitle: (y, a, b) => `${y}: lebih perubahan pada ${a}, sesuai berbincang pada ${b}`,
    monthsSay: (y, a, b) =>
      `Melihat ${y} dalam dua belas bulan, ${a} membawa lebih perubahan, jadi jangan tergesa-gesa. ${b} lebih sesuai untuk berbincang.`,
    monthsWhy: (day, a, b) =>
      `Cabang hari anda ialah ${day}. ${a} bertembung dengannya dan ${b} berpasangan dengannya. Setiap bulan di sini bermula sekitar 5 hari bulan.`,
    sharesTitle: (t) => `Bahagian terkuat anda ialah ${t.toLowerCase()}`,
    sharesSay: (a, x, z, y) =>
      `${a} mengambil bahagian terbesar carta anda, kira-kira ${x}%. ${z} paling kecil, kira-kira ${y}%.`,
    sharesWhy:
      'Setiap aksara dalam empat tiang diberi mata, bulan lahir dikira dua kali, kemudian dijumlahkan dalam lima bahagian. Bahagian kecil tidak bermakna buruk, cuma kurang ketara.',
    topicTitle: (t, years) => (years ? `${t}: ${years}` : `${t}: tiada yang menonjol dalam masa terdekat`),
    topics: {
      love: 'Tahun hubungan lebih rapat',
      money: 'Tahun wang lebih bergerak',
      work: 'Tahun tuntutan kerja lebih tinggi',
      study: 'Tahun sesuai belajar dan berehat',
    },
    followStudy: [
      'Tahun anda sukar memilih bidang pengajian',
      'Terlalu banyak nasihat boleh membuat anda bertukar kursus di tengah jalan.',
    ],
    topicSay: {
      love: 'Tahun-tahun ini membawa lebih banyak petanda hubungan, sesuai untuk mengikat atau memulihkannya. Ini bukan jaminan perkahwinan.',
      money: 'Tahun-tahun ini membawa unsur wang anda. Pendapatan dan belanja mungkin berubah.',
      work: 'Tahun-tahun ini membawa unsur tanggungjawab. Kerja baik mudah dilihat.',
      study: 'Tahun-tahun ini membawa unsur sokongan, sesuai untuk belajar dan berehat.',
    },
    topicWhy:
      'Sepuluh tahun dibandingkan satu demi satu dengan empat tiang anda, dan tahun yang sepadan disenaraikan.',
  },
  ai: {
    greet: (name, next) =>
      `Helo ${name}. Carta anda sudah siap. ${next ? `Titik perubahan seterusnya yang jelas ialah ${next.when}: ${next.title}. ` : ''}Apa yang anda mahu bualkan dahulu?`,
    left: (points) => `${points} mata percuma`,
    timeLeft: (time) => `baki ${time}`,
    mute: 'Senyapkan mikrofon',
    unmute: 'Hidupkan mikrofon',
    notice:
      'AI boleh tersilap. Ia menerima kata-kata anda dan tiang yang telah dikira, bukan nama atau tarikh lahir anda.',
    more: 'Apa yang AI terima?',
    privacy:
      'AI menerima apa yang anda taip, suara anda semasa panggilan, serta tiang dan bacaan yang telah dikira. Syarikat AI luar memprosesnya. Jika anda bertanya tentang dua orang, ia juga menerima hubungan anda dan perbandingan yang telah dikira. Halaman ini tidak menghantar nama, tarikh lahir atau tempat lahir sesiapa, tetapi empat tiang boleh mendedahkan anggaran masa lahir. Perbualan tidak disimpan dan hilang apabila halaman ini ditutup. Anda tidak perlu akaun: setiap pelayar ada 100 mata percuma. Satu soalan bertaip biasanya menggunakan beberapa mata, dan seminit perbualan kira-kira 35 mata. Mata itu disimpan pada nombor rawak yang tiada kaitan dengan data BaZi anda, jadi memadam data tidak memulakannya semula.',
    closed: {
      unavailable: 'AI tidak tersedia sekarang. Soalan sedia ada di atas masih boleh digunakan.',
      offline: 'Anda di luar talian, jadi AI tidak tersedia. Soalan sedia ada di atas masih boleh digunakan.',
    },
    log: 'Perbualan dengan AI',
    box: 'Tanya AI',
    childHint: 'Contoh: Bagaimana saya boleh bantu anak saya belajar?',
    teenHint: 'Contoh: Bagaimana saya boleh belajar dengan lebih berkesan?',
    parentGreet: 'Helo. Carta anak sudah siap. Apa yang ingin anda tanya dahulu?',
    parentThinking: 'Sedang membaca carta anak',
    parentHello: 'Helo. Saya boleh terangkan BaZi anak. Apa yang ingin anda tahu?',
    hint: 'Contoh: tukar kerja tahun depan?',
    send: 'Tanya',
    thinking: 'AI sedang membaca carta anda',
    made: 'Disimpan bersama kad di halaman',
    call: 'Berbual dengan AI',
    callName: 'Panggilan dengan AI',
    hangUp: 'Tamatkan',
    hello:
      'Helo, saya pembantu suara di sini dan boleh menerangkan BaZi anda. Apa yang paling anda ingin tahu?',
    phases: {
      connecting: 'Menyambung',
      listening: 'Mendengar',
      thinking: 'Membaca carta anda',
      speaking: 'Bercakap',
    },
    trouble: {
      RELOAD: 'Halaman ini telah berubah. Sila cuba lagi.',
      NO_CREDIT: 'Mata AI sudah habis. Soalan sedia ada masih boleh digunakan tanpa mata.',
      FREE_LIMIT:
        'Terlalu banyak peranti di rangkaian ini mendapat mata percuma hari ini. Cuba esok, atau guna rangkaian lain.',
      FREE_USED_UP:
        'Mata percuma bulan ini sudah habis diagihkan. Akan ada lagi bulan depan. Soalan sedia ada masih boleh digunakan.',
      VOICE_CREDIT: 'Baki mata tidak cukup untuk seminit perbualan. Anda masih boleh menaip.',
      BUSY: 'Terlalu banyak permintaan sekarang. Sila cuba sebentar lagi.',
      VOICE_LIMIT: 'Panggilan tamat: masa atau kredit telah mencapai had, atau AI ditutup buat sementara.',
      NOT_FOUND: 'Panggilan telah tamat. Sila panggil sekali lagi.',
      OTHER: 'Tidak berjaya. Sila cuba lagi.',
      lost: 'Panggilan terputus. Semak sambungan anda dan panggil sekali lagi.',
      noMic: 'Mikrofon tidak ditemui. Anda boleh menaip.',
      micDenied: 'Mikrofon tidak dibenarkan. Benarkan dalam tetapan pelayar, atau taip soalan.',
    },
  },

  questions: {
    compare: (years) => `Bandingkan ${years}`,
    one: (year) => `Bagaimana dengan ${year}?`,
    next3: 'Antara tiga tahun akan datang, yang mana paling penting?',
    months: (y) => `Bagaimana setiap bulan pada ${y}?`,
    shares: 'Ke mana tenaga saya pergi?',
    love: 'Tahun mana sesuai untuk cinta?',
    money: 'Tahun mana wang banyak bergerak?',
    work: 'Tahun mana kerja lebih mencabar?',
    study: 'Tahun mana sesuai untuk belajar?',
  },

  pairKinds: [
    'Pasangan',
    'Anak',
    'Ibu bapa',
    'Kawan',
    'Rakan sekerja',
    'Keluarga lain',
    'Adik-beradik',
    'Rakan sekelas',
    'Datuk atau nenek',
  ],
  pairStem: [
    [
      'Fikiran serupa, dan sama-sama tidak mahu mengalah',
      'Anda mudah berbual. Apabila berbeza pendapat, biar seorang habis bercakap dahulu.',
    ],
    ['Anda lebih kerap menjaga', 'Anda banyak memberi. Katakan apabila anda letih.'],
    ['Anda lebih suka memimpin', 'Anda mahu mengatur semuanya. Tanya sekali lagi sebelum memutuskan.'],
    [
      'Orang itu mendorong anda maju',
      'Bersamanya, anda menuntut lebih daripada diri sendiri, dan kadang-kadang tertekan.',
    ],
    ['Orang itu kerap menyokong anda', 'Bersamanya, anda rasa tenang. Ingat untuk membalas.'],
  ],
  pairCombine:
    'Tuan hari anda berdua membentuk salah satu lima gabungan tradisi. Mudah tertarik antara satu sama lain, dan mudah berubah demi yang lain.',
  pairFrom: (name, t) =>
    `Dari sisi ${name}: ${['anda terasa seperti orang yang sejenis.', 'dia lebih kerap menjaga anda.', 'dia lebih suka memimpin.', 'anda terasa mendorongnya maju.', 'anda kerap menyokongnya.'][t]}`,
  pairCoreWhy: (a, b, name, t1, t2) =>
    `Tuan hari anda ialah ${a} dan ${name} ialah ${b}. Bagi anda, dia melambangkan ${t1.toLowerCase()}. Baginya, anda melambangkan ${t2.toLowerCase()}.`,
  pairDay: {
    same: ['Tabiat yang sangat serupa', 'Anda juga letih pada masa yang sama. Berehat bergilir-gilir.'],
    clash: ['Rentak harian berbeza', 'Seorang mahu cepat, seorang menunggu. Sebut hal penting lebih awal.'],
    combine: [
      'Rentak mudah serasi',
      'Banyak yang difahami tanpa kata. Namun hal penting tetap perlu disebut.',
    ],
    harm: [
      'Rasa kecil hati mudah dipendam',
      'Nampak baik, tetapi hati tidak. Tetapkan masa setiap minggu untuk berbincang.',
    ],
    none: [
      'Rentak bergantung pada kebiasaan',
      'Tiada keserasian atau pertembungan khas. Anda berdua yang menentukannya.',
    ],
  },
  pairDayWhy: (a, b, kind) =>
    `Cabang hari melambangkan diri dan pasangan. Cabang anda ${a}, cabangnya ${b}. ${kind === 'same' ? 'Kedua-duanya sama.' : `Cabang anda ${link[kind]} cabangnya.`}`,
  pairZodiac: {
    clash: [
      'Zodiak bertembung, tetapi jangan risau',
      'Tradisi menjangka lebih banyak pertengkaran. Cara anda berbincang jauh lebih penting.',
    ],
    combine: ['Zodiak serasi', 'Tradisi mengatakan anda mudah rapat, dan orang tua pun senang hati.'],
    harm: [
      'Zodiak ini perlukan kesabaran',
      'Tradisi menjangka salah faham. Kalau ada yang tidak kena, tanya dahulu.',
    ],
    none: ['Tiada pertembungan, tiada keserasian khas', 'Tradisi menganggapnya biasa. Tidak perlu risau.'],
  },
  pairZodiacWhy: (a, b) =>
    `Zodiak anda ${a}, zodiaknya ${b}. Zodiak hanya melihat tahun lahir, jadi ini pandangan paling kasar. Bahagian lain lebih teliti.`,
  tones: { easy: 'Serasi', work: 'Perlu usaha', plain: 'Terpulang' },
  pairGive: {
    both: [
      'Anda saling melengkapi',
      'Dia ada apa yang anda perlukan, dan sebaliknya. Bahagikan tugas mengikut kemudahan masing-masing.',
    ],
    toYou: [
      'Dia lebih melengkapi anda',
      'Dia ada kekuatan yang anda perlukan. Balas dengan cara lain, seperti masa dan kesabaran.',
    ],
    toThem: [
      'Anda lebih melengkapinya',
      'Anda ada kekuatan yang dia perlukan. Jaga diri dahulu supaya boleh terus memberi.',
    ],
    neither: [
      'Kekurangan anda hampir sama',
      'Apabila kedua-duanya susah, jangan bergantung pada satu sama lain sahaja. Masing-masing perlukan kawan untuk bersandar.',
    ],
  },
  pairGiveWhy: (mine, theirs) =>
    `${both(mine)} membantu anda, dan ${both(theirs)} membantunya. Ini membandingkan berapa banyak unsur yang diperlukan ada pada pihak lain.`,
  pairMoney: {
    same: [
      'Pandangan tentang wang hampir sama',
      'Mudah bersetuju, dan mudah terburu-buru bersama. Tunggu tiga hari sebelum belanja besar.',
    ],
    a: [
      'Anda lebih mementingkan wang',
      'Anda teliti, dan dia mungkin rasa dikawal. Tetapkan belanja bersama, yang lain terpulang masing-masing.',
    ],
    b: [
      'Dia lebih mementingkan wang',
      'Bertanya tidak bermakna tidak percaya. Semak akaun bersama sebulan sekali.',
    ],
  },
  pairTalk: {
    same: [
      'Cara bercakap hampir sama',
      'Mudah berbual, dan mudah sama-sama diam. Sesiapa pun boleh mula dahulu.',
    ],
    a: ['Anda lebih banyak bercakap', 'Diam bukan bermakna setuju. Tunggu sebentar, kemudian tanya lagi.'],
    b: ['Dia lebih banyak bercakap', 'Kalau anda diam, dia akan meneka. Katakan “saya masih berfikir”.'],
  },
  pairDuty: {
    same: [
      'Rasa tanggungjawab hampir sama',
      'Sama ada dua-dua buat, atau dua-dua menunggu. Tulis dan bahagikan tugas.',
    ],
    a: [
      'Anda mudah memikul semuanya',
      'Lama-lama terasa tidak adil. Serahkan satu tugas, dan jangan ambil balik walaupun tidak sempurna.',
    ],
    b: [
      'Dia mudah memikul semuanya',
      'Tidak mengadu tidak bermakna tidak letih. Ambil alih satu tugas tetap.',
    ],
  },
  pairShareWhy: (t, a, b) => `${t} ialah ${a}% dalam carta anda dan ${b}% dalam cartanya.`,
  pairAreas: {
    core: 'Hubungan anda berdua',
    day: 'Rentak harian',
    give: 'Apa yang saling diberi',
    talk: 'Komunikasi',
    money: 'Wang',
    duty: 'Pembahagian tugas',
    zodiac: 'Zodiak haiwan',
    years: 'Sepuluh tahun akan datang',
  },
  pairCount: (total, easy, work) =>
    `Daripada ${total} perkara, ${easy} mudah serasi dan ${work} perlukan lebih usaha.`,
  pairAdvice: [
    [
      'Simpan satu malam seminggu untuk berdua, tanpa telefon.',
      'Semasa bergaduh, berhenti dua puluh minit, kemudian kembali kepada hal yang sama.',
      'Sebut hal besar lebih awal, hal kecil pada hari yang sama.',
    ],
    [
      'Biar anak habis bercakap sebelum memberi pandangan.',
      'Tetapkan tiga peraturan sahaja dan patuhinya.',
      'Luangkan sepuluh minit sehari hanya untuk menemani, tanpa mengajar.',
    ],
    [
      'Telefon seminggu sekali. Tidak perlu tunggu ada hal.',
      'Apabila berbeza pendapat, kata “saya faham” dahulu, kemudian beri pandangan.',
      'Kalau berterima kasih atas sesuatu, ucapkanlah.',
    ],
    [
      'Tetapkan hari bertemu. Jangan tunggu ada hal.',
      'Jelaskan batas sebelum meminjamkan wang atau membantu.',
      'Kalau kata-katanya menyinggung, tanya apa maksudnya.',
    ],
    [
      'Sebelum mula, tulis siapa buat apa dan bila siap.',
      'Suarakan teguran secara peribadi dahulu, bukan di depan orang.',
      'Jelaskan jasa dan masalah itu milik siapa.',
    ],
    [
      'Makan bersama sekali-sekala, kurangkan berhujah.',
      'Selesaikan hal wang secara bersemuka, bukan melalui orang lain.',
      'Kalau tidak puas hati, beritahu orangnya dahulu, bukan saudara-mara lain.',
    ],
  ],
  pairAdviceTitle: 'Apa yang boleh anda buat',
  pairYear: {
    both: 'Sibuk untuk dua-dua, jangan tergesa-gesa',
    a: 'Lebih perubahan bagi anda, minta dia bersabar',
    b: 'Lebih perubahan baginya, anda bersabar',
    near: 'Sesuai berbincang hal penting',
    calm: 'Agak tenang',
  },
  pairYearsWhy:
    'Setiap tahun dibandingkan dengan kedua-dua carta. Tahun dengan perubahan besar ditanda sibuk. Tahun yang berpasangan dengan salah satu cabang hari ditanda sesuai berbincang.',
  otherPairNote:
    'Ini tentang cara anda berdua biasanya bergaul. Baik buruk hubungan bergantung pada cara anda melayan satu sama lain.',
  pairNote:
    'Ini hanya menunjukkan kecenderungan hubungan. Ia tidak boleh menentukan sama ada dua orang patut bersama.',

  ui: {
    you: 'Anda',
    switch: 'Tukar',
    whose: 'Bacaan siapa?',
    viewing: 'Sedang dilihat',
    self: 'Saya',
    goPerson: 'Tambah',
    removeAsk: (n) => `Buang ${n}?`,
    removeText: 'Maklumat lahir, kad dan jawapannya akan dipadam selama-lamanya.',
    lunarParts: ['Tahun lunar', 'Bulan', 'Hari'],
    brief:
      'Sila jawab soalan saya berdasarkan isi penting BaZi di bawah. Tiang dan angka sudah dikira, jadi gunakannya terus. Sebut kecenderungan, bukan kepastian, dan jangan ramalkan umur atau penyakit.',
    title: 'BaZi',
    back: 'Kembali ke Almanak',
    close: 'Tutup',
    formTitle: 'Lihat masa lalu, kini dan akan datang',
    formSub: 'Isi sekali sahaja. Lain kali terus dibuka.',
    name: 'Nama',
    nameHint: 'Contoh: Jia Ming',
    me: 'Saya',
    date: 'Tarikh lahir',
    lunar: 'Saya hanya tahu tarikh lahir lunar',
    leap: 'Bulan lompat',
    time: 'Waktu lahir (kosongkan jika tidak tahu)',
    sex: 'Jantina',
    male: 'Lelaki',
    female: 'Perempuan',
    place: 'Tempat lahir',
    solar: 'Guna waktu suria sebenar',
    solarHint: 'Membetulkan jam mengikut kedudukan matahari di tempat lahir, seperti kaedah tradisi.',
    lateRule: 'Lahir selepas 11 malam',
    lateRules: [
      'Kira hari yang sama',
      'Hari sama, tiang jam ikut hari esok (paling biasa)',
      'Kira hari esok',
    ],
    go: 'Baca BaZi saya',
    example: 'Lihat contoh Jia Ming dahulu',
    cancel: 'Batal',
    exampleName: 'Jia Ming',
    privacy:
      'Bacaan ini percuma, tanpa log masuk. Maklumat lahir disimpan dalam pelayar ini sahaja dan boleh dipadam bila-bila masa.',
    birthPlaces: { SG: 'Singapura', MY: 'Semenanjung Malaysia', EAST: 'Malaysia Timur' },
    errRequired: 'Sila isi tarikh lahir.',
    errInvalid: 'Tarikh ini tidak wujud. Sila semak.',
    errDate: 'Tarikh lahir mesti antara tahun 1900 dengan hari ini.',
    errSex: 'Pilih lelaki atau perempuan. Tempoh sepuluh tahun bergantung padanya',
    errTime: 'Isi waktu lahir yang betul',
    errBoundary:
      'Anda lahir tepat sekitar pertukaran bulan suria, jadi beberapa minit boleh mengubah hasil. Semak waktu dalam sijil lahir dan cuba lagi.',
    errClock: 'Jam di tempat itu diubah pada waktu tersebut. Sila semak waktu lahir.',
    errOther: 'Pengiraan tidak selesai. Sila cuba lagi.',
    working: 'Sedang mengira',
    tabs: ['Garis masa', 'Tentang saya', 'Dua orang'],
    edit: 'Ubah maklumat lahir',
    data: (n) => `Maklumat ${n}`,
    saved: 'Disimpan dalam pelayar ini.',
    unsaved: 'Pelayar ini tidak membenarkan simpanan. Semuanya hilang apabila ditutup.',
    clear: 'Padam semua data BaZi',
    clearAsk: 'Padam semua data BaZi?',
    clearText: 'Maklumat lahir, orang lain, kad dan jawapan anda akan dipadam selama-lamanya.',
    clearYes: 'Padam',
    clearNo: 'Simpan',
    clearFail: 'Tidak dapat dipadam. Sila cuba lagi.',
    look: 'Tukar rupa',
    looks: { paper: 'Kertas', clean: 'Ringkas', night: 'Malam' },
    done: 'Siap',
    full: 'Lihat carta penuh',
    unknownTime: 'waktu tidak diketahui',
    solarClock: (clock, sun) => `Jam ${clock}, suria ${sun}`,
    baby: 'Anak masih kecil. Sifat ini biasanya mula kelihatan apabila anak berumur dua atau tiga tahun.',
    solarEdge:
      'Waktu lahir anda tepat di sempadan dua waktu BaZi. Beza beberapa minit boleh mengubah hasilnya. Sebaiknya semak sijil kelahiran.',
    afterDecades: 'Tahun ini selepas tempoh sepuluh tahun yang terakhir, jadi hanya tahun itu dibaca.',
    noonTurn:
      'Bulan atau tahun suria bertukar pada tarikh lahir. Tanpa waktu, tempoh sepuluh tahun dikira dari tengah hari, jadi aksara, urutan dan tarikhnya mungkin berbeza.',
    noonDecades: 'Tanpa waktu lahir, tarikh tempoh sepuluh tahun mungkin tersasar beberapa bulan.',
    noonMonth: 'Bulan suria bertukar pada tarikh lahir. Tanpa waktu, tiang bulan dikira dari tengah hari.',
    noDecades:
      'Waktu lahir terlalu hampir dengan pertukaran bulan suria untuk mengira tempoh sepuluh tahun, jadi hanya tahun ditunjukkan.',
    child: 'Ini carta kanak-kanak. Hal kerja dan wang ialah kecenderungan apabila dewasa.',
    nextKey: (when) => `Tumpuan seterusnya, ${when}`,
    play: 'Main tumpuan',
    now: 'Kini',
    age: (n) => `${n} tahun`,
    monthsLeft: (n) => `${n} bulan lagi sebelum dekad berikutnya`,
    eachDecade: 'Setiap dekad',
    thisDecade: 'Dekad ini',
    dot: 'Titik menandakan tahun penting',
    key: 'tahun penting',
    why: 'Kenapa?',
    whyHide: 'Tutup sebab',
    fitAsk: 'Kalau diingat semula, betul tak?',
    fits: ['Betul', 'Kurang tepat', 'Tidak pasti'],
    monthly: 'Bulan demi bulan',
    who: 'Anda orang yang bagaimana',
    deeper: 'Lebih tentang saya',
    andPull: (t) => ` Ada juga tarikan dalam hati anda: ${t[0]!.toLowerCase()}${t.slice(1)}.`,
    cards: 'Kad soalan anda',
    cardsEmpty: 'Tekan satu soalan. Hasilnya muncul di sini sebagai kad.',
    remove: 'Buang',
    listen: 'Bacakan untuk saya',
    stop: 'Berhenti membaca',
    noVoice: 'Peranti ini tiada suara untuk bahasa ini.',
    /** Only shown where a build has wording for the signs. */
    sky: 'Bintang',
    ziwei: 'Zi Wei',
    house: 'Rumah',
    jumps: [
      'Anda kini',
      'Jenis',
      'Perwatakan',
      'Unsur',
      'Kerja',
      'Wang',
      'Cinta',
      'Keluarga',
      'Kesihatan',
      'Tuah',
      'Masa',
    ],
    nowTitle: 'Untuk anda sekarang',
    nowSub: 'Pilih yang sesuai dan nasihat akan berubah',
    yourType: 'Jenis carta anda',
    faceTitle: 'Yang orang nampak, dan sisi peribadi anda',
    faceOut: 'Orang nampak',
    faceIn: 'Peribadi',
    pullHead: 'Tarikan dalam hati',
    stressHead: 'Apabila tertekan',
    blindHead: 'Yang mudah terlepas pandang',
    life: 'Anda dalam kehidupan',
    areas: {
      help: 'Unsur yang membantu (用神)',
      work: 'Kerjaya',
      money: 'Rezeki',
      love: 'Cinta dan perkahwinan',
      home: 'Ibu bapa dan zaman kecil',
      kids: 'Anak dan hari kemudian',
      guide: 'Orang yang membantu (贵人)',
      health: 'Kesihatan dan umur',
      luck: 'Tuah dan feng shui',
    },
    consider: 'Boleh dipertimbangkan',
    helpFields: 'Bidang yang membantu anda',
    timeHead: 'Bagaimana masa mengubah anda',
    healthOpen: 'Tunjuk kesihatan dan umur',
    healthWarn:
      'Bahagian ini membimbangkan sesetengah orang. Ia pandangan tradisi sahaja, untuk rujukan dan hiburan, dan tidak menggantikan doktor.',
    fitCount: (n, of) => `Daripada ${of} bahagian, anda kata ${n} betul.`,
    foot: 'Pandangan tradisi, untuk rujukan dan hiburan sahaja. Jangan percaya sepenuhnya atau menggantikan nasihat profesional. Kami tidak bertanggungjawab atas keputusan yang dibuat berdasarkannya.',
    pillars: 'Apakah lapan aksara ini?',
    pillarsHide: 'Tutup penjelasan',
    pillarsWhy: (me) =>
      `Tahun, bulan, hari dan jam lahir masing-masing ditulis dengan dua aksara. Bahagian atas tiang hari, ${me}, melambangkan anda. Bacaan di atas membandingkannya dengan yang lain.`,
    ask: 'Ada soalan? Tanya AI',
    askTitle: 'Tanya BaZi',
    copy: 'Salin untuk tanya AI lain',
    copyText:
      'Menyalin isi penting carta supaya boleh ditampal ke dalam AI yang anda guna. Tiada nama atau tarikh lahir, tetapi empat tiang boleh mendedahkan anggaran waktu lahir.',
    copied: 'Sudah disalin',
    copyFail: 'Tidak dapat disalin. Sila cuba lagi.',
    story: 'Tumpuan',
    prev: 'Kembali',
    next: 'Seterusnya',
    end: 'Lihat garis masa',
    past: 'Masa lalu',
    future: 'Akan datang',
    page: (a, b) => `Halaman ${a} daripada ${b}`,
    pairTitle: 'Mahu lihat bersama siapa?',
    pairSub: 'Isi maklumat lahirnya. Hasil disimpan dalam pelayar ini sahaja.',
    pairName: 'Namanya',
    pairGo: 'Bandingkan',
    pairExample: 'Guna contoh Mei Ling',
    pairExampleName: 'Mei Ling',
    other: 'Dia',
    addPair: 'Tambah orang',
    removePair: 'Buang orang ini',
    childType: 'Jenis carta anak',
    childLunar: 'Saya hanya tahu tarikh lahir lunar anak',
    childEdge:
      'Waktu lahir anak tepat di sempadan dua waktu BaZi. Beza beberapa minit boleh mengubah hasilnya. Sebaiknya semak sijil kelahiran.',
    childBoundary: 'Anak lahir hampir waktu pertukaran bulan suria. Sila semak waktu dalam sijil lahir.',
    childName: 'Anak',
    childKind: 'Apakah hubungan orang ini dengan anak?',
    childTab: 'Tentang anak',
    childGo: 'Baca BaZi anak',
    kind: 'Siapakah dia kepada anda?',
    timeUnknownPair: 'Waktu lahirnya tidak diketahui, jadi tiang jam tidak dikira.',
  },
};

import type { Locale } from '../data/repository';
import { tr } from './common';
import type { Emphasis } from './ziweiInsightStars';

// Palace order follows the natal protocol. A star combination determines
// which distinction matters in that domain, even when read as a trine.
export function palaceReadings(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return [
    {
      lead: t(
        '自己做主的事，得分清哪些后果也由自己承担',
        'Separate your own decisions from consequences you can actually take on',
        'Bezakan keputusan sendiri daripada kesan yang mampu ditanggung',
        'சொந்த முடிவில் எந்த விளைவுக்குப் பொறுப்பேற்க முடியும் என்பதே முக்கியம்',
      ),
      sustain: t(
        '看自己的取舍，长久留给一件事的时间比一时的热情更有分量',
        'Time set aside consistently says more about priorities than initial enthusiasm',
        'Masa yang kerap diluangkan lebih mencerminkan keutamaan daripada semangat awal',
        'ஆரம்ப ஆர்வத்தைக் காட்டிலும் தொடர்ந்து ஒதுக்கும் நேரத்தில் முன்னுரிமை தெரிகிறது',
      ),
      agree: t(
        '做选择时，自己的意愿和顾全别人的部分值得分开看',
        'Distinguish your preference from the concessions you make for others',
        'Bezakan kehendak sendiri daripada tolak ansur demi orang lain',
        'சொந்த விருப்பத்தையும் பிறருக்காகச் செய்யும் விட்டுக்கொடுப்பையும் பிரித்துப் பாருங்கள்',
      ),
      adapt: t(
        '改变主意时，留意究竟是目标变了，还是换条路更合适',
        'A change of course may serve the same aim or reflect a new one',
        'Perubahan cara mungkin menuju matlamat lama atau mencerminkan tujuan baharu',
        'பாதை மாறும்போது இலக்கும் மாறியதா என்பதைப் பிரித்தறியலாம்',
      ),
    },
    {
      lead: t(
        '手足间有人牵头，不等于他能替其他人作主',
        'Taking the lead among siblings does not give someone everyone else’s vote',
        'Menyelaras hal adik-beradik tidak bermakna boleh memutuskan bagi semua',
        'உடன்பிறந்தோரில் ஒருவரின் ஒருங்கிணைப்பு அனைவருக்காகவும் முடிவெடுக்கும் உரிமையைத் தராது',
      ),
      sustain: t(
        '手足间的支持，要把临时帮忙和长期分担分开算',
        'One favour between siblings differs from an ongoing share of the work',
        'Bantuan sekali antara adik-beradik berbeza daripada tugas berterusan',
        'உடன்பிறந்தோரின் ஒருமுறை உதவியும் தொடர் பொறுப்பும் வேறு',
      ),
      agree: t(
        '手足之间，彼此觉得公平的分法未必是平分',
        'A fair split among siblings may differ from equal shares',
        'Pembahagian adil antara adik-beradik tidak semestinya sama rata',
        'உடன்பிறந்தோரிடையே நியாயமான பங்கு எப்போதும் சம பங்காக இருக்க வேண்டியதில்லை',
      ),
      adapt: t(
        '各人处境变了，手足间原有的分工也有重谈的余地',
        'When circumstances change, siblings can revisit old arrangements',
        'Apabila keadaan berubah, adik-beradik boleh menilai semula pembahagian tugas',
        'சூழல் மாறினால் உடன்பிறந்தோர் பழைய வேலைப் பங்கீட்டை மாற்றலாம்',
      ),
    },
    {
      lead: t(
        '亲密关系里，一人牵头安排和两人共同拍板可以并存',
        'One partner can organise while both retain a say',
        'Seorang boleh menyelaras sambil kedua-duanya tetap membuat keputusan bersama',
        'ஒருவர் ஏற்பாடு செய்தாலும் இருவரும் சேர்ந்து முடிவு செய்யலாம்',
      ),
      sustain: t(
        '伴侣间的投入，除了大事上的承诺，也包括平日谁在补位',
        'Everyday cover for a partner counts alongside major promises',
        'Mengambil alih tugas harian pasangan juga penting seperti janji besar',
        'பெரிய உறுதிகளோடு துணையின் அன்றாடச் சுமையைப் பகிர்வதும் முக்கியம்',
      ),
      agree: t(
        '谈到共同安排，愿意迁就一次和愿意长期照办有差别',
        'One compromise with a partner need not become a standing agreement',
        'Tolak ansur sekali dengan pasangan tidak semestinya menjadi persetujuan tetap',
        'துணைக்கு ஒருமுறை விட்டுக்கொடுப்பது நிரந்தர ஒப்புதலாகாது',
      ),
      adapt: t(
        '两人的节奏有变，原先的承诺和可以调整的做法要分开谈',
        'When routines change, separate the commitment from how the couple fulfils it',
        'Apabila rutin berubah, bezakan janji pasangan daripada cara menunaikannya',
        'வழக்கம் மாறினால் இருவரின் உறுதியையும் அதை நிறைவேற்றும் முறையையும் தனியே பார்க்கலாம்',
      ),
    },
    {
      lead: t(
        '照料晚辈时，替他挡风险和让他自己做选择各有边界',
        'Protecting someone younger still leaves room for their own decisions',
        'Menjaga orang lebih muda masih memberi ruang untuk pilihannya',
        'இளையவரைப் பாதுகாக்கும்போதும் அவருக்குத் தேர்வு செய்ய இடம் உண்டு',
      ),
      sustain: t(
        '照料晚辈时，接送、陪伴等反复要做的小事也算投入',
        'Regular rides and time together count as care for a younger person',
        'Menghantar dan meluangkan masa dengan yang muda juga usaha penjagaan',
        'இளையவரை அழைத்துச் செல்வதும் உடன் இருப்பதும் பராமரிப்பின் பகுதிகள்',
      ),
      agree: t(
        '晚辈真正接受的帮助，和长辈愿意给的帮助可能不同',
        'A younger person may welcome different help from what elders offer',
        'Bantuan yang diterima orang muda mungkin berbeza daripada tawaran orang tua',
        'பெரியவர் வழங்கும் உதவியும் இளையவர் ஏற்கும் உதவியும் மாறலாம்',
      ),
      adapt: t(
        '晚辈渐能独立时，照料也可以从代办转成在旁支持',
        'Care can shift from doing things for someone younger to backing their efforts',
        'Apabila yang muda berdikari, bantuan boleh beralih kepada sokongan',
        'இளையவர் சுயமாகச் செயல்படும்போது செய்து கொடுப்பது ஆதரவாக மாறலாம்',
      ),
    },
    {
      lead: t(
        '共同开支里，付款的人和有权决定用途的人未必相同',
        'Paying a shared bill and deciding what it covers are separate roles',
        'Membayar bil bersama dan menentukan kegunaannya ialah peranan berbeza',
        'பொதுச் செலவைச் செலுத்துவதும் அதன் பயன்பாட்டை முடிவு செய்வதும் தனிப் பொறுப்புகள்',
      ),
      sustain: t(
        '衡量一笔开支，要连同日后持续要付的部分一起看',
        'The cost of a choice includes recurring commitments',
        'Kos sesuatu pilihan termasuk belanja berulang',
        'ஒரு தேர்வின் செலவில் தொடரும் கட்டணங்களும் அடங்கும்',
      ),
      agree: t(
        '共用的钱，出多少、怎么用、谁记账是三件事',
        'Contributions, spending rights and record keeping are separate matters',
        'Sumbangan, hak berbelanja dan catatan kira-kira ialah hal berasingan',
        'பங்களிப்பு, செலவிடும் உரிமை, கணக்குப் பதிவு மூன்றும் வேறு',
      ),
      adapt: t(
        '尝试新做法时，一次性开销和往后的固定负担要分清',
        'A trial expense can differ from a recurring commitment',
        'Belanja percubaan berbeza daripada tanggungan tetap',
        'முயற்சிக்கான ஒருமுறை செலவும் தொடர் செலவும் வேறு',
      ),
    },
    {
      lead: t(
        '只谈作息，临时多接一件事，也得明确哪件事可以推后',
        'For daily routines, an urgent task needs a decision on what can wait',
        'Dalam rutin harian, tugas segera memerlukan keputusan tentang apa yang boleh ditunda',
        'அன்றாடத்தில் அவசரப் பணி வந்தால் எதைத் தள்ளலாம் என்பது முக்கியம்',
      ),
      sustain: t(
        '只看日常负荷，固定能留出的空当比偶尔的清闲更能说明节奏',
        'For routine workload, regular breaks reveal more than an occasional free day',
        'Bagi beban harian, rehat tetap lebih bermakna daripada masa lapang sekali-sekala',
        'அன்றாடப் பணிச்சுமையில் அவ்வப்போது கிடைக்கும் ஓய்வைவிட வழக்கமான இடைவேளை முக்கியம்',
      ),
      agree: t(
        '这里只谈作息，轮流分担要以双方实际能空出的时间为准',
        'For daily routines, shared shifts depend on real availability',
        'Dalam rutin harian, giliran bergantung pada masa sebenar yang ada',
        'அன்றாடப் பொறுப்பை மாறிமாறி ஏற்க இருவருக்கும் நேரம் தேவை',
      ),
      adapt: t(
        '只就作息而言，新安排占去的常是原本留来休息的空当',
        'In a daily schedule, a new activity can displace a planned break',
        'Dalam jadual harian, kegiatan baharu boleh mengambil masa rehat',
        'அன்றாட அட்டவணையில் புதிய செயல் ஓய்வு நேரத்தை எடுத்துக்கொள்ளலாம்',
      ),
    },
    {
      lead: t(
        '到了新环境，别人交来的责任要和自己能调动的权限对照',
        'In a new setting, compare assigned duties with actual authority',
        'Dalam suasana baharu, bandingkan tugas dengan kuasa sebenar',
        'புதிய சூழலில் பொறுப்புக்கு ஏற்ப அதிகாரம் உள்ளதா என்று பார்க்கலாம்',
      ),
      sustain: t(
        '外出办事，路途、等候和交接都占用时间',
        'Away from familiar ground, allow for travel, waiting and handovers',
        'Di luar, perjalanan, menunggu dan serahan tugas semuanya mengambil masa',
        'வெளியில் பயணம், காத்திருப்பு, பொறுப்பு மாற்றம் அனைத்துக்கும் நேரம் தேவை',
      ),
      agree: t(
        '换了环境，熟人间的默契未必适用于新伙伴',
        'New contacts may not share the assumptions of familiar ones',
        'Kenalan baharu mungkin tidak berkongsi kefahaman rakan lama',
        'பழையவர்களிடையே இயல்பான புரிதல் புதியவர்களிடம் இருக்காமல் போகலாம்',
      ),
      adapt: t(
        '到陌生地方，先看哪些旧经验还用得上，哪些条件已不同',
        'In unfamiliar surroundings, check which past experience still applies',
        'Di tempat baharu, semak pengalaman lama yang masih sesuai',
        'புதிய இடத்தில் எந்தப் பழைய அனுபவம் இன்னும் பொருந்தும் என்பதைப் பார்க்கலாம்',
      ),
    },
    {
      lead: t(
        '朋友间出面张罗，也要留给各人自己答应的余地',
        'Organising for friends still leaves each person a choice',
        'Mengatur hal rakan masih memberi setiap orang pilihan',
        'நண்பர்களுக்காக ஏற்பாடு செய்தாலும் ஒவ்வொருவருக்கும் தேர்வு உண்டு',
      ),
      sustain: t(
        '看朋友间的往来，临时救急和长久互助是两种分量',
        'Emergency help and lasting support are different commitments among friends',
        'Bantuan kecemasan dan sokongan berterusan antara rakan berbeza',
        'நண்பருக்கு அவசர உதவியும் நீண்ட ஆதரவும் வேறு',
      ),
      agree: t(
        '朋友间说好帮忙，最好也说清帮到哪一步',
        'An offer to help a friend is clearer with a stopping point',
        'Tawaran menolong rakan lebih jelas jika hadnya diketahui',
        'நண்பருக்கு உதவும் வரம்பைத் தெளிவுபடுத்தலாம்',
      ),
      adapt: t(
        '新认识的人带来新选择，合作前还要看彼此能投入多少',
        'New contacts bring options, but collaboration takes time on both sides',
        'Kenalan baharu memberi pilihan, kerjasama memerlukan masa kedua-dua pihak',
        'புதிய அறிமுகம் வாய்ப்பைத் தரலாம், இணைந்து செயல்பட இருவருக்கும் நேரம் தேவை',
      ),
    },
    {
      lead: t(
        '工作中，对结果负责的人也得有权调整人手和进度',
        'At work, accountability requires a say over staffing and timing',
        'Di tempat kerja, tanggungjawab memerlukan kuasa menyusun tenaga dan masa',
        'வேலையில் பலனுக்குப் பொறுப்பேற்பவருக்கு ஆட்களையும் நேரத்தையும் மாற்றும் உரிமை தேவை',
      ),
      sustain: t(
        '衡量工作量，要算上交付之后的维护和交接',
        'Workload includes upkeep and handover after delivery',
        'Beban kerja termasuk penyelenggaraan dan serahan selepas siap',
        'பணி முடிந்தபின் பராமரிப்பும் ஒப்படைப்பும் வேலைச் சுமையில் அடங்கும்',
      ),
      agree: t(
        '工作分歧常能拆成两层，谁定标准、谁确认已经达标',
        'At work, distinguish who sets the standard from who signs off',
        'Dalam kerja, bezakan penentu piawai daripada pemberi kelulusan',
        'பணியில் தரத்தை நிர்ணயிப்பவரும் ஏற்றுக்கொள்பவரும் வேறாக இருக்கலாம்',
      ),
      adapt: t(
        '工作改流程时，不妨先分清哪些成果仍要照常交付',
        'When a process changes, identify which deliverables still stand',
        'Apabila proses berubah, kenal pasti hasil yang tetap diperlukan',
        'வேலை முறை மாறும்போதும் எந்தப் பணிகளை முடித்துத் தர வேண்டும் என்பது முக்கியம்',
      ),
    },
    {
      lead: t(
        '家里牵头安排的人，也要给同住者保留决定空间',
        'Someone coordinating the household can still give others a say',
        'Penyelaras rumah juga boleh memberi penghuni lain suara',
        'வீட்டை ஒருங்கிணைப்பவர் உடன் வாழ்பவர்களின் கருத்துக்கும் இடம் தரலாம்',
      ),
      sustain: t(
        '家里能长久维持的安排，要算上收拾和保养的工夫',
        'A lasting home arrangement accounts for cleaning and upkeep',
        'Susunan rumah yang berkekalan mengambil kira kerja mengemas dan menjaga',
        'நீடிக்கும் வீட்டு ஏற்பாட்டில் சுத்தமும் பராமரிப்பும் இடம் பெறும்',
      ),
      agree: t(
        '共用空间里，方便一个人的安排也可能占了另一个人的清静',
        'In shared spaces, convenience for one can cost another quiet time',
        'Di ruang bersama, kemudahan seorang boleh menjejaskan ketenangan orang lain',
        'பொது இடத்தில் ஒருவரின் வசதி மற்றவரின் அமைதியைக் குறைக்கலாம்',
      ),
      adapt: t(
        '同住者的作息变了，共用空间也可以分时调整',
        'Shared space can follow changing household schedules',
        'Ruang bersama boleh disesuaikan mengikut perubahan jadual penghuni',
        'வீட்டாரின் நேரம் மாறும்போது பொது இடப் பயன்பாடும் மாறலாம்',
      ),
    },
    {
      lead: t(
        '自己支配的闲暇，和随时等人来找的空当有差别',
        'Free time you control differs from time spent on call',
        'Masa lapang sendiri berbeza daripada masa menunggu panggilan',
        'சொந்த ஓய்வு நேரமும் அழைப்புக்காகக் காத்திருக்கும் நேரமும் வேறு',
      ),
      sustain: t(
        '真正能反复享受的消遣，还得看平时留不留得出时间',
        'A lasting pastime needs time in an ordinary week',
        'Hobi berterusan memerlukan masa dalam minggu biasa',
        'தொடரும் பொழுதுபோக்குக்கு வழக்கமான வாரத்திலும் நேரம் தேவை',
      ),
      agree: t(
        '大家都喜欢的活动，未必刚好是自己觉得放松的方式',
        'A group favourite may differ from what you find restful',
        'Kegemaran ramai mungkin berbeza daripada cara anda berehat',
        'குழுவுக்குப் பிடித்த செயல் உங்களுக்கு ஓய்வு தரும் முறையிலிருந்து மாறலாம்',
      ),
      adapt: t(
        '消遣带来的新鲜感和真正能放下牵挂的时刻值得分开看',
        'Novelty and time to switch off offer different kinds of enjoyment',
        'Keseronokan baharu berbeza daripada masa untuk melepaskan fikiran',
        'புதுமையின் மகிழ்ச்சியும் கவலையின்றி ஓய்வெடுப்பதும் வேறு',
      ),
    },
    {
      lead: t(
        '长辈愿意指路，最后拍板和承担后果的仍需说清',
        'Advice from elders leaves open who decides and carries the outcome',
        'Nasihat orang tua masih memerlukan kejelasan tentang siapa yang memutuskan',
        'மூத்தோர் வழிகாட்டினாலும் முடிவுக்கும் விளைவுக்கும் பொறுப்பு யாருடையது எனத் தெளிவுபடுத்தலாம்',
      ),
      sustain: t(
        '与长辈互相照应，平日能维持的陪伴和临时支援要分开看',
        'Regular time with elders differs from occasional help',
        'Masa tetap bersama orang tua berbeza daripada bantuan sekali-sekala',
        'மூத்தோருடன் வழக்கமாகச் செலவிடும் நேரமும் அவ்வப்போது உதவுவதும் வேறு',
      ),
      agree: t(
        '尊重长辈的意见，也可以保留自己不同的判断',
        'Respecting elders’ advice can coexist with a different judgement',
        'Menghormati pandangan orang tua masih membolehkan penilaian sendiri',
        'மூத்தோர் கருத்தை மதித்தும் தனிப்பட்ட முடிவைத் தக்கவைக்கலாம்',
      ),
      adapt: t(
        '长辈传下的做法，可以保留用意，再按今天的条件调整',
        'A family custom can keep its purpose while its form changes',
        'Amalan keluarga boleh mengekalkan tujuan sambil mengubah cara',
        'குடும்ப வழக்கத்தின் நோக்கத்தைக் காத்து முறையை மாற்றலாம்',
      ),
    },
  ] satisfies Record<Emphasis, string>[];
}

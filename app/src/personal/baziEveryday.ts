import type { Locale } from '../data/repository';

// The same verified interaction chooses both the interpretation and its
// illustration. These are possible situations, never biographical events.
type Illustration = readonly [focus: string, example: string, check: string];
export type Situation = keyof typeof situations;
export function everyday(situation: Situation, locale: Locale) {
  const [main, example, check] = situations[situation][locale];
  return { main, example, check };
}

const situations = {
  scope: {
    'zh-Hans': [
      '任务突然加重时，经验也许够用，难处却可能在于能不能自己决定哪些事可以暂缓。',
      '假如交付日提前，你可以照旧经验重排进度。但要把其中一项留到下次，可能还得等别人点头。',
      '若有类似经历，可以比较赶工和等待批准各花了多久。如果当时能自己调整范围，权限就未必是问题。',
    ],
    en: [
      'Experience can help you solve a difficult task. Decision rights may not grow with responsibility.',
      'An earlier deadline may be easy to plan for, yet deferring one item might still need approval.',
      'Think of a deadline change. If you could adjust the scope yourself, time may have been the constraint.',
    ],
    ms: [
      'Pengalaman membantu menyelesaikan tugas sukar. Kuasa membuat keputusan juga wajar dibandingkan dengan tanggungjawab.',
      'Apabila tarikh akhir diawalkan, pengalaman membantu menyusun jadual. Menangguhkan satu tugas mungkin masih memerlukan kelulusan.',
      'Ingat satu perubahan tarikh. Jika anda bebas mengubah skop, mungkin masa yang terhad.',
    ],
    ta: [
      'அனுபவம் கடினமான வேலையைச் செய்ய உதவலாம். பொறுப்புடன் முடிவெடுக்கும் உரிமையும் கிடைத்ததா என்பதும் முக்கியம்.',
      'கெடு முன்னதாக வந்தால் பழைய அனுபவத்தால் திட்டமிடலாம். ஒரு பகுதியை ஒத்திவைக்க மற்றவர் ஒப்புதல் தேவைப்படலாம்.',
      'கெடு மாறிய ஒரு முறையை நினைவில் கொள்ளுங்கள். பணியின் அளவை நீங்களே மாற்ற முடிந்திருந்தால் நேரமே தடையாக இருந்திருக்கலாம்.',
    ],
  },
  practice: {
    'zh-Hans': [
      '一套做法用熟了，换个条件还能做得准，才更有把握应付新的要求。',
      '比如要加快验货，可以用同一套步骤核对两箱货，一箱全是同款，另一箱是混装的。',
      '比较两次花的时间和漏掉的货品。若只有同款那箱又快又准，这套办法用在混装货上可能还得调整。',
    ],
    en: [
      'A familiar method is easier to trust under pressure if it still works when conditions change.',
      'To check deliveries faster, imagine using the same steps for two boxes, one of identical items and one mixed.',
      'Compare the time taken and items missed. If only the first box was quick and accurate, the method may need adjusting for mixed orders.',
    ],
    ms: [
      'Cara yang biasa digunakan lebih meyakinkan apabila masih berkesan walaupun keadaan berubah.',
      'Misalnya, untuk mempercepat semakan barang, gunakan langkah yang sama bagi dua kotak, satu berisi barang sejenis dan satu lagi barang campuran.',
      'Bandingkan masa dan barang yang terlepas pandang. Jika hanya kotak pertama dapat disemak dengan cepat dan tepat, cara itu mungkin perlu diubah untuk barang campuran.',
    ],
    ta: [
      'சூழல் மாறினாலும் பழகிய முறை துல்லியமாகப் பலன் தந்தால் அவசர நேரத்தில் அதை நம்பலாம்.',
      'பொருட்களை விரைவாகச் சரிபார்க்க ஒரே முறையை இரு பெட்டிகளில் பயன்படுத்துவதாகக் கொள்வோம். ஒன்றில் ஒரே வகை, மற்றதில் பல வகைப் பொருட்கள்.',
      'எடுத்த நேரத்தையும் விடுபட்ட பொருட்களையும் ஒப்பிடுங்கள். முதல் பெட்டியில் மட்டும் வேகமும் துல்லியமும் இருந்தால் பல வகைப் பொருட்களுக்கு முறையை மாற்ற வேண்டியிருக்கலாம்.',
    ],
  },
  revise: {
    'zh-Hans': [
      '检查时没能发现问题，可以先分清是漏做了一步，还是要求本身没写全。',
      '比如验货时件数全对，破损的货却也过了关。原来的验收单上可能只列了数量。',
      '对照验收单和当天的记录。若单上本来就要求检查破损，先核对这一步有没有做，未必是标准的问题。',
    ],
    en: [
      'When something slips through a check, the gap could be in the instructions or in how they were followed.',
      'A delivery might pass inspection with the right item count despite visible damage. The checklist may cover quantity alone.',
      'Compare the checklist with the inspection record. If a damage check was already required, see whether it was done before questioning the standard.',
    ],
    ms: [
      'Jika kesilapan terlepas, bezakan antara arahan yang tidak lengkap dengan langkah yang tertinggal.',
      'Misalnya, bilangan barang betul tetapi barang rosak turut diterima. Mungkin senarai semak hanya menyebut kuantiti.',
      'Bandingkan senarai dengan rekod pemeriksaan. Jika kerosakan memang perlu diperiksa, lihat dahulu sama ada langkah itu dibuat.',
    ],
    ta: [
      'சோதனையில் தவறு தப்பினால், குறை விதியில் இருந்ததா அல்லது ஒரு படி விடுபட்டதா என்று பிரித்துப் பார்க்கலாம்.',
      'எடுத்துக்காட்டாக, எண்ணிக்கை சரியாக இருந்ததால் சேதமான பொருட்களும் ஏற்கப்பட்டிருக்கலாம். பட்டியலில் எண்ணிக்கை மட்டுமே இருந்திருக்கலாம்.',
      'பட்டியலை அன்றைய பதிவுடன் ஒப்பிடுங்கள். சேதத்தைச் சோதிக்க ஏற்கெனவே கூறியிருந்தால் அந்தப் படி நடந்ததா என்று முதலில் பார்க்கலாம்.',
    ],
  },
  ongoingDuty: {
    'zh-Hans': [
      '眼前的难题由你接手，往后是否也归你管，要看当初怎么分工。',
      '比如临时代班时，你可以调动当天的人手。下周怎么排班，可能仍由原来负责的人决定。',
      '看代班结束后的安排。下一次由谁定班、谁处理换班，比当天谁出面更能说明长期职责。',
    ],
    en: [
      'Handling an urgent problem once need not make it your regular responsibility.',
      'While covering a shift you might reassign staff for the day. The usual supervisor may still set next week’s schedule.',
      'Look at who sets the next schedule and approves swaps once the cover ends. That tells you more about lasting responsibility.',
    ],
    ms: [
      'Kuasa untuk mengambil alih tugas sementara mungkin berbeza daripada kuasa bagi tugas tetap.',
      'Semasa menggantikan seseorang dalam satu syif, anda mungkin boleh menyusun tugas hari itu. Jadual minggu depan mungkin masih ditentukan oleh penyelia asal.',
      'Lihat siapa yang menetapkan jadual dan meluluskan pertukaran syif selepas tugas sementara tamat. Di situ lebih jelas siapa yang bertanggungjawab secara tetap.',
    ],
    ta: [
      'அவசரத்துக்குப் பொறுப்பேற்கவும் தொடர்ந்து அந்தப் பணியை நடத்தவும் வெவ்வேறு அதிகாரம் தேவைப்படலாம்.',
      'ஒருவருக்குப் பதிலாகப் பணியாற்றும்போது அன்றைய வேலைகளைப் பிரிக்கலாம். அடுத்த வார அட்டவணையை வழக்கமான மேற்பார்வையாளரே முடிவு செய்யலாம்.',
      'தற்காலிகப் பணி முடிந்த பின் அட்டவணை அமைப்பவரையும் நேர மாற்றத்துக்கு ஒப்புதல் தருபவரையும் கவனித்தால் நிலையான பொறுப்பு யாரிடம் என்பது தெளிவாகலாம்.',
    ],
  },
  reviewTime: {
    'zh-Hans': [
      '手里能调动的资源多了，留给复核的时间反而可能变少。',
      '若多接一批订单，备料有了预算，逐项检查却还得靠原来的人。',
      '比较扩量前后的检查次数和返工记录。若两者没变，就不必把忙碌理解为把关不足。',
    ],
    en: [
      'More resources may bring more work without adding time to check it.',
      'An extra order could fund materials while the same people still handle inspections.',
      'Compare checks and rework before and after the increase. Unchanged results would weaken this reading.',
    ],
    ms: [
      'Sumber tambahan boleh membawa kerja baharu tanpa masa semakan tambahan.',
      'Tempahan baharu mungkin membiayai bahan tetapi pemeriksa tetap sama.',
      'Bandingkan semakan dan kerja semula sebelum dan selepas pertambahan itu. Jika sama, tafsiran ini kurang sesuai.',
    ],
    ta: [
      'வளங்கள் கூடினாலும் சரிபார்க்கும் நேரம் குறையலாம்.',
      'கூடுதல் ஆர்டருக்குப் பொருள் வாங்க முடிந்தாலும் சோதிப்பவர்கள் அதே நபர்களாக இருக்கலாம்.',
      'முன்பும் பின்பும் சோதனைகளையும் மறுபணியையும் ஒப்பிடுங்கள். மாற்றமில்லை என்றால் இந்த வாசிப்பு பொருந்தாமல் போகலாம்.',
    ],
  },
  backup: {
    'zh-Hans': [
      '遇到没做过的事，能否及时找到人复核，可能比手上有多少资料更关键。',
      '第一次独自值班，手册列了常见情况，少见的例外却需要有经验的人判断。',
      '回想最近一次例外。若照手册就能处理，未必需要额外支援。',
    ],
    en: [
      'For unfamiliar work, a timely second opinion can matter more than a stack of references.',
      'A handbook might cover routine shifts while an exception needs an experienced colleague.',
      'If the last exception was clear from the handbook, extra backup may not have mattered.',
    ],
    ms: [
      'Bagi tugas baharu, pandangan kedua tepat pada masa mungkin lebih berguna daripada banyak bahan.',
      'Panduan syif meliputi rutin. Kes luar biasa mungkin memerlukan rakan berpengalaman.',
      'Jika panduan sudah menjawab kes terakhir, bantuan tambahan mungkin tidak penting.',
    ],
    ta: [
      'புதிய பணியில் பல நூல்களைவிட உரிய நேரத்தில் இன்னொரு கருத்து உதவலாம்.',
      'கையேடு வழக்கமான பணிக்கு உதவும். விதிவிலக்குக்கு அனுபவமுள்ளவர் தேவைப்படலாம்.',
      'கடந்த முறை கையேடே போதியிருந்தால் கூடுதல் உதவி தேவையில்லாமல் இருக்கலாம்.',
    ],
  },
  guidance: {
    'zh-Hans': [
      '看懂要求以后，难点可能在于遇到例外时由谁作最后判断。',
      '同一份申请，有了范本就能填好。若缺少一份证明，是否接受替代材料要另作判断。',
      '回看一次退件的原因。漏填资料和没有审批权限，需要的支持不同。',
    ],
    en: [
      'A clear rule may still leave the decision on exceptions open.',
      'A sample form helps with an application. Accepting a substitute document needs a separate decision.',
      'Look at a returned form. Missing information and missing authority call for different support.',
    ],
    ms: [
      'Peraturan jelas masih boleh meninggalkan keputusan tentang pengecualian.',
      'Contoh borang membantu permohonan. Penerimaan dokumen ganti perlu diputuskan berasingan.',
      'Bezakan borang yang dipulangkan kerana maklumat kurang atau kuasa meluluskan terhad.',
    ],
    ta: [
      'விதி தெரிந்தாலும் விதிவிலக்கில் யார் முடிவெடுப்பது என்பது தெளிவாகாமல் இருக்கலாம்.',
      'மாதிரிப் படிவம் நிரப்ப உதவும். மாற்றுச் சான்றை ஏற்கத் தனி முடிவு வேண்டும்.',
      'திரும்ப வந்த படிவத்தில் தகவல் குறைந்ததா, ஒப்புதல் அதிகாரம் இல்லையா எனப் பாருங்கள்.',
    ],
  },
  recurring: {
    'zh-Hans': [
      '做出的成果一旦有人依赖，后续照料可能也会跟着来。',
      '一张临时整理的排班表，让大家省了时间。后来每次换班，也许都来找最初整理的人。',
      '对照第一次和最近一次更新，看看维护责任有没有正式交接。',
    ],
    en: [
      'A useful result can bring continuing responsibility.',
      'A one-off rota may save everyone time. Later changes might keep going back to its author.',
      'Compare the first and latest revisions to see whether upkeep was handed over.',
    ],
    ms: [
      'Hasil yang berguna boleh membawa tanggungjawab berterusan.',
      'Jadual sementara menjimatkan masa tetapi setiap perubahan mungkin kembali kepada penyusunnya.',
      'Bandingkan pindaan pertama dan terkini untuk melihat siapa yang menyelenggarakannya.',
    ],
    ta: [
      'பயனுள்ள வேலை தொடர்ந்து பொறுப்பையும் தரலாம்.',
      'ஒருமுறை உருவாக்கிய பணி அட்டவணையில் ஒவ்வொரு மாற்றமும் அதை எழுதியவரிடம் திரும்பலாம்.',
      'முதல் திருத்தத்தையும் கடைசித் திருத்தத்தையும் ஒப்பிட்டு பராமரிப்பு யாரிடம் உள்ளது எனப் பாருங்கள்.',
    ],
  },
  useful: {
    'zh-Hans': [
      '一件事做得好，和别人真正用得上，中间还隔着交接。',
      '整理一份费用清单，分类再细，若接手的人找不到原始凭据，核对仍然费时。',
      '看最近一次交接后，对方能否独立查到所需资料。',
    ],
    en: [
      'A good result becomes useful when someone else can take it over.',
      'A detailed expense list may save little time if the receipts are hard to find.',
      'Check whether the recipient could locate the records without help.',
    ],
    ms: [
      'Hasil yang baik lebih berguna jika mudah diserahkan.',
      'Senarai belanja terperinci kurang membantu jika resit sukar dicari.',
      'Lihat sama ada penerima dapat mencari rekod tanpa bantuan.',
    ],
    ta: [
      'நல்ல வேலை அடுத்தவரால் பயன்படுத்த முடிந்தால்தான் பயனாகிறது.',
      'செலவுப் பட்டியல் விரிவாக இருந்தாலும் ரசீதைத் தேட நேரம் ஆகலாம்.',
      'பெற்றவர் உதவியின்றி பதிவுகளைக் கண்டுபிடித்தாரா எனப் பாருங்கள்.',
    ],
  },
  demonstrate: {
    'zh-Hans': [
      '遇到紧迫的要求，先做出一小部分，可能更容易说明剩下的时间够不够。',
      '若一批文件必须当天核完，实际核完第一份就能估出大概还需多久。',
      '对照第一份和最费时的一份。若复杂度差很多，就不能用第一份代表整批。',
    ],
    en: [
      'A small trial can make a tight deadline easier to judge.',
      'Checking the first file in a same-day batch gives an initial time estimate.',
      'Compare the first and most difficult files before treating one as typical.',
    ],
    ms: [
      'Percubaan kecil membantu menilai tempoh yang ketat.',
      'Menyemak fail pertama memberi anggaran masa bagi kelompok yang perlu siap hari ini.',
      'Bandingkan fail pertama dengan fail paling rumit sebelum menganggapnya setara.',
    ],
    ta: [
      'சிறு சோதனை குறுகிய கெடுவை மதிப்பிட உதவும்.',
      'ஒரே நாளில் சரிபார்க்க வேண்டிய கோப்புகளில் முதலாவதை முடித்தால் நேரம் தெரியலாம்.',
      'முதல் கோப்பையும் கடினமான கோப்பையும் ஒப்பிட்டால் நேர வேறுபாடு தெரியும்.',
    ],
  },
  method: {
    'zh-Hans': [
      '做法和要求有出入时，先分清哪一步影响了结果。',
      '若一份表格总被退回，问题可能在填写步骤，也可能在两个人对合格的理解不同。',
      '比较退件原因和最后通过的版本，看看究竟改了哪里。',
    ],
    en: [
      'When practice and requirements differ, look for the step that changed the result.',
      'A form may come back repeatedly because of a missed step or differing standards.',
      'Compare the rejection note with the approved version to see what changed.',
    ],
    ms: [
      'Apabila cara kerja berbeza daripada syarat, cari langkah yang mengubah hasil.',
      'Borang mungkin berulang kali dipulangkan kerana langkah terlepas atau tafsiran berbeza.',
      'Bandingkan sebab penolakan dengan versi yang diluluskan.',
    ],
    ta: [
      'செய்முறையும் விதியும் வேறுபட்டால் விளைவை மாற்றிய படியைக் கவனிக்கலாம்.',
      'விடுபட்ட படியாலோ விதியை வேறாகப் புரிந்ததாலோ படிவம் திரும்பி வரலாம்.',
      'நிராகரிப்புக் காரணத்தையும் ஏற்கப்பட்ட வடிவத்தையும் ஒப்பிடுங்கள்.',
    ],
  },
  review: {
    'zh-Hans': [
      '多核对一次能否减少错误，取决于这次有没有新的依据。',
      '发出一份报价前，等供应方确认新价格有用，反复改同一句说明却未必有用。',
      '看最后一轮修改实际纠正了哪一项，还是只换了措辞。',
    ],
    en: [
      'Another review may help if it adds new evidence.',
      'Waiting for a price confirmation can change a quote. Rewriting the same note may not.',
      'See whether the last revision corrected a figure or just changed the wording.',
    ],
    ms: [
      'Semakan lagi berguna jika ada bukti baharu.',
      'Pengesahan harga boleh mengubah sebut harga. Mengulang suntingan ayat belum tentu membantu.',
      'Lihat sama ada angka dibetulkan atau cuma ayat berubah.',
    ],
    ta: [
      'புதிய ஆதாரம் இருந்தால் அடுத்த சரிபார்ப்பு பயனளிக்கலாம்.',
      'விலை உறுதி புதிய மதிப்பைத் தரலாம். ஒரே குறிப்பை மாற்றி எழுதுவதால் அது மாறாது.',
      'கடைசித் திருத்தத்தில் எண் மாறியதா, சொற்கள் மட்டும் மாறினவா எனப் பாருங்கள்.',
    ],
  },
  responsibility: {
    'zh-Hans': [
      '负责把事情办好的人，未必也能决定人手和费用。',
      '筹办活动时，联络场地的人要控制开支，更换场地却可能得由另一人批准。',
      '对照一次超支的原因，看看是估算有误，还是批准更改时已经太迟。',
    ],
    en: [
      'Responsibility for a result may come without control over staff or costs.',
      'A venue coordinator might track expenses while someone else approves a change of venue.',
      'Compare a cost overrun with the estimate and the approval date.',
    ],
    ms: [
      'Orang yang bertanggungjawab mungkin tidak mengawal tenaga kerja atau kos.',
      'Penyelaras tempat memantau kos tetapi pertukaran lokasi mungkin memerlukan kelulusan orang lain.',
      'Bandingkan kos berlebihan dengan anggaran dan tarikh kelulusan.',
    ],
    ta: [
      'பலனுக்குப் பொறுப்பானவருக்கு செலவைத் தீர்மானிக்கும் உரிமை இல்லாமல் இருக்கலாம்.',
      'இடம் பார்க்கும் நபர் செலவைக் கண்காணித்தாலும் இடத்தை மாற்ற மற்றவர் ஒப்புதல் தேவைப்படலாம்.',
      'கூடுதல் செலவுடன் மதிப்பீட்டையும் ஒப்புதல் தேதியையும் ஒப்பிடுங்கள்.',
    ],
  },
  learning: {
    'zh-Hans': [
      '眼前能省下的时间，可能正是后来少返工所需的准备时间。',
      '换用新设备时，少做一次练习能早点开工，遇到故障却可能停得更久。',
      '对照练习花的时间和实际停工原因。若问题出在设备本身，就不能归因于准备不足。',
    ],
    en: [
      'Time saved on preparation may be spent later on rework.',
      'Skipping a practice run can speed up a start but slow recovery from a fault.',
      'Check the cause of a stoppage. An equipment defect may have nothing to do with practice.',
    ],
    ms: [
      'Masa dijimatkan semasa persediaan mungkin digunakan untuk kerja semula.',
      'Melangkau latihan boleh mempercepat permulaan tetapi melambatkan pemulihan.',
      'Semak sebab gangguan. Kerosakan alat mungkin tiada kaitan dengan latihan.',
    ],
    ta: [
      'தயாரிப்பில் மிச்சமான நேரம் மறுபணியில் செலவாகலாம்.',
      'பயிற்சியைத் தவிர்த்தால் விரைவில் தொடங்கலாம். கோளாறைச் சரிசெய்ய நேரம் கூடலாம்.',
      'வேலை நின்ற காரணத்தைப் பாருங்கள். கருவிப் பழுதுக்குப் பயிற்சி காரணமாக இல்லாமல் இருக்கலாம்.',
    ],
  },
  handoff: {
    'zh-Hans': [
      '一起做事时，分清谁可以定稿，有时比多找一个人帮忙更省力。',
      '两人各自更新同一份名单，若没有约定以哪份为准，合并时就要重新核对。',
      '看最后一次重复修改，是两人各拿了一份旧稿，还是分工本身重叠。',
    ],
    en: [
      'Knowing who finalises shared work can help more than another pair of hands.',
      'Two edits to the same list may need reconciliation unless one copy is authoritative.',
      'Check whether duplicate work came from old copies or overlapping duties.',
    ],
    ms: [
      'Kejelasan tentang penyunting akhir boleh menjimatkan kerja.',
      'Dua orang mengemas kini senarai yang sama mungkin perlu menyemaknya semula.',
      'Lihat sama ada pertindihan berpunca daripada salinan lama atau pembahagian tugas.',
    ],
    ta: [
      'கூட்டு வேலையை இறுதி செய்பவர் யார் என்பது உழைப்பைக் குறைக்கலாம்.',
      'இருவர் ஒரே பட்டியலைத் தனியே திருத்தினால் இணைக்கும்போது மீண்டும் சரிபார்க்க வேண்டியிருக்கும்.',
      'பழைய பிரதிகளாலா, ஒரே பொறுப்பாலா வேலை இருமுறை நடந்தது எனப் பாருங்கள்.',
    ],
  },
  sharing: {
    'zh-Hans': [
      '能各自把事情办好，和愿意一起决定钱怎么花，是两回事。',
      '合办一次出游，一个人先垫了车费，另一个人负责排行程。若要临时改票，垫款的人未必能独自决定。',
      '回看改票前谁提议、谁确认、谁付差额。三者若早就约定好了，分工不同也未必有分歧。',
    ],
    en: [
      'Working independently and deciding how to spend together are separate skills.',
      'On a trip, one person may pay the fare while another plans the route. Changing a ticket can involve both.',
      'Compare who proposed, approved and paid for the change. Different roles may have been agreed.',
    ],
    ms: [
      'Bekerja sendiri dan memutuskan belanja bersama ialah dua perkara.',
      'Seorang mungkin mendahulukan tambang sementara seorang lagi merancang perjalanan. Menukar tiket melibatkan kedua-duanya.',
      'Lihat siapa mencadang, meluluskan dan membayar. Peranan berbeza mungkin sudah dipersetujui.',
    ],
    ta: [
      'தனியே வேலை செய்வதும் செலவை இணைந்து முடிவு செய்வதும் வேறு.',
      'பயணத்தில் ஒருவர் கட்டணம் செலுத்தலாம். மற்றவர் பாதையைத் திட்டமிடலாம். சீட்டை மாற்ற இருவரும் தேவைப்படலாம்.',
      'மாற்றம் சொன்னவர், ஏற்றவர், தொகை செலுத்தியவர் யாரெனப் பாருங்கள். வேறுபாடு ஒப்புக்கொண்டதாக இருக்கலாம்.',
    ],
  },
  workload: {
    'zh-Hans': [
      '交出的数量一样，实际承担的难度可能相差很远。',
      '两人各处理十份申请，其中一人还要逐项补齐证明。',
      '把补件次数和实际用时放在一起看。若相近，就没有充分理由说分工不均。',
    ],
    en: [
      'Equal totals can hide different workloads.',
      'Two people handle ten applications each, but one may also chase missing documents.',
      'Compare follow-ups and time spent before concluding the workload differed.',
    ],
    ms: [
      'Jumlah yang sama mungkin menyembunyikan beban berbeza.',
      'Dua orang memproses sepuluh permohonan setiap seorang, tetapi hanya seorang perlu mencari dokumen.',
      'Bandingkan susulan dan masa sebelum menyimpulkan beban tidak seimbang.',
    ],
    ta: [
      'எண்ணிக்கை சமமானாலும் சிரமம் மாறலாம்.',
      'இருவரும் பத்து விண்ணப்பங்களைச் சரிபார்க்கலாம். ஒருவர் கூடுதலாக ஆவணங்களைப் பெற வேண்டியிருக்கலாம்.',
      'பின்தொடர்ந்த முறைகளையும் நேரத்தையும் ஒப்பிட்டே சுமையை மதிப்பிடலாம்.',
    ],
  },
  sources: {
    'zh-Hans': [
      '有经验可借鉴时，仍要分清哪些结论来自同一份资料。',
      '两个人都记得相同的截止日期，可能只是看过同一条旧通知。',
      '查一查两人依据的通知日期，看看后来有没有更新。',
    ],
    en: [
      'Shared experience can make it easy to miss a shared source.',
      'Two people may remember the same deadline from one outdated notice.',
      'Check the dates of their sources and whether an update followed.',
    ],
    ms: [
      'Pengalaman bersama mungkin berpunca daripada sumber yang sama.',
      'Dua orang mungkin mengingati tarikh akhir daripada notis lama yang sama.',
      'Semak tarikh notis dan sama ada terdapat kemas kini.',
    ],
    ta: [
      'ஒரே அனுபவம் ஒரே ஆதாரத்திலிருந்தும் வரலாம்.',
      'இருவரும் ஒரே பழைய அறிவிப்பைப் பார்த்ததால் ஒரே கெடு நினைவில் இருக்கலாம்.',
      'அறிவிப்புத் தேதியையும் அதன் பின் புதுப்பிப்பு வந்ததா என்பதையும் பாருங்கள்.',
    ],
  },
  flexible: {
    'zh-Hans': [
      '安排资源时，名义上还有多少，和今天能挪用多少，往往不同。',
      '一周看似还有两个空档，其中一个可能早就留给固定的接送安排。',
      '对照日历里能移动和不能移动的约定，看看可自由安排的时间还剩多少。',
    ],
    en: [
      'What is available on paper may already be committed.',
      'One of two free periods might already be reserved for a regular pickup.',
      'Compare flexible and fixed commitments on the calendar.',
    ],
    ms: [
      'Masa yang nampak lapang mungkin sudah diperuntukkan.',
      'Satu daripada dua slot kosong mungkin untuk menjemput ahli keluarga.',
      'Bandingkan jadual tetap dengan masa yang boleh diubah.',
    ],
    ta: [
      'காலியாகத் தெரியும் நேரம் ஏற்கெனவே ஒதுக்கப்பட்டிருக்கலாம்.',
      'இரண்டு இடைவெளிகளில் ஒன்று வழக்கமான பயணத்துக்கு ஒதுக்கப்பட்டிருக்கலாம்.',
      'மாற்றக்கூடிய நேரத்தையும் நிலையான நேரத்தையும் ஒப்பிடுங்கள்.',
    ],
  },
} as const satisfies Record<string, Record<Locale, Illustration>>;

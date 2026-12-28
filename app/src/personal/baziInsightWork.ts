import type { Locale } from '../data/repository';
import { branches, tr } from './common';
import { everyday, type Situation } from './baziEveryday';
import { baziLabels } from './baziLabels';
import type { BaZiInsight, Placement } from './baziInsightFacts';

// Short, parallel readings for the ten verified roles in protocol order.
// These describe one emphasis, not a personality or a strength ranking.
export function roleThemes(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return [
    t('各自作主', 'independent decisions', 'keputusan sendiri', 'தனி முடிவுகள்'),
    t(
      '共同投入和分配',
      'shared contributions and allocation',
      'sumbangan dan agihan bersama',
      'கூட்டுப் பங்களிப்பும் பங்கீடும்',
    ),
    t('用熟练的做法拿出成果', 'putting a skill to use', 'penggunaan kemahiran', 'திறனைப் பயன்படுத்துதல்'),
    t('指出做法中的问题', 'questioning a method', 'mempersoalkan kaedah', 'முறையில் உள்ள குறைகளைச் சுட்டுதல்'),
    t(
      '灵活调配资源',
      'flexible use of resources',
      'penggunaan sumber yang fleksibel',
      'வளங்களை மாற்றிப் பயன்படுத்துதல்',
    ),
    t('稳定的投入', 'steady commitments', 'komitmen berterusan', 'தொடர்ந்த பங்களிப்பு'),
    t('眼前的压力', 'urgent demands', 'tuntutan mendesak', 'உடனடி நெருக்கடி'),
    t(
      '明确的职责和标准',
      'defined duties and standards',
      'tugas dan piawaian yang jelas',
      'தெளிவான கடமைகளும் விதிகளும்',
    ),
    t('独立思考', 'independent analysis', 'pemikiran sendiri', 'சுய சிந்தனை'),
    t(
      '已有的经验和支持',
      'established knowledge and support',
      'pengetahuan dan sokongan sedia ada',
      'அனுபவமும் ஆதரவும்',
    ),
  ];
}

// The order below is editorial. It selects an interaction to explain, never
// an element weight or a qualification for a classical chart structure.
export function workReading(
  chart: BaZiInsight,
  locale: Locale,
  name: (p: Placement) => string,
  master: string,
) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const describe = (topic: Situation, work: string) => ({ work, ...everyday(topic, locale) });
  const labels = baziLabels(locale);
  const themes = roleThemes(locale);
  const location = (p: Placement) =>
    locale === 'zh-Hans' ? ['年干', '月干', '日干', '时干'][p.index]! : labels.names[p.index]!;
  const placed = (p: Placement) => location(p) + (locale === 'zh-Hans' ? '' : ' ') + name(p);
  const at = (family: number) => chart.visible.find((p) => p.family === family);
  const peer = at(0),
    craft = at(1),
    wealth = at(2),
    authority = at(3),
    seal = at(4);
  if (authority && seal) {
    const a = name(authority),
      b = name(seal);
    const path = t(
      `${a}克${master}，同时又生${b}，后者再生${master}。`,
      `${a} restrains ${master} but also feeds ${b}, which in turn supports ${master}. `,
      `${a} mengawal ${master} dan menjana ${b}, yang seterusnya menyokong ${master}. `,
      `${a} என்பது ${master} ஐக் கட்டுப்படுத்துவதோடு ${b} ஐ வளர்க்கிறது. அது மீண்டும் ${master} க்கு ஆதரவளிக்கிறது. `,
    );
    if (craft) {
      // Both output stems check the controller. The existing Ten God
      // distinguishes practising a method from questioning a criterion.
      const check = t(
        `${placed(craft)}又能制约${a}。`,
        `${placed(craft)} also checks ${a}. `,
        `${placed(craft)} juga mengawal ${a}. `,
        `${placed(craft)} கூட ${a} ஐக் கட்டுப்படுத்துகிறது. `,
      );
      const method =
        seal.god === 9
          ? t(
              '正印借指学来的方法',
              'Direct Resource suggests a learned method',
              'Sumber langsung merujuk kepada kaedah yang dipelajari',
              'நேரடி வளம் கற்ற முறையைக் குறிக்கிறது',
            )
          : t(
              '偏印借指自己琢磨出的办法',
              'Indirect Resource suggests a method worked out independently',
              'Sumber tidak langsung merujuk kepada kaedah yang difikirkan sendiri',
              'மறைமுக வளம் தானாகச் சிந்தித்துக் கண்ட முறையைக் குறிக்கிறது',
            );
      const basis = path + check + method;
      if (craft.god === 2)
        return describe(
          'practice',
          basis +
            t(
              '，食神侧重把方法用熟。换了条件再做一遍，能看出这套方法能否稳定达到要求。',
              '. Eating God suggests putting it into practice. Repeated results can show whether a method meets the demand reliably.',
              '. Dewa makanan menekankan kemahiran menggunakannya. Hasil berulang boleh menunjukkan sama ada kaedah itu mampu memenuhi tuntutan secara konsisten.',
              '. உணவுக் கடவுள் அதைத் திறம்படச் செயல்படுத்துவதைக் குறிக்கிறார். மீண்டும் செய்தாலும் எதிர்பார்த்த பலன் கிடைக்கிறதா என்று பார்க்கலாம்.',
            ),
        );
      return describe(
        'revise',
        basis +
          t(
            '，伤官侧重发现做法中的问题。若照规定做了仍有差错，可以反过来看看要求本身有没有遗漏。',
            '. Hurting Officer suggests examining a flaw. If problems remain even when the method is followed, the standard itself may miss something.',
            '. Pencabar pegawai menekankan usaha mengenal pasti kelemahan. Jika prosedur dipatuhi tetapi masalah kekal, syarat itu sendiri mungkin tidak lengkap.',
            '. அதிகாரிக்கு எதிர்ப்பு என்பது இங்கு செய்முறையில் குறையைக் காண்பது. முறையைப் பின்பற்றியும் தவறு ஏற்பட்டால் விதியிலேயே ஏதாவது விடுபட்டிருக்கலாம்.',
          ),
      );
    }
    if (wealth)
      return describe(
        'reviewTime',
        path +
          t(
            `${name(wealth)}却一面生${a}，一面克${b}。项目扩大时，责任可能先增加，留给学习、复核的时间反而被挤掉。`,
            `${name(wealth)} feeds ${a} and checks ${b}. A larger project may bring extra obligations while squeezing time to learn or review.`,
            `${name(wealth)} menjana ${a} tetapi mengawal ${b}. Projek lebih besar boleh menambah tanggungjawab sambil mengurangkan masa belajar dan menyemak.`,
            `${name(wealth)} என்பது ${a} ஐ வளர்த்து ${b} ஐக் கட்டுப்படுத்துகிறது. திட்டம் விரிவடையும்போது பொறுப்பு அதிகரித்து, கற்கவும் சரிபார்க்கவும் நேரம் குறையலாம்.`,
          ),
      );
    if (chart.supportingSeason && chart.roots.includes(2))
      return describe(
        'scope',
        path +
          t(
            `月支${branches[chart.monthMain!.branch]}的本气${chart.monthMain!.family === 0 ? '与' + master + '同属' + labels.elements[chart.day.element] : '生' + master}，日支${branches[chart.day.branch]}里也藏有${labels.elements[chart.day.element]}。${authority.god === 6 ? '七杀' : '正官'}可借指外部要求，${seal.god === 9 ? '正印' : '偏印'}借指知识和方法。前者生后者，可以理解为压力促使人调用经验。能不能改要求，还要看实际分工。`,
            'The month supports a day element rooted in its own branch. The first role suggests outside demands, the second the expertise to meet them. Pressure may bring that knowledge into play. Authority depends on the actual duties.',
            'Bulan menyokong unsur hari yang berakar pada cabang sendiri. Peranan pertama merujuk tuntutan luar, yang kedua kepakaran untuk memenuhinya. Tekanan mendorong penggunaan ilmu, tetapi kuasa bergantung pada tugas sebenar.',
            'மாதம் தனது கிளையில் வேருள்ள நாள் தனிமத்தை ஆதரிக்கிறது. முதல் நிலை வெளித் தேவையையும் அடுத்தது அதைச் சமாளிக்கும் திறனையும் குறிக்கலாம். அழுத்தம் அனுபவத்தைப் பயன்படுத்தத் தூண்டலாம். அதிகாரம் பணிப்பிரிவைப் பொறுத்தது.',
          ),
      );
    if (!chart.roots.length)
      return describe(
        'backup',
        path +
          t(
            '已知地支未见日主的根。面对高要求，培训、授权和复核能否真的到位，比表面上有人指导更关键，不能把这条生扶路径当成承压能力的保证。',
            'No known branch roots the day element. Guidance may help with demanding work, but training, authority and review must be available in practice. Capacity cannot be assumed.',
            'Tiada akar unsur hari dalam cabang yang diketahui. Tugas berat bergantung pada latihan, kuasa dan semakan yang benar-benar tersedia. Keupayaan belum dapat dipastikan.',
            'தெரிந்த கிளைகளில் நாள் தனிமத்திற்கு வேர் இல்லை. கடினமான பணிக்கு உண்மையில் கிடைக்கும் பயிற்சி, அதிகாரம், மறுபரிசீலனையே முக்கியம். தாங்கும் திறனை உறுதி செய்ய முடியாது.',
          ),
      );
    return describe(
      'guidance',
      path +
        t(
          '这里有把压力转成学习和方法的途径，但支撑未必就在手边。工作中能看懂标准，与独自承担执行后果，是两件不同的事。',
          'Pressure can prompt learning. Support may be indirect, so understanding the standard and carrying the consequences alone are separate issues.',
          'Tekanan boleh mendorong pembelajaran. Sokongan mungkin tidak langsung. Memahami piawaian berbeza daripada menanggung kesannya sendiri.',
          'அழுத்தம் கற்கத் தூண்டலாம். ஆதரவு மறைமுகமாக இருக்கலாம். விதியைப் புரிவதும் விளைவுகளைத் தனியே ஏற்பதும் வெவ்வேறு.',
        ),
    );
  }
  if (craft && wealth && authority)
    return describe(
      'recurring',
      t(
        `${name(craft)}生${name(wealth)}，再生${name(authority)}。成果带来可调配的资源，也会引出交付责任。工作上的转折点可能出现在一次帮忙变成长期承诺的时候。`,
        `${name(craft)} feeds ${name(wealth)}, then ${name(authority)}. Useful work can bring resources and new obligations, especially when a one-off favour turns into a standing commitment.`,
        `${name(craft)} menjana ${name(wealth)}, kemudian ${name(authority)}. Hasil kerja boleh membawa sumber dan kewajipan baharu apabila bantuan sekali menjadi tugas tetap.`,
        `${name(craft)} வழியாக ${name(wealth)}, பின்னர் ${name(authority)} வலுப்பெறலாம். ஒரு முறை செய்த உதவி தொடரும் பணியானால், பயனுள்ள வேலை வளங்களுடன் கடமைகளையும் தரலாம்.`,
      ),
    );
  if (craft && wealth)
    return describe(
      'useful',
      t(
        `${master}生${name(craft)}，再由它生${name(wealth)}。这条线把技艺和实际用途连了起来。若工作成果无人接手，再精细的产出也未必换来能调配的资源。`,
        `${master} feeds ${name(craft)}, which feeds ${name(wealth)}. Skill connects to practical use. Even polished work may yield little usable value without someone to take it up.`,
        `${master} menjana ${name(craft)} lalu ${name(wealth)}. Kemahiran berkait dengan kegunaan. Kerja yang teliti mungkin kurang bernilai jika tiada yang menggunakannya.`,
        `${master} வழியாக ${name(craft)}, அடுத்து ${name(wealth)} உருவாகிறது. திறனுக்கும் பயன்பாட்டுக்கும் தொடர்பு உண்டு. யாரும் பயனடையாத நேர்த்தியான வேலையால் பலன் குறையலாம்.`,
      ),
    );
  if (craft && authority) {
    const a = placed(craft),
      b = placed(authority);
    const link = t(
      `${a}克${b}。${labels.gods[craft.god]}侧重${themes[craft.god]}，${labels.gods[authority.god]}在这里代表${themes[authority.god]}。`,
      `${a} checks ${b}, connecting ${themes[craft.god]} with ${themes[authority.god]}. `,
      `${a} mengawal ${b}. Dua temanya ialah ${themes[craft.god]} dan ${themes[authority.god]}. `,
      `${a} என்பது ${b} ஐக் கட்டுப்படுத்துகிறது. இங்கு தொடர்புடையவை ${themes[craft.god]}, ${themes[authority.god]}. `,
    );
    return describe(
      craft.god === 2 && authority.god === 6 ? 'demonstrate' : 'method',
      link +
        (craft.god === 2
          ? authority.god === 6
            ? t(
                '放在工作里，时间越紧，越可能靠一次实际演示，让人看清哪些要求做得到，哪些还得调整。',
                'Under time pressure a working demonstration can show which demands are feasible and which may need adjustment.',
                'Apabila masa suntuk, demonstrasi sebenar boleh menunjukkan tuntutan yang boleh dipenuhi dan yang perlu diubah.',
                'நேரம் குறையும்போது ஒரு செயல்விளக்கம் எதைச் செய்யலாம், எதை மாற்ற வேண்டும் என்று காட்டலாம்.',
              )
            : t(
                '工作里，一个可重复的做法有助于达到标准。若验收只看流程，实际效果反而容易被忽略。',
                'A repeatable method can help meet a standard. A review focused on procedure alone may miss the actual result.',
                'Kaedah yang boleh diulang membantu memenuhi piawaian. Semakan prosedur sahaja mungkin mengabaikan hasil sebenar.',
                'திரும்பச் செய்யக்கூடிய முறை தரத்தை எட்ட உதவும். நடைமுறையை மட்டும் பார்த்தால் உண்மையான பலன் தெரியாமல் போகலாம்.',
              )
          : authority.god === 6
            ? t(
                '工作一赶，找出哪一步造成拖延可能比催进度更有用。难处在于，指出问题的人未必有权改动流程。',
                'Under pressure, finding the delay may help more than pressing for speed. The person spotting it may lack authority to change the process.',
                'Apabila terdesak, mencari punca kelewatan mungkin lebih berguna daripada mendesak. Orang yang menemuinya mungkin tiada kuasa mengubah proses.',
                'நெருக்கடியில் வேகத்தை வற்புறுத்துவதைவிடத் தாமதத்தைக் கண்டறிவது உதவலாம். கண்டவருக்கு மாற்றும் அதிகாரம் இல்லாமலும் இருக்கலாம்.',
              )
            : t(
                '实际操作可能暴露规定的漏洞。但能说明旧办法哪里不妥，和能说服负责验收的人接受改动，是两回事。',
                'Practice may expose a gap in a rule. Convincing the person who signs off to accept a change is a separate challenge.',
                'Amalan boleh mendedahkan kelemahan peraturan. Meyakinkan pihak yang meluluskan perubahan ialah cabaran tersendiri.',
                'நடைமுறை ஒரு விதியின் குறையை வெளிப்படுத்தலாம். மாற்றத்துக்கு ஒப்புதல் பெறுவது தனிச் சவால்.',
              )),
    );
  }
  if (craft && seal)
    return describe(
      'review',
      t(
        `${name(seal)}生${master}，也克${name(craft)}。资料和训练能打底，反复求证却也可能推迟交付。工作上的取舍在于，还差的是必要依据，还是对初稿的不放心。`,
        `${name(seal)} supports ${master} but checks ${name(craft)}. Research can ground a project or delay delivery. Missing evidence and discomfort with a first draft call for different responses.`,
        `${name(seal)} menyokong ${master} tetapi mengawal ${name(craft)}. Kajian boleh mengukuhkan atau melambatkan projek. Kekurangan bukti berbeza daripada rasa kurang yakin pada draf pertama.`,
        `${name(seal)} என்பது ${master} ஐ ஆதரித்து ${name(craft)} ஐக் கட்டுப்படுத்துகிறது. ஆய்வு பணியை உறுதிப்படுத்தலாம் அல்லது தாமதப்படுத்தலாம். சான்று குறைவதும் முதல் வரைவு பற்றிய தயக்கமும் வேறு.`,
      ),
    );
  if (wealth && authority)
    return describe(
      'responsibility',
      t(
        `${name(wealth)}生${name(authority)}，后者又克${master}。掌管的资源越多，往往越要交代用途。若预算由别人决定，自己却要对结果负责，权责落差就更突出。`,
        `${name(wealth)} feeds ${name(authority)}, which checks ${master}. Managing resources can bring accountability. Pressure builds if others control the budget while you answer for results.`,
        `${name(wealth)} menjana ${name(authority)} yang mengawal ${master}. Mengurus sumber membawa tanggungjawab. Tekanan timbul jika orang lain mengawal bajet tetapi anda menjawab atas hasilnya.`,
        `${name(wealth)} வளர்க்கும் ${name(authority)} ஆனது ${master} ஐக் கட்டுப்படுத்துகிறது. வளங்களை நிர்வகித்தால் கணக்கும் தர வேண்டி வரலாம். செலவைப் பிறர் முடிவு செய்து விளைவுக்கு நீங்கள் பொறுப்பானால் அழுத்தம் ஏற்படலாம்.`,
      ),
    );
  if (wealth && seal)
    return describe(
      'learning',
      t(
        `${name(wealth)}克${name(seal)}，而后者生${master}。短期看得见的效益，与长期积累经验所需的时间可能争用同一份预算，眼下节省的成本可能换来日后返工。`,
        `${name(wealth)} checks ${name(seal)}, which supports ${master}. Immediate returns and time to build expertise can compete for one budget. Savings now may mean rework later.`,
        `${name(wealth)} mengawal ${name(seal)} yang menyokong ${master}. Hasil segera dan masa menimba pengalaman mungkin berebut bajet yang sama. Penjimatan kini boleh membawa kerja berulang.`,
        `${name(wealth)} என்பது ${master} ஐ ஆதரிக்கும் ${name(seal)} ஐக் கட்டுப்படுத்துகிறது. உடனடிப் பயனும் திறனை வளர்க்கும் நேரமும் ஒரே நிதியை நாடலாம். இன்றைய சேமிப்பு நாளை மறுவேலையாகலாம்.`,
      ),
    );
  if (peer && craft)
    return describe(
      'handoff',
      t(
        `${name(peer)}与日主同属一行，都能生${name(craft)}。一起做事时，各自的经验容易汇成具体成果。若两个人都保留最后修改权，原本的互补也可能变成重复劳动。`,
        `${name(peer)} shares the day element. Both feed ${name(craft)}. Shared experience can become tangible work. Two people making final edits may also duplicate effort.`,
        `${name(peer)} berkongsi unsur hari. Kedua-duanya menjana ${name(craft)}. Pengalaman bersama boleh menjadi hasil nyata, tetapi dua penyunting akhir mungkin mengulang kerja.`,
        `${name(peer)} நாள் தனிமத்தையே கொண்டுள்ளது. இரண்டும் ${name(craft)} ஐ வளர்க்கின்றன. கூட்டு அனுபவம் பலன் தரலாம். இருவர் இறுதித் திருத்தம் செய்தால் வேலை மீண்டும் நடக்கலாம்.`,
      ),
    );
  if (peer && wealth)
    return describe(
      'sharing',
      t(
        `${name(peer)}和${master}都能克${name(wealth)}。资源与同伴一起出现，合作能分担投入，也会带来分配问题。尤其要分清出力、出资和决定用途是不是同一批人。`,
        `${name(peer)} and ${master} both control ${name(wealth)}. Partners can share costs but disagree over allocation, especially when contributors have little say over use.`,
        `${name(peer)} dan ${master} mengawal ${name(wealth)}. Rakan boleh berkongsi kos tetapi berbeza pendapat tentang pembahagian apabila penyumbang kurang kuasa membuat keputusan.`,
        `${name(peer)} மற்றும் ${master} இரண்டும் ${name(wealth)} ஐக் கட்டுப்படுத்துகின்றன. செலவைப் பகிரலாம். பங்களித்தவர்களுக்கு முடிவெடுக்கும் உரிமை இல்லாவிட்டால் பங்கீட்டில் வேறுபாடு வரலாம்.`,
      ),
    );
  if (peer && authority)
    return describe(
      'workload',
      t(
        `${name(authority)}同时约束${master}和${name(peer)}。同一个标准可以让团队协调，也可能把各人承担的难度差异遮住。集体达标和个人负担要分开理解。`,
        `${name(authority)} checks both ${master} and ${name(peer)}. A common standard can coordinate a team while hiding differences in individual workload.`,
        `${name(authority)} mengawal ${master} dan ${name(peer)}. Piawaian bersama boleh menyelaraskan pasukan sambil menyembunyikan perbezaan beban kerja.`,
        `${name(authority)} என்பது ${master}, ${name(peer)} இரண்டையும் கட்டுப்படுத்துகிறது. பொதுவான விதி குழுவை ஒருங்கிணைத்தாலும் தனிநபர் வேலைச் சுமை வேறுபாட்டை மறைக்கலாம்.`,
      ),
    );
  if (peer && seal)
    return describe(
      'sources',
      t(
        `${name(seal)}同时生${master}和${name(peer)}。同伴之间有共享经验、互相补位的空间。但意见一致也可能只是沿用了同一套资料，未必经过独立核实。`,
        `${name(seal)} supports both ${master} and ${name(peer)}. Peers may pool experience. Agreement can also come from relying on one source without independent checks.`,
        `${name(seal)} menyokong ${master} dan ${name(peer)}. Rakan boleh berkongsi pengalaman. Persetujuan juga mungkin datang daripada sumber sama tanpa semakan bebas.`,
        `${name(seal)} என்பது ${master}, ${name(peer)} இரண்டையும் ஆதரிக்கிறது. அனுபவத்தைப் பகிரலாம். ஒரே தகவலைப் பயன்படுத்துவதாலும் தனிச் சரிபார்ப்பின்றி ஒருமித்த கருத்து வரலாம்.`,
      ),
    );
  const first = chart.visible[0];
  if (!first) return null;
  const gods = [...new Set(chart.visible.map((p) => p.god))];
  const list = gods
    .map((god) => {
      const matching = chart.visible.filter((p) => p.god === god);
      const places = matching.map(location).join(locale === 'zh-Hans' ? '、' : ' / ');
      return places + (locale === 'zh-Hans' ? '' : ' ') + name(matching[0]!);
    })
    .join(locale === 'zh-Hans' ? '，' : ', ');
  const a = gods[0]!,
    b = gods[1];
  // One relationship stays one relationship even when several pillars
  // repeat it. Neither case supplies a second role for a work scenario.
  if (b === undefined) {
    if (chart.visible.length === 1)
      return {
        main: t(
          `除日主外，只有${list}能核对。单凭这一处看不出平时怎么做事。`,
          `Only ${list} can be verified alongside the day master. One comparison cannot establish a work style.`,
          `Selain tuan hari, hanya ${list} dapat disahkan. Satu perbandingan belum cukup untuk menentukan cara bekerja.`,
          `நாள் அதிபதியுடன் ${list} மட்டுமே உறுதியாக ஒப்பிட முடிகிறது. இதை மட்டும் வைத்து வேலைமுறையைக் கூற இயலாது.`,
        ),
        work: t(
          `把${name(first)}和日主${master}对照，传统上可以从${themes[first.god]}这个角度理解。`,
          `The comparison between ${name(first)} and ${master} suggests the traditional theme of ${themes[first.god]}.`,
          `Perbandingan ${name(first)} dengan ${master} dikaitkan dengan tema ${themes[first.god]} dalam tradisi ini.`,
          `${name(first)} மற்றும் ${master} இடையிலான ஒப்பீட்டின் மரபுக் கருத்து ${themes[first.god]}.`,
        ),
        example: '',
        check: '',
      };
    const rooted = chart.visible
      .filter((top) => chart.hidden.some((h) => top.index === h.index && top.family === h.family))
      .map(location)
      .join(locale === 'zh-Hans' ? '、' : ' / ');
    const recurring = t(
      `${list}，都指向${themes[a]}。`,
      `${list} repeats the theme of ${themes[a]}. `,
      `${list} mengulangi tema ${themes[a]}. `,
      `${list} ஆகியவற்றில் ${themes[a]} மீண்டும் வருகிறது. `,
    );
    return {
      main: t(
        `几处天干都对应${labels.gods[a]}。同一种关系重复出现，不能据此判断做事方式。`,
        `Several visible stems give ${labels.gods[a]}. Repeating one relationship cannot establish a work style.`,
        `Beberapa batang nyata menunjukkan ${labels.gods[a]}. Hubungan yang sama berulang belum menentukan cara bekerja.`,
        `பல தண்டுகளிலும் ${labels.gods[a]} வருகிறது. ஒரே தொடர்பு மீண்டும் வருவதால் வேலைமுறையைத் தீர்மானிக்க முடியாது.`,
      ),
      work:
        recurring +
        (rooted
          ? t(
              `其中${rooted}在本柱地支里也有同类的根。判断强弱还要结合月令。`,
              `A root also appears beneath ${rooted}. Strength also depends on the season, beyond the number of occurrences.`,
              `Akar turut ada di bawah ${rooted}. Sokongan musim perlu diperiksa selain bilangan kemunculan.`,
              `${rooted} இன் கீழும் வேர் உள்ளது. எண்ணிக்கையுடன் பருவ ஆதரவையும் கவனிக்க வேண்டும்.`,
            )
          : t(
              '虽然同一个字出现了几次，但各自下方的地支都没藏着同类的根。其他地支和月令能否支持它，仍需分开看。',
              'The stem repeats without a root in its own branches. Other branches and seasonal support are separate considerations.',
              'Batang berulang tanpa akar pada cabangnya sendiri. Cabang lain dan sokongan musim perlu dilihat berasingan.',
              'தண்டு மீண்டும் வந்தாலும் அதன் கீழுள்ள கிளைகளில் வேர் இல்லை. மற்ற கிளைகளையும் பருவ ஆதரவையும் தனியே பார்க்க வேண்டும்.',
            )),
      example: '',
      check: '',
    };
  }
  const combined = (['sharing', 'method', 'flexible', 'ongoingDuty', 'learning'] as const)[first.family]!;
  const distinction = t(
    `${list}。${labels.gods[a]}侧重${themes[a]}，${labels.gods[b]}侧重${themes[b]}。`,
    `${list}. ${labels.gods[a]} suggests ${themes[a]}, while ${labels.gods[b]} concerns ${themes[b]}. `,
    `${list}. ${labels.gods[a]} berkaitan dengan ${themes[a]}, manakala ${labels.gods[b]} merujuk kepada ${themes[b]}. `,
    `${list}. ${labels.gods[a]} குறிப்பது ${themes[a]}. ${labels.gods[b]} குறிப்பது ${themes[b]}. `,
  );
  return describe(
    combined,
    distinction +
      [
        t(
          '两者一起出现时，个人的决定权和共同的预算容易成为同一件事的两个侧面。',
          'Both independence and shared costs are in view.',
          'Bekerja sendiri tidak menjamin persetujuan tentang siapa yang boleh menggunakan bajet bersama.',
          'தனித்துச் செயல்பட்டாலும் பொதுச் செலவை யார் முடிவு செய்வது என்பதில் வேறுபாடு இருக்கலாம்.',
        ),
        t(
          '工作中，按熟悉的办法交付和停下来修正旧做法，可能争用同一段时间。',
          'Delivering by a familiar method and pausing to improve it may compete for the same time.',
          'Menyiapkan kerja dengan cara biasa dan membaikinya mungkin berebut masa yang sama.',
          'பழைய முறையில் முடிப்பதும் அதைத் திருத்துவதும் ஒரே நேரத்தைக் கேட்கலாம்.',
        ),
        t(
          '手上有资源，也要区分哪些能临时调动，哪些已经答应用在长期项目里。',
          'Available resources may already be committed to ongoing work, leaving less flexibility.',
          'Sumber yang ada mungkin sudah diperuntukkan bagi kerja jangka panjang, lalu mengehadkan keluwesan.',
          'கையில் உள்ள வளங்கள் நீண்ட காலப் பணிக்கு ஒதுக்கப்பட்டிருந்தால் உடனடி மாற்றத்துக்கு இடம் குறையலாம்.',
        ),
        t(
          '临时接手难题，和长期为这件事负责，所需的权限可能不同。',
          'Taking on an urgent problem and owning it long term may require different authority.',
          'Menangani masalah segera dan memikul tanggungjawab jangka panjang mungkin memerlukan kuasa yang berlainan.',
          'உடனடிச் சிக்கலுக்கும் நீண்டகாலப் பொறுப்புக்கும் வெவ்வேறு அதிகாரம் தேவைப்படலாம்.',
        ),
        t(
          '遇到新情况，前人的经验能省去摸索的时间，能否照搬还要靠自己判断。',
          'Past experience can save time, yet a new case may need an independent judgment.',
          'Pengalaman lalu menjimatkan masa, tetapi kes baharu mungkin memerlukan pertimbangan sendiri.',
          'முன் அனுபவம் நேரத்தை மிச்சப்படுத்தலாம். புதிய சூழலில் சுய முடிவும் தேவைப்படலாம்.',
        ),
      ][first.family]!,
  );
}

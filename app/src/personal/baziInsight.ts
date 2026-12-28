import type { Locale } from '../data/repository';
import { stems, branches, tr } from './common';
import { baziLabels } from './baziLabels';
import { baziInsight, type BaZiInsight, type Placement } from './baziInsightFacts';
import { roleThemes, workReading } from './baziInsightWork';
import type { BaziResult } from './protocol';

export { baziInsight, type BaZiInsight } from './baziInsightFacts';

export function hiddenLocations(rows: Placement[], locale: Locale) {
  const z = locale === 'zh-Hans';
  const l = baziLabels(locale);
  return rows
    .map((p) => {
      const repeat = rows.some((q) => q.index !== p.index && q.branch === p.branch);
      const prefix = repeat ? l.names[p.index] + ' ' : '';
      return prefix + branches[p.branch] + (z ? '藏' : ' · ') + stems[p.stem];
    })
    .join(z ? '、' : ', ');
}

function language(locale: Locale) {
  const z = locale === 'zh-Hans';
  const l = baziLabels(locale);
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const join = (parts: string[]) => parts.filter(Boolean).join(z ? '' : ' ');
  const stem = (s: number) => stems[s]! + (z ? '' : ' ') + l.elements[Math.floor(s / 2)]!;
  const role = (p: Placement) => stem(p.stem) + (z ? '（' : ' (') + l.gods[p.god] + (z ? '）' : ')');
  const inside = (rows: Placement[]) => hiddenLocations(rows, locale);
  return { t, join, stem, role, inside, gods: l.gods, themes: roleThemes(locale) };
}
type Text = ReturnType<typeof language>;

function foundations(c: BaZiInsight, { t, role, stem, inside, join }: Text) {
  const m = c.monthMain,
    d = c.dayMain;
  const month = m
    ? t(
        `月支反映出生时的节令，叫月令。${branches[m.branch]}里以${role(m)}为主，这就是本气。`,
        `Month branch ${branches[m.branch]} marks the season. Its main hidden stem is ${role(m)}.`,
        `Cabang bulan ${branches[m.branch]} menandakan musim. Batang tersembunyi utamanya ialah ${role(m)}.`,
        `மாதக் கிளை ${branches[m.branch]} பருவத்தைக் குறிக்கிறது. அதன் முதன்மை மறைத் தண்டு ${role(m)}.`,
      )
    : '';
  const daily = t(
    `日支${branches[d.branch]}以${role(d)}为主。`,
    `Day branch ${branches[d.branch]} centres on ${role(d)}.`,
    `Cabang hari ${branches[d.branch]} berteraskan ${role(d)}.`,
    `நாள் கிளை ${branches[d.branch]} இன் முதன்மைத் தண்டு ${role(d)}.`,
  );
  const roots = inside(c.hidden.filter((p) => p.family === 0));
  const rootLine = roots
    ? t(
        `${roots}。地支里藏有和日主同类的天干，就叫有根。`,
        `Roots are hidden stems of the day element (${roots}).`,
        `Akarnya ialah batang tersembunyi yang sama unsur dengan hari (${roots}).`,
        `நாள் தனிமத்துடன் பொருந்தும் மறைத் தண்டுகளே வேர்கள் (${roots}).`,
      )
    : t(
        '已知地支中，没有藏着与日主同类的天干，不能把天干上的呼应也算作根。',
        'No known branch contains the day element. A visible match does not count as a root.',
        'Tiada cabang diketahui mengandungi unsur hari. Padanan pada batang nyata tidak dikira sebagai akar.',
        'தெரிந்த கிளைகளில் நாள் தனிமம் மறைந்திருக்கவில்லை. வெளிப்படும் ஒற்றுமை வேராகாது.',
      );
  const top = c.visible.find((p) => p.index === 1);
  const local = top && c.hidden.find((p) => p.index === 1 && p.family === top.family);
  const distinction =
    m && top && local && local.stem !== m.stem
      ? t(
          `月干${stem(top.stem)}在${branches[m.branch]}中有${stem(local.stem)}作根，但这个月占主位的是${stem(m.stem)}。`,
          `The month stem ${stem(top.stem)} has a root in ${stem(local.stem)}, but ${stem(m.stem)} leads the month. A root does not imply seasonal dominance.`,
          `Batang bulan ${stem(top.stem)} berakar pada ${stem(local.stem)}, tetapi ${stem(m.stem)} mengetuai bulan. Berakar tidak bererti menguasai musim.`,
          `மாதத் தண்டு ${stem(top.stem)} க்கு ${stem(local.stem)} வேராகிறது. மாதத்தின் முதன்மை ${stem(m.stem)}. வேர் இருப்பதால் மட்டும் பருவ ஆதிக்கம் கிடைக்காது.`,
        )
      : '';
  return join([month, daily, rootLine, distinction]);
}

function branchConnection(m: Placement, d: Placement, { t, join, stem, gods, themes }: Text) {
  // Family order follows the generating cycle. The source is the month
  // for offsets 4 (generates) and 3 (controls), the day for 1 and 2.
  const route = (m.family + 5 - d.family) % 5;
  const [a, b] = route === 1 || route === 2 ? [d, m] : [m, d];
  const x = stem(a.stem),
    y = stem(b.stem),
    p = branches[a.branch],
    q = branches[b.branch];
  const feed = route === 1 || route === 4;
  const path =
    p === q
      ? t(
          `月支、日支都是${p}，本气同为${x}。`,
          `Both month and day have branch ${p}, with ${x} as the main stem.`,
          `Cabang bulan dan hari sama-sama ${p}, dengan batang utama ${x}.`,
          `மாதமும் நாளும் ${p} கிளையைக் கொண்டவை. இரண்டின் முதன்மைத் தண்டு ${x}.`,
        )
      : route === 0
        ? t(
            `${p}中${x}与${q}中${y}的五行相同。`,
            `${x} in ${p} and ${y} in ${q} share an element.`,
            `${x} dalam ${p} dan ${y} dalam ${q} sama unsur.`,
            `${p} இல் ${x}, ${q} இல் ${y} இரண்டும் ஒரே தனிமம்.`,
          )
        : t(
            `${p}中${x}${feed ? '生' : '克'}${q}中${y}。`,
            `${x} in ${p} ${feed ? 'feeds' : 'checks'} ${y} in ${q}.`,
            `${x} dalam ${p} ${feed ? 'menjana' : 'mengawal'} ${y} dalam ${q}.`,
            `${p} இல் உள்ள ${x}, ${q} இல் உள்ள ${y} ஐ ${feed ? 'வளர்க்கிறது' : 'கட்டுப்படுத்துகிறது'}.`,
          );
  const role =
    a.god === b.god
      ? t(
          `两处都是${gods[a.god]}，侧重${themes[a.god]}。`,
          `Both read as ${gods[a.god]}, suggesting ${themes[a.god]}.`,
          `Kedua-duanya ${gods[a.god]}, dengan tema ${themes[a.god]}.`,
          `இரண்டுமே ${gods[a.god]}. இங்கு முக்கியமானது ${themes[a.god]}.`,
        )
      : t(
          `${gods[a.god]}侧重${themes[a.god]}，${gods[b.god]}侧重${themes[b.god]}。`,
          `${gods[a.god]} suggests ${themes[a.god]}, ${gods[b.god]} suggests ${themes[b.god]}.`,
          `${gods[a.god]} berkaitan dengan ${themes[a.god]}, manakala ${gods[b.god]} merujuk kepada ${themes[b.god]}.`,
          `${gods[a.god]} குறிப்பது ${themes[a.god]}. ${gods[b.god]} குறிப்பது ${themes[b.god]}.`,
        );
  if (route === 4) {
    const everyday = [
      d.god === 3
        ? t(
            '一起分担时，亲自做过的人可能更早看出原来分工的问题。把不妥之处说出来，有时是想让合作更顺利。',
            'Doing the work together may reveal flaws in the original split. Pointing them out can be an attempt to make cooperation easier.',
            'Bekerja bersama boleh menampakkan kelemahan pembahagian tugas. Menegurnya mungkin bertujuan melancarkan kerjasama.',
            'சேர்ந்து செய்யும்போது பணிப்பகிர்வில் உள்ள குறைகள் தெரியலாம். அவற்றைச் சொல்வது ஒத்துழைப்பை எளிதாக்குவதற்காக இருக்கலாம்.',
          )
        : t(
            '有了自己拿主意的空间，可能更愿意主动替对方做点事。只是主动帮忙和替人决定之间，分寸有时很细。',
            'Room to decide can make it easier to offer practical help. The line between helping and deciding for someone can be narrow.',
            'Ruang membuat keputusan boleh mendorong bantuan. Namun membantu dan membuat keputusan bagi orang lain kadang-kadang hampir serupa.',
            'தனியே முடிவு செய்யும் இடம் உதவ முன்வரத் தூண்டலாம். உதவுவதற்கும் மற்றவருக்காக முடிவெடுப்பதற்கும் சிறு வேறுபாடே இருக்கலாம்.',
          ),
      t(
        '把想法用起来，有时能替两个人省下时间。省下来的时间如何安排，仍是另一个决定。',
        'Putting an idea to work can save shared time. Deciding how to use that time is a separate matter.',
        'Menggunakan idea boleh menjimatkan masa bersama. Penggunaan masa itu masih perlu diputuskan.',
        'ஒரு யோசனை இருவரின் நேரத்தையும் மிச்சப்படுத்தலாம். அதை எப்படிப் பயன்படுத்துவது தனி முடிவு.',
      ),
      t(
        '投入时间和精力，有时也会带来长期责任。一方临时多做一点，未必就答应以后都由自己负责。',
        'Time and effort can turn into obligations. Helping once need not imply a lasting commitment.',
        'Masa dan usaha boleh menjadi kewajipan. Membantu sekali tidak semestinya berjanji untuk terus melakukannya.',
        'செலவிடும் உழைப்பும் நேரமும் பொறுப்பாக மாறலாம். ஒருமுறை உதவுவது நிரந்தர ஒப்புதல் ஆகாது.',
      ),
      d.god === 8
        ? t(
            '合起来看，遇到难题时，可能先琢磨解决办法。听亲近的人诉苦，马上提建议也许出于关心，对方却可能更希望先把话说完。',
            'A demand may prompt you to work out a solution. Offering one quickly can express care, yet the person confiding in you may want to finish speaking first.',
            'Tuntutan mungkin membuat anda segera mencari jalan. Memberi cadangan boleh menunjukkan keprihatinan, namun pasangan mungkin mahu selesai bercerita dulu.',
            'ஒரு தேவை எழுந்ததும் தீர்வு தேடத் தோன்றலாம். உடனே வழி சொல்வது அக்கறையாக இருக்கலாம். நெருக்கமானவர் முதலில் தாம் சொல்வதை முடிக்க விரும்பலாம்.',
          )
        : t(
            '遇到要求时，熟悉的经验可能先派上用场。家人遇到类似的事，过去有用的办法未必符合这次的处境。',
            'A demand may bring familiar solutions to mind. The circumstances of someone close can differ from past cases.',
            'Tuntutan boleh mengingatkan kita kepada cara lama. Keadaan orang terdekat mungkin berbeza kali ini.',
            'தேவை எழும்போது பழைய வழி நினைவுக்கு வரலாம். நெருக்கமானவரின் இன்றைய சூழல் வேறாக இருக்கலாம்.',
          ),
      t(
        '有了理解和支持，可能更有余地自己做决定。相处时，接受帮助与把决定权交给对方，往往是两件事。',
        'Support can leave more room to decide for yourself. Accepting help need not mean giving up the decision.',
        'Sokongan boleh memberi ruang untuk membuat keputusan sendiri. Menerima bantuan tidak semestinya menyerahkan kuasa memilih.',
        'ஆதரவு சொந்த முடிவுக்கு இடமளிக்கலாம். உதவியை ஏற்பதால் முடிவெடுக்கும் உரிமையை விட்டுக் கொடுக்க வேண்டியதில்லை.',
      ),
    ][m.family]!;
    return join([path, role, everyday]);
  }
  const reading =
    route === 0
      ? m.family === 0
        ? t(
            '在亲近关系中，两人都能分担，分歧却可能在于，接手一件事是否也意味着可以独自决定。',
            'Both people might take responsibility, yet disagree on whether taking a task means deciding alone.',
            'Masing-masing boleh memikul tugas tetapi mungkin berbeza pendapat tentang hak membuat keputusan sendiri.',
            'இருவரும் பொறுப்பேற்றாலும், பணியை ஏற்றவரே தனியாக முடிவெடுக்கலாமா என்பதில் வேறுபாடு வரலாம்.',
          )
        : t(
            '工作中习惯的分工，到了亲近关系里也可能顺手沿用。原本讲求效率的安排，未必留足了共同商量的空间。',
            'Dividing tasks as at work can be efficient at home yet leave little room to consult each other.',
            'Cara berkongsi tugas di tempat kerja mungkin cekap di rumah tetapi kurang memberi ruang untuk berbincang.',
            'வேலையைப் போல வீட்டிலும் பணிகளைப் பிரிப்பது விரைவாக இருந்தாலும் சேர்ந்து பேச இடம் குறையலாம்.',
          )
      : route === 1
        ? t(
            '放在相处里，可能是私人时间托住工作进度。一方临时多做的事，久了容易被当成原有分工。',
            'Private time may sustain work deadlines, and occasional help may become an unspoken duty.',
            'Masa peribadi mungkin menyokong kerja sehingga bantuan sesekali menjadi tugas tetap.',
            'தனிப்பட்ட நேரம் பணிக்கு உதவும்போது அவ்வப்போது செய்யும் உதவி நிரந்தரக் கடமையாகலாம்.',
          )
        : route === 2
          ? t(
              '私人约定可能给工作划出边界。难协调的往往是工作临时加码后，谁来承担改期的成本。',
              'Private commitments may set limits on work. The strain can lie in who absorbs a last-minute change.',
              'Janji peribadi boleh membataskan kerja. Perubahan mendadak mungkin membebankan sebelah pihak.',
              'தனிப்பட்ட வாக்குறுதிகள் பணிக்கு எல்லை வைக்கலாம். கடைசி நேர மாற்றத்தின் சுமை ஒருவரிடம் செல்லலாம்.',
            )
          : t(
              '外部要求可能挤压原有的私人安排。相处中的落差，有时在于一个人不得不改计划，另一个人却到最后才知道。',
              'Outside demands can squeeze shared plans, especially if one person learns of changes late.',
              'Tuntutan luar boleh menjejaskan rancangan bersama jika seseorang lewat menerima berita perubahan.',
              'வெளித் தேவை தனிப்பட்ட திட்டத்தை மாற்றும்போது மற்றவருக்குத் தாமதமாகத் தெரிவது சிரமம் தரலாம்.',
            );
  return join([path, role, reading]);
}

function relationship(c: BaZiInsight, text: Text) {
  const m = c.monthMain,
    d = c.dayMain;
  if (!m) return '';
  const { t, join } = text;
  const joint = c.links.includes('clash')
    ? t(
        `月支${branches[m.branch]}与日支${branches[d.branch]}相冲。工作节奏和亲近关系里的安排可能不同步，例如临时任务打乱原有分工。相冲本身推不出感情结果。`,
        `The month and day branches (${branches[m.branch]}, ${branches[d.branch]}) clash. Work changes may upset arrangements at home. This link says nothing definite about a relationship.`,
        `Cabang bulan dan hari (${branches[m.branch]}, ${branches[d.branch]}) bertembung. Perubahan kerja boleh mengganggu pembahagian tugas di rumah. Hubungan ini tidak meramalkan kesudahan pasangan.`,
        `மாத, நாள் கிளைகள் (${branches[m.branch]}, ${branches[d.branch]}) எதிரெதிராக உள்ளன. வேலை நேர மாற்றம் வீட்டுப் பொறுப்புகளைப் பாதிக்கலாம். இதனால் உறவின் முடிவை அறிய முடியாது.`,
      )
    : c.links.includes('combine')
      ? t(
          `月支${branches[m.branch]}与日支${branches[d.branch]}六合。放在相处里，可以理解为公事和私人安排容易牵在一起。彼此愿意配合，不等于双方付出的时间相当。`,
          `The month and day branches (${branches[m.branch]}, ${branches[d.branch]}) form a traditional pair. Work and private plans can be intertwined. Cooperation need not mean equal time given.`,
          `Cabang bulan dan hari (${branches[m.branch]}, ${branches[d.branch]}) berpasangan. Urusan kerja dan peribadi boleh berkait rapat. Kerjasama tidak semestinya melibatkan masa yang sama.`,
          `மாத, நாள் கிளைகள் (${branches[m.branch]}, ${branches[d.branch]}) இணைகின்றன. பணியும் தனிப்பட்ட திட்டங்களும் ஒன்றோடொன்று பின்னலாம். ஒத்துழைத்தாலும் இருவரும் செலவிடும் நேரம் மாறலாம்.`,
        )
      : branchConnection(m, d, text);
  if (!c.group) return joint;
  const group = c.group.map((i) => branches[i]).join('');
  return join([
    joint,
    c.missingBranch !== undefined
      ? t(
          `${branches[m.branch]}、${branches[d.branch]}只构成${group}三刑中的一对，已知地支未见「${branches[c.missingBranch]}」，不能按三刑齐支解读。`,
          `Only two members of ${group} are known. The Xing group lacks ${branches[c.missingBranch]}.`,
          `Hanya dua ahli ${group} diketahui. Kumpulan Xing belum lengkap tanpa ${branches[c.missingBranch]}.`,
          `${group} இல் இரண்டு கிளைகளே தெரியும். ${branches[c.missingBranch]} இல்லாமல் சிங் குழு முழுமையில்லை.`,
        )
      : t(
          `${group}三刑齐支，提示还要看多方约束，不能据此断感情好坏。`,
          `All branches of ${group} are present. This Xing group does not predict relationship outcomes.`,
          `Kumpulan Xing ${group} lengkap tetapi tidak meramalkan hasil hubungan.`,
          `${group} சிங் குழு நிறைவாக உள்ளது. இது உறவின் முடிவைக் கணிக்காது.`,
        ),
  ]);
}

function resources(c: BaZiInsight, { t, role, inside, join }: Text) {
  const visible = c.visible.filter((p) => p.family === 2);
  const tucked = c.hidden.filter((p) => p.family === 2);
  const indirect = inside(tucked);
  const output = c.visible.find((p) => p.family === 1);
  const stored = inside(c.hidden.filter((p) => p.family === 1));
  if (visible.length) {
    const money = visible.map(role).join(' / ');
    const base = indirect
      ? t(
          `${money}透出，地支也见财星（${indirect}）。`,
          `${money} is visible and the resource element also has roots (${indirect}).`,
          `${money} nyata dan unsur sumber juga berakar (${indirect}).`,
          `${money} வெளிப்படுகிறது. வளத்தின் தனிமத்திற்கு வேரும் உண்டு (${indirect}).`,
        )
      : t(
          `${money}透出，已知地支却未见财根。`,
          `${money} is visible but has no root in the known branches.`,
          `${money} nyata tetapi tiada akar dalam cabang yang diketahui.`,
          `${money} வெளிப்பட்டாலும் தெரிந்த கிளைகளில் வேர் இல்லை.`,
        );
    return join([
      base,
      indirect
        ? t(
            '这里能谈的是资源从哪里来、谁能调度，不能从财星推算收入。',
            'This raises the distinction between access and control, without indicating income.',
            'Akses kepada sumber berbeza daripada kuasa mengurusnya. Pendapatan tidak dapat dianggarkan.',
            'வளத்தைப் பெறுவதும் அதன் பயன்பாட்டை முடிவு செய்வதும் வேறு. வருமானத்தைக் கணிக்க முடியாது.',
          )
        : t(
            '有经手资源的机会，和有稳定来源要分开看，财星本身不能证明收入。',
            'Handling a resource and having a steady supply are separate. No income follows from this label.',
            'Mengurus sumber berbeza daripada mempunyai bekalan tetap. Ini tidak menentukan pendapatan.',
            'வளத்தை நிர்வகிப்பதும் தொடர்ந்து பெறுவதும் வேறு. இதனால் வருமானம் தெரியாது.',
          ),
    ]);
  }
  if (!indirect)
    return t(
      '已知干支都未见财星，没有足够依据讨论资源来源，也不表示缺钱。',
      'No wealth marker appears in the known stems or branches. This reveals neither sources of funds nor a shortage.',
      'Tiada tanda harta pada batang atau cabang yang diketahui. Ini tidak menunjukkan sumber dana atau kekurangan wang.',
      'தெரிந்த தண்டுகளிலும் கிளைகளிலும் செல்வக் குறி இல்லை. இதனால் வளத்தின் மூலமோ பணப்பற்றாக்குறையோ தெரியாது.',
    );
  if (output)
    return t(
      `${role(output)}已透，财星却只藏在地支（${indirect}）。能拿出成果是一回事，成果由谁使用、怎样分配回报，仍取决于实际约定。`,
      `${role(output)} is visible, but wealth appears only inside branches (${indirect}). Producing work and securing a share of its value depend on different arrangements.`,
      `${role(output)} nyata tetapi harta hanya tersimpan dalam cabang (${indirect}). Menghasilkan kerja dan mendapat bahagian hasil bergantung pada persetujuan yang berbeza.`,
      `${role(output)} வெளிப்படுகிறது. செல்வக் குறி கிளைகளுக்குள் மட்டுமே உள்ளது (${indirect}). வேலையை முடிப்பதும் பலனில் பங்கு பெறுவதும் வெவ்வேறு உடன்பாடுகளைச் சார்ந்தவை.`,
    );
  if (stored)
    return t(
      `食伤借指技能和成果（${stored}），财星借指能调配的资源（${indirect}）。两者都只见于地支。技能能换来多少回报，还要看成果归谁、如何分配。`,
      `Output (${stored}) and wealth (${indirect}) appear only in the branches. The visible stems do not show how skills become returns. Skill alone does not imply disposable income.`,
      `Hasil kerja (${stored}) dan harta (${indirect}) hanya terdapat dalam cabang. Batang nyata tidak menunjukkan bagaimana kemahiran menjadi ganjaran yang boleh digunakan.`,
      `படைப்பு (${stored}), செல்வம் (${indirect}) இரண்டும் கிளைகளில் மட்டுமே உள்ளன. திறன் எவ்வாறு பலனாகிறது என்பது வெளிப்படவில்லை. திறனை மட்டும் கொண்டு வருமானத்தை அறிய முடியாது.`,
    );
  return t(
    `财星只见于地支（${indirect}）。没有明干把成果和回报连起来，实际能支配多少仍取决于分配方式。`,
    `Wealth appears only in the branches (${indirect}). The visible stems do not connect effort with returns. Allocation determines what is available.`,
    `Harta hanya terdapat dalam cabang (${indirect}). Batang nyata tidak mengaitkan usaha dengan ganjaran. Pembahagian menentukan apa yang tersedia.`,
    `செல்வம் கிளைகளில் மட்டுமே உள்ளது (${indirect}). முயற்சிக்கும் பலனுக்கும் வெளிப்படையான தொடர்பு இல்லை. பகிர்வைப் பொறுத்தே கிடைக்கும் வளம் அமையும்.`,
  );
}

export function baziReadingText(result: BaziResult, locale: Locale) {
  const c = baziInsight(result);
  return c ? interpret(c, locale) : null;
}
export function interpret(c: BaZiInsight, locale: Locale) {
  const text = language(locale);
  const { t, join, stem, role } = text;
  const name = stem(c.day.stem);
  const pair = stems[c.day.stem]! + branches[c.day.branch]!;
  const title = t(
    `${pair}日，日主为${name}。`,
    `Day pillar ${pair} has ${name} as its day master.`,
    `Tuan hari bagi ${pair} ialah ${name}.`,
    `${pair} நாள் தூணின் நாள் அதிபதி ${name}.`,
  );
  const interaction = workReading(c, locale, role, name);
  const work = interaction?.work ?? '';
  const main = interaction?.main ?? '';
  const example = interaction?.example ?? '';
  const check = interaction?.check ?? '';
  const lead = join([title, work]);
  const basis = foundations(c, text);
  const branchReading = c.visible.length ? relationship(c, text) : '';
  const resourceReading = c.visible.length ? resources(c, text) : '';
  const context = join([branchReading, resourceReading]);
  const limit = !c.complete
    ? t(
        '以上是基于已知各柱的传统解读。未定的柱可能补根或改变生克关系，暂不定格局和强弱。',
        'Only verified pillars are used. Missing pillars can add roots or change interactions. Pattern and strength remain open.',
        'Hanya tiang yang disahkan digunakan. Tiang yang belum pasti boleh menambah akar atau mengubah hubungan. Pola dan kekuatan belum ditentukan.',
        'உறுதியான தூண்கள் மட்டுமே பயன்படுத்தப்பட்டன. விடுபட்ட தூண்கள் வேர்களையும் தொடர்புகளையும் மாற்றலாம். அமைப்பும் வலிமையும் முடிவு செய்யப்படவில்லை.',
      )
    : t(
        '这些是传统读法中的可能性，生克关系本身不能定格局，也不能预断经历。',
        'These are traditional possibilities. Element links alone cannot establish a formal pattern or predict events.',
        'Ini kemungkinan mengikut tradisi. Hubungan unsur sahaja tidak menentukan pola atau meramalkan peristiwa.',
        'இவை மரபுவழிச் சாத்தியங்கள். தனிம உறவுகள் மட்டும் அமைப்பை உறுதிப்படுத்தவோ நிகழ்வுகளைக் கணிக்கவோ முடியாது.',
      );
  return { title, work, lead, basis, context, branchReading, resourceReading, limit, main, example, check };
}

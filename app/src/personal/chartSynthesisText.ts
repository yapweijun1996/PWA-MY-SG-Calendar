import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { branches, stems, tr } from './common';
import { synthesisLabels } from './chartSynthesisLabels';
import type { SynthesisRow } from './chartSynthesisRules';
import { stemRelation } from './protocol';
import type { Emphasis } from './ziweiInsightStars';
import { ziweiLabels } from './ziweiLabels';

function contrast(a: Emphasis, b: Emphasis, locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const has = (kind: Emphasis) => a === kind || b === kind;
  if (has('lead')) {
    if (has('agree'))
      return t(
        '有权做决定，不等于其他人已经同意。',
        'Having authority to decide is distinct from securing agreement.',
        'Kuasa membuat keputusan berbeza daripada persetujuan pihak terlibat.',
        'முடிவெடுக்கும் உரிமையும் சம்பந்தப்பட்டவர்களின் ஒப்புதலும் வேறு.',
      );
    if (has('adapt'))
      return t(
        '办法可以变，原先由谁负责却不能跟着含糊起来。',
        'A change of method can leave responsibility unclear.',
        'Apabila kaedah berubah, tanggungjawab asal boleh menjadi kabur.',
        'செய்முறை மாறும்போது பொறுப்பு யாருடையது என்பது தெளிவாக இருக்க வேண்டும்.',
      );
    return t(
      '愿意担下来，还要看有没有时间和精力一直做下去。',
      'Agreeing to take responsibility leaves open how much time and energy the work will need.',
      'Sanggup memikul tanggungjawab belum tentu ada tenaga untuk meneruskannya.',
      'பொறுப்பை ஏற்கும் விருப்பத்துடன் தொடர்ந்து செய்ய நேரமும் ஆற்றலும் தேவை.',
    );
  }
  if (has('adapt'))
    return has('agree')
      ? t(
          '情况改变后，原先默认的安排未必仍是双方的共识。',
          'Once conditions change, a former understanding may need to be renewed.',
          'Apabila keadaan berubah, persetujuan lama mungkin perlu dibincang semula.',
          'சூழல் மாறினால் பழைய உடன்பாட்டை மறுபடி பேச வேண்டியிருக்கலாம்.',
        )
      : t(
          '调整做法时，旧安排还占着多少时间，会影响新做法能否持续。',
          'An old commitment can absorb the time needed to sustain a new approach.',
          'Komitmen lama boleh mengambil masa yang diperlukan untuk meneruskan cara baharu.',
          'புதிய முறையைத் தொடரத் தேவையான நேரத்தைப் பழைய பொறுப்புகள் எடுத்துக்கொள்ளலாம்.',
        );
  return t(
    '相处轻松与否，还要看维持这份默契的工夫由谁承担。',
    'An easy arrangement can hide an uneven share of ongoing work.',
    'Urusan yang nampak mudah mungkin memerlukan usaha berterusan yang tidak seimbang.',
    'இயல்பாகத் தோன்றும் ஒத்துழைப்புக்குப் பின்னால் வேலை சமமாகப் பகிரப்படாமல் இருக்கலாம்.',
  );
}

export function synthesisText(locale: Locale, row: SynthesisRow) {
  const { pillar, god, main, earlier, emphasis } = row;
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const labels = synthesisLabels(locale);
  const b = baziLabels(locale),
    z = ziweiLabels(locale);
  const stem = stems[pillar.stem]!,
    branch = branches[pillar.branch]!;
  const root = stems[main.stem]!,
    inner = labels.themes[main.god]!;
  const outer = god === null ? null : labels.themes[god]!;
  const hidden = b.gods[main.god]!,
    visible = god === null ? b.master : b.gods[god]!;
  const palace = z.palaces[row.palace]! + (locale === 'zh-Hans' && row.palace !== 0 ? '宫' : '');
  const stars = row.stars.map((id) => z.stars[id]).join(locale === 'zh-Hans' ? '、' : ' / ');
  const name = (s: number) => stems[s]! + (locale === 'zh-Hans' ? '' : ' ') + b.elements[Math.floor(s / 2)]!;
  const heading =
    earlier === undefined
      ? emphasis
        ? labels.topics[row.palace]!
        : god === main.god
          ? visible
          : [visible, hidden].join(locale === 'zh-Hans' ? '与' : ' / ')
      : t(
          `与${b.names[earlier]}同见${branch}`,
          `${branch} as in ${b.names[earlier]}`,
          `${branch} seperti ${b.names[earlier]}`,
          `${b.names[earlier]} போலவே ${branch}`,
        );
  const top = name(pillar.stem),
    below = name(main.stem);
  function elementLink() {
    // This compares two stems within one pillar. Ten Gods still refer to the day master.
    const family = Math.floor(stemRelation(pillar.stem, main.stem) / 2);
    if (family === 0)
      return t(
        `${top}与${below}五行相同`,
        `${top} and ${below} share an element`,
        `${top} dan ${below} sama unsur`,
        `${top}, ${below} ஒரே தனிமம்`,
      );
    const [from, to] = family === 1 || family === 2 ? [top, below] : [below, top];
    return family === 1 || family === 4
      ? t(
          `${from}生${to}`,
          `${from} generates ${to}`,
          `${from} menjana ${to}`,
          `${from} என்பது ${to} தனிமத்தை உருவாக்குகிறது`,
        )
      : t(
          `${from}克${to}`,
          `${from} controls ${to}`,
          `${from} mengawal ${to}`,
          `${from} என்பது ${to} தனிமத்தை அடக்குகிறது`,
        );
  }

  function stemReading() {
    if (earlier !== undefined && row.previous && outer) {
      const previous = row.previous;
      const prior = previous.god === null ? b.master : b.gods[previous.god]!;
      const first = name(previous.stem);
      const firstName = b.names[earlier]!;
      if (previous.god === null && previous.stem === pillar.stem)
        return t(
          `日柱的${top}是日主。${b.names[row.index]}也见${top}，与日主同干，取${visible}。`,
          `${top} is the day master. The same stem in ${b.names[row.index]} reads as ${visible}.`,
          `${top} ialah tuan hari. Batang yang sama dalam ${b.names[row.index]} dibaca sebagai ${visible}.`,
          `${top} நாள் அதிபதி. அதே தண்டு ${b.names[row.index]} பகுதியில் ${visible} எனப் படிக்கப்படுகிறது.`,
        );
      if (previous.stem === pillar.stem)
        return t(
          `${firstName}和${b.names[row.index]}都是${stem}${branch}，天干同取${visible}，本气同取${hidden}。`,
          `${firstName} and ${b.names[row.index]} both show ${stem}${branch}. The roles repeat (${visible}, ${hidden}).`,
          `${firstName} dan ${b.names[row.index]} menunjukkan ${stem}${branch} dengan peranan sama (${visible}, ${hidden}).`,
          `${firstName}, ${b.names[row.index]} இரண்டிலும் ${stem}${branch}. இரண்டின் பங்குகளும் ஒன்றே (${visible}, ${hidden}).`,
        );
      return t(
        `${branch}中本气仍是${below}。天干从${firstName}的${first}（${prior}）换成${top}（${visible}）。`,
        `${branch} retains ${below}. The visible stem differs from ${firstName}, moving from ${first} (${prior}) to ${top} (${visible}).`,
        `${branch} masih mengandungi ${below}. Batang nyata ${firstName}, ${first} (${prior}), di sini menjadi ${top} (${visible}).`,
        `${branch} கிளையில் ${below} தொடர்கிறது. ${firstName} இடத்தில் ${first} (${prior}), இங்கு ${top} (${visible}).`,
      );
    }
    if (!outer) {
      const polarity =
        main.god % 2
          ? t('阴阳不同', 'opposite polarities', 'polariti berbeza', 'எதிர் துருவங்கள்')
          : pillar.stem % 2
            ? t('同属阴', 'both yin', 'kedua-duanya yin', 'இரண்டும் யின்')
            : t('同属阳', 'both yang', 'kedua-duanya yang', 'இரண்டும் யாங்');
      const reason =
        main.stem === pillar.stem
          ? t(`与日主同干`, 'identical to the day stem', 'sama dengan batang hari', 'நாள் தண்டே')
          : elementLink() + t('，', ' / ', ' / ', ' / ') + polarity;
      return t(
        `日支${branch}以${below}为本气。${reason}，所以${root}对日主而言是${hidden}。`,
        `${below} leads in ${branch}. ${reason} (${hidden}).`,
        `${below} ialah batang utama ${branch}. ${reason} (${hidden}).`,
        `${branch} கிளையின் முதன்மைத் தண்டு ${below}. ${reason} (${hidden}).`,
      );
    }
    if (main.stem === pillar.stem)
      return t(
        `天干和${branch}中本气同为${top}，都按${visible}看。`,
        `${top} is both visible and the main hidden stem of ${branch}. Both give ${visible}.`,
        `${top} nyata dan juga batang tersembunyi utama ${branch}. Kedua-duanya memberi ${visible}.`,
        `${top} வெளிப்படும் தண்டாகவும் ${branch} கிளையின் முதன்மை மறைத் தண்டாகவும் உள்ளது. இரண்டிலும் ${visible}.`,
      );
    return t(
      `天干${stem}取${visible}，${branch}中本气${root}取${hidden}。${elementLink()}。`,
      `Visible ${stem} reads as ${visible}, and ${root} in ${branch} as ${hidden}. ${elementLink()}.`,
      `Batang nyata ${stem} ialah ${visible}, dan ${root} dalam ${branch} ialah ${hidden}. ${elementLink()}.`,
      `வெளிப்படும் ${stem} என்பது ${visible}. ${branch} கிளையின் ${root} என்பது ${hidden}. ${elementLink()}.`,
    );
  }
  function focus() {
    if (!outer || main.stem === pillar.stem)
      return t(
        `${hidden}在这里看的是${inner.text}。`,
        `${hidden} highlights ${inner.text}.`,
        `${hidden} menekankan ${inner.text}.`,
        `${hidden} இங்கு குறிப்பது ${inner.text}.`,
      );
    return t(
      `${visible}侧重${outer.text}，${hidden}则看${inner.text}。`,
      `${visible} concerns ${outer.text}, while ${hidden} concerns ${inner.text}.`,
      `${visible} menekankan ${outer.text}, manakala ${hidden} menekankan ${inner.text}.`,
      `${visible} குறிப்பது ${outer.text}. ${hidden} குறிப்பது ${inner.text}.`,
    );
  }
  function bridge() {
    if (earlier !== undefined && row.previous && outer) {
      if (row.previous.stem === pillar.stem && row.previous.god !== null)
        return t(
          `这两柱都对应${palace}，重复出现不能说明哪一面更强。`,
          `Both pillars refer to ${palace}. Repetition cannot tell us which theme is stronger.`,
          `Kedua-dua tiang merujuk kepada ${palace}. Ulangan tidak menunjukkan tema yang lebih kuat.`,
          `இரு தூண்களும் ${palace} இடத்தைக் குறிக்கின்றன. மீண்டும் வருவது வலிமைக்கு ஆதாரம் இல்லை.`,
        );
      if (god === main.god)
        return t(
          `${branch}中原本就藏着${top}。这次它也出现在天干，两处都指向${inner.text}。`,
          `${top} already lies within ${branch}. It is now visible too. Both point to ${inner.text}.`,
          `${top} sudah tersembunyi dalam ${branch}. Kini nyata juga. Kedua-duanya menekankan ${inner.text}.`,
          `${branch} கிளையில் மறைந்த ${top} இங்கும் வெளிப்படுகிறது. இரண்டும் குறிப்பது ${inner.text}.`,
        );
      if (row.previous.god !== null) {
        const old = labels.themes[row.previous.god]!.text;
        return t(
          `同一地支下，${b.names[earlier]}侧重${old}，${b.names[row.index]}更适合从${outer.text}来理解。`,
          `${b.names[earlier]} highlights ${old}. Here the focus is ${outer.text}.`,
          `${b.names[earlier]} menekankan ${old}. Di sini tumpuannya ${outer.text}.`,
          `${b.names[earlier]} குறிப்பது ${old}. இங்கு கவனம் ${outer.text}.`,
        );
      }
      if (outer.emphasis !== inner.emphasis) {
        const note = contrast(outer.emphasis, inner.emphasis, locale);
        return t(
          `${visible}侧重${outer.text}。结合日柱的${hidden}看，${note}`,
          `${visible} adds ${outer.text} to the day’s ${hidden} theme. ${note}`,
          `${visible} menambah sudut ${outer.text} pada tema ${hidden} hari. ${note}`,
          `நாளின் ${hidden} உடன் ${visible} சேர்க்கும் கவனம் ${outer.text}. ${note}`,
        );
      }
      return t(
        `日柱的${hidden}看${inner.text}，这里的${visible}则侧重${outer.text}。`,
        `The day highlighted ${inner.text}. ${visible} adds a focus on ${outer.text}.`,
        `Hari menekankan ${inner.text}. ${visible} menambah sudut ${outer.text}.`,
        `நாள் குறிப்பது ${inner.text}. ${visible} சேர்க்கும் கவனம் ${outer.text}.`,
      );
    }
    if (!emphasis) return focus();
    const echo =
      emphasis === inner.emphasis
        ? (locale === 'zh-Hans' ? branch + '中所藏的' : '') + hidden
        : emphasis === outer?.emphasis
          ? visible
          : null;
    if (echo) {
      const shared = {
        lead: t(
          '谁有决定权，谁承担后果',
          'who decides and who bears the consequences',
          'siapa membuat keputusan dan menanggung akibatnya',
          'யார் முடிவெடுத்து விளைவை ஏற்கிறார்',
        ),
        adapt: t(
          '情况变化时，哪些做法需要调整',
          'which decisions should change when conditions shift',
          'apa yang perlu disesuaikan jika keadaan berubah',
          'சூழல் மாறினால் எதை மாற்ற வேண்டும்',
        ),
        agree: t(
          '彼此的期待有没有说清楚',
          'whether expectations have been made clear',
          'sama ada jangkaan masing-masing jelas',
          'எதிர்பார்ப்புகள் தெளிவாக உள்ளனவா',
        ),
        sustain: t(
          '眼前的投入能否长久维持',
          'whether the current effort can last',
          'sama ada usaha ini boleh diteruskan',
          'இப்போதைய முயற்சியைத் தொடர முடியுமா',
        ),
      }[emphasis];
      return t(
        `${echo}和${stars}都让人留意${shared}。`,
        `Both ${echo} and ${stars} draw attention to ${shared}.`,
        `${echo} dan ${stars} menyorot persoalan yang sama, iaitu ${shared}.`,
        `${echo} மற்றும் ${stars} இரண்டின் பொதுக் கருத்து — ${shared}.`,
      );
    }
    const note = contrast(inner.emphasis, emphasis, locale);
    return t(
      `把${hidden}和${stars}放在一起看，${note}`,
      `${hidden} and ${stars} differ in emphasis. ${note}`,
      `${hidden} dan ${stars} berbeza penekanan. ${note}`,
      `${hidden}, ${stars} இரண்டின் கவனம் வேறு. ${note}`,
    );
  }
  return {
    palace,
    heading,
    bazi:
      stemReading() + (earlier === undefined && emphasis ? (locale === 'zh-Hans' ? '' : ' ') + focus() : ''),
    link: bridge(),
  };
}

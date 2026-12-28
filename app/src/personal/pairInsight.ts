import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { branches, stems, tr } from './common';
import { pairLabels } from './pairLabels';
import { pairSummary } from './pairSummary';
import { pairFacts, linkKind, type PairFacts } from './pairInsightFacts';
import { insightLabels } from './pairInsightLabels';
import type { Couple } from './pairReadingRules';
import { stemRelation } from './protocol';

type Cell = NonNullable<PairFacts['first']>;
const glyph = (value: Cell['left']['value']) => stems[value.stem]! + branches[value.branch]!;

export function pairInsight(charts: Couple, locale: Locale) {
  const facts = pairFacts(charts);
  const { sides, first, second, day, comparison } = facts;
  const p = pairLabels(locale),
    b = baziLabels(locale);
  const { focus, contrast, fields } = insightLabels(locale);
  const zh = locale === 'zh-Hans';
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const join = zh ? '' : ' ';
  const plain = zh
    ? pairSummary(comparison, day ? glyph(day.left.value) : '', day ? glyph(day.right.value) : '')
    : null;
  const title = plain?.title ?? p[comparison.summary];

  function person(i: 0 | 1) {
    const side = sides[i],
      who = p.people[i]!;
    if (!side) return who + (zh ? '的日柱还没确定，无法定日主和夫妻宫。' : ' · ' + b.noMaster);
    const name = stems[side.day.stem],
      palace = branches[side.day.branch];
    const root = stems[side.principal],
      natal = b.gods[side.palaceGod];
    const meaning = focus[side.palaceGod];
    const base = t(
      `${who}日主${name}${b.elements[side.day.element]}，夫妻宫${palace}的本气${root}为${natal}，侧重${meaning}。`,
      `${who} (${name}). Partner palace ${palace} has ${root} as its main stem, ${natal} (${meaning}).`,
      `${who} (${name}). Batang utama ${root} di istana pasangan ${palace} ialah ${natal} (${meaning}).`,
      `${who} (${name}). துணை இடம் ${palace}. முதன்மைத் தண்டு ${root}, ${natal} (${meaning}).`,
    );
    if (!side.other || side.otherGod === null) return base;
    const target = stems[side.other.stem],
      label = b.gods[side.otherGod]!,
      emphasis = focus[side.otherGod];
    const same = side.otherGod === side.palaceGod;
    if (same)
      return (
        base +
        join +
        t(
          `对方日干恰好也是${root}。同一个字在两处呼应，只说明主题一致。`,
          `The other day stem is also ${root}. One theme appears in both places.`,
          `Batang hari pasangan juga ${root}. Tema yang sama muncul di kedua-dua tempat.`,
          `துணையின் நாள் தண்டும் ${root}. இரு இடங்களிலும் ஒரே கருத்து.`,
        )
      );
    const key = [side.palaceGod, side.otherGod]
      .map((x) => Math.floor(x / 2))
      .sort()
      .join('');
    const distinction = contrast[key]!;
    return [
      base,
      t(
        `对方日干${target}对应${label}，看的是${emphasis}。`,
        `The other day stem ${target} reads as ${label} (${emphasis}).`,
        `Batang hari pasangan ${target} dibaca sebagai ${label} (${emphasis}).`,
        `துணையின் நாள் தண்டு ${target}, ${label} (${emphasis}).`,
      ),
      distinction,
    ].join(join);
  }
  const perspectives: [string, string] = [person(0), person(1)];

  const mark = (s: Cell['left'], index: 0 | 1) =>
    [p.people[index], b.names[s.index], glyph(s.value)].join(join);
  const evidence = (cell: Cell) =>
    mark(cell.left, 0) +
    (zh ? '与' : ' × ') +
    mark(cell.right, 1) +
    (zh ? '见' : ' · ') +
    cell.links.map((link) => p.links[link]).join(zh ? '、' : ' / ');
  const dayEvidence = plain?.text ?? (day ? (day.links.length ? evidence(day) : p.neutral) : p.missing);
  function domain(cell: Cell) {
    const a = fields[cell.left.index]!,
      c = fields[cell.right.index]!;
    return a === c ? a : a + t('和', ' and ', ' dan ', ' / ') + c;
  }
  function scope(cell: Cell) {
    const area = domain(cell);
    const kind = linkKind(cell.links);
    if (kind === 'mixed')
      return t(
        `在${area}上，共同意愿与执行中的分歧可以并存。`,
        `For ${area}, shared intent can coexist with different ways of acting.`,
        `Dalam hal ${area}, niat serupa boleh disertai cara bertindak yang berbeza.`,
        `${area} சார்ந்து நோக்கம் ஒன்று என்றாலும் நடைமுறை மாறலாம்.`,
      );
    if (kind === 'bond')
      return t(
        `${area}是两人可能找到共同点的地方。`,
        `Potential common ground lies in ${area}.`,
        `Titik persamaan mungkin terletak pada ${area}.`,
        `${area} சார்ந்து ஒற்றுமைக்கு இடமுண்டு.`,
      );
    if (cell.links.includes('clash'))
      return t(
        `在${area}上，双方看重的先后次序可能不同。`,
        `Timing and priorities may differ around ${area}.`,
        `Masa dan keutamaan mungkin berbeza dalam hal ${area}.`,
        `${area} சார்ந்து நேரமும் முன்னுரிமையும் மாறலாம்.`,
      );
    if (cell.links.includes('harm'))
      return t(
        `在${area}上，值得留意双方默认的期待是否一致。`,
        `Unspoken expectations about ${area} deserve attention.`,
        `Jangkaan tersirat tentang ${area} perlu diperhatikan.`,
        `${area} சார்ந்த சொல்லாத எதிர்பார்ப்புகளைக் கவனிக்கலாம்.`,
      );
    return t(
      `在${area}上，值得分清哪些要求来自自己，哪些是双方的约定。`,
      `For ${area}, distinguish personal standards from mutual agreements.`,
      `Dalam hal ${area}, bezakan piawaian sendiri dan persetujuan bersama.`,
      `${area} சார்ந்து சொந்த விதியையும் உடன்பாட்டையும் பிரித்துப் பார்க்கலாம்.`,
    );
  }

  function background() {
    const refs = facts.background.flatMap((s, i) => {
      const partner = sides[i === 0 ? 1 : 0];
      if (!s || !partner) return [];
      const god = stemRelation(partner.day.stem, s.value.stem);
      const who = p.people[i === 0 ? 1 : 0]!,
        position = mark(s, i === 0 ? 0 : 1);
      return [
        t(
          `${who}看${position}的天干为${b.gods[god]}，侧重${focus[god]}。`,
          `${who} reads the stem of ${position} as ${b.gods[god]} (${focus[god]}).`,
          `${who} membaca batang ${position} sebagai ${b.gods[god]} (${focus[god]}).`,
          `${who} பார்வையில் ${position} தண்டு ${b.gods[god]} (${focus[god]}).`,
        ),
      ];
    });
    return refs;
  }

  function reading() {
    if (!day) {
      const absent = p.people.filter((_, i) => !sides[i]).join(' / ');
      const reason =
        absent +
        (zh ? '的日柱未定，保留各自已知的部分，不推断彼此关系。' : ' · ' + p.missing + '. ' + p.partial);
      return {
        opening: reason,
        takeaway: reason,
        exchange: '',
        context: first
          ? evidence(first) +
            t(
              '。这组字不能代替日柱。',
              '. This cannot stand in for the day pair.',
              '. Ini tidak menggantikan tiang hari.',
              '. இது நாள் தூண்களுக்கு மாற்றாகாது.',
            )
          : reason,
      };
    }
    const a = sides[0]!,
      c = sides[1]!;
    const angle = (i: 0 | 1) => {
      const x = sides[i]!;
      const n = x.otherGod!;
      const subject = p.people[i]! + join + stems[x.day.stem]!;
      const target = stems[x.other!.stem];
      return t(
        `从${p.people[i]}${stems[x.day.stem]}${b.elements[x.day.element]}看，${target}${b.elements[x.other!.element]}为${b.gods[n]}，主题是${focus[n]}。`,
        `${subject} reads ${target} as ${b.gods[n]} (${focus[n]}).`,
        `${subject} membaca ${target} sebagai ${b.gods[n]} (${focus[n]}).`,
        `${subject} பார்வையில் ${target} என்பது ${b.gods[n]} (${focus[n]}).`,
      );
    };
    const mutual =
      a.otherGod === c.otherGod
        ? t(
            `${stems[a.day.stem]}与${stems[c.day.stem]}同属${b.elements[a.day.element]}，双方互看都是${b.gods[a.otherGod!]}，共同的主题是${focus[a.otherGod!]}。`,
            `${stems[a.day.stem]} and ${stems[c.day.stem]} share ${b.elements[a.day.element]}. Each reads the other as ${b.gods[a.otherGod!]} (${focus[a.otherGod!]}).`,
            `${stems[a.day.stem]} dan ${stems[c.day.stem]} seunsur ${b.elements[a.day.element]}. Kedua-duanya saling melihat sebagai ${b.gods[a.otherGod!]} (${focus[a.otherGod!]}).`,
            `${stems[a.day.stem]}, ${stems[c.day.stem]} இரண்டுக்கும் ${b.elements[a.day.element]} தனிமம். இரு பார்வையிலும் ${b.gods[a.otherGod!]} (${focus[a.otherGod!]}).`,
          )
        : angle(0) + join + angle(1);
    if (!first) {
      const more = background();
      const context =
        more.join(join) ||
        t(
          '其余柱位不足以交叉核对，以上只读日柱。',
          'Only the day pair is available.',
          'Hanya tiang hari dapat dibandingkan.',
          'நாள் தூண்களை மட்டுமே ஒப்பிடலாம்.',
        );
      return {
        opening: mutual + (more.length ? join + more[0] : ''),
        context,
        takeaway: more[0] ?? mutual,
        exchange: more.length ? mutual : '',
      };
    }
    const boundary = zh ? '。' : '. ';

    const cross = evidence(first) + boundary;
    const implication = facts.repeated
      ? t(
          '这里重复了日柱已经出现的配对，不能据此加重判断。',
          'The day link repeats here. It adds no independent weight.',
          'Kaitan hari berulang di sini tanpa menambah bukti bebas.',
          'நாள் தொடர்பு மீண்டும் வருகிறது. இது தனிச் சான்றல்ல.',
        )
      : scope(first);
    const another = second ? join + evidence(second) + boundary + scope(second) : '';
    const kind = linkKind(first.links);
    const linked = domain(first);
    const counter = comparison.summary === 'union' && kind === 'tension';
    const parallel = comparison.summary === 'tension' && kind === 'bond';
    const turn = counter
      ? t(
          `日柱虽合，${evidence(first)}，分歧的线索落在${linked}上。`,
          `Despite the day pairing, ${evidence(first)} points to friction around ${linked}.`,
          `Walaupun tiang hari bergabung, ${evidence(first)} menunjukkan geseran dalam hal ${linked}.`,
          `${evidence(first)}. நாள் இணைவு இருந்தும் ${linked} சார்ந்து முரண் குறிப்பு உள்ளது.`,
        )
      : parallel
        ? t(
            `日支虽有摩擦的说法，${evidence(first)}，${linked}仍有配合的余地。`,
            `${evidence(first)} leaves room for agreement on ${linked} despite the day tension.`,
            `${evidence(first)}. Walaupun ada ketegangan hari, masih ada ruang untuk mencapai persetujuan tentang ${linked}.`,
            `${evidence(first)}. நாள் முரண் இருந்தாலும் ${linked} சார்ந்து உடன்பட இடமுண்டு.`,
          )
        : '';
    // The lead identifies the contrast. The chapter traces it to specific pillars.
    const opening = mutual + join + (turn || cross + implication);
    return {
      opening,
      context: cross + implication + another,
      takeaway: turn || cross + implication,
      exchange: mutual,
    };
  }
  const dayLine = day
    ? [glyph(day.left.value) + ' × ' + glyph(day.right.value), dayEvidence].join(' · ')
    : dayEvidence;
  return { title, dayLine, dayEvidence, perspectives, facts, ...reading() };
}

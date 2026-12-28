import { baziInsight } from './baziInsight';
import { baziLabels } from './baziLabels';
import { branches, stems, tr } from './common';
import { pairFacts } from './pairInsightFacts';
import { insightLabels } from './pairInsightLabels';
import { pairLabels } from './pairLabels';
import type { OverviewInput } from './pairOverviewRules';

export type Side = 0 | 1;

// Both chapters use the same directional comparison. A position is evidence
// for an exact stem only, never for a different stem of the same element.
export function portraitFacts({ charts, locale }: Pick<OverviewInput, 'charts' | 'locale'>) {
  const b = baziLabels(locale);
  const p = pairLabels(locale);
  const { focus, contrast } = insightLabels(locale);
  const facts = pairFacts(charts);
  const valid = [baziInsight(charts[0]), baziInsight(charts[1])] as const;
  const day = valid[0] && valid[1] ? facts.day : null;
  const zh = locale === 'zh-Hans';
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const join = (parts: string[]) => parts.filter(Boolean).join(zh ? '' : ' ');
  const dayName = (i: Side) => {
    const v = valid[i]?.day;
    return v ? stems[v.stem]! + branches[v.branch]! : '—';
  };
  const links = day ? day.links.map((k) => p.links[k]).join(zh ? '、' : ' / ') || p.neutral : p.missing;
  function view(i: Side) {
    const a = valid[i],
      side = facts.sides[i];
    if (!a || !side) return null;
    const dm = stems[a.day.stem],
      el = b.elements[a.day.element];
    const branch = branches[a.day.branch],
      root = stems[side.principal];
    const natal = b.gods[side.palaceGod],
      ownFocus = focus[side.palaceGod];
    const own = t(
      `你的日主「${dm}」属${el}。日支${branch}是传统所说的夫妻宫，其中以${root}为主，对你是${natal}。从这个角度看，亲密关系里的一个重点是${ownFocus}。`,
      `Your day master is ${dm} (${el}). In your partner palace, day branch ${branch}, the main stem ${root} reads as ${natal}. This brings ${ownFocus} into the discussion.`,
      `Tuan hari anda ialah ${dm} (${el}). Di istana pasangan, cabang hari ${branch}, batang utama ${root} ialah ${natal} bagi anda. Temanya ialah ${ownFocus}.`,
      `உங்கள் நாள் அதிபதி ${dm} (${el}). துணை இடமான நாள் கிளை ${branch} இன் முதன்மைத் தண்டு ${root}. உங்களுக்கு அது ${natal}. இங்கு கவனிக்க வேண்டியது ${ownFocus}.`,
    );
    if (!day || !side.other || side.otherGod === null)
      return { own, partner: '', placement: '', contrast: '' };
    const target = side.other.stem,
      glyph = stems[target]!;
    const label = b.gods[side.otherGod],
      meaning = focus[side.otherGod];
    const same = side.palaceGod === side.otherGod;
    const partner = same
      ? t(
          `对方的日干恰好也是${glyph}。这里说的是同一个字在两处出现，并不能据此断定对方一定能回应你的期待。`,
          `Your partner’s day stem is also ${glyph}. A repeated character cannot establish how your partner will meet an expectation.`,
          `Batang hari pasangan juga ${glyph}. Aksara yang berulang tidak menentukan cara pasangan memenuhi harapan anda.`,
          `துணையின் நாள் தண்டும் ${glyph}. ஒரே குறி வருவதால் மட்டும் உங்கள் எதிர்பார்ப்பை அவர் நிறைவேற்றுவார் என்று கூற முடியாது.`,
        )
      : t(
          `从${dm}看对方的日干${glyph}，对应的是${label}，侧重${meaning}。`,
          `From ${dm}, your partner’s day stem ${glyph} reads as ${label}, bringing in ${meaning}.`,
          `Dari sudut ${dm}, batang hari pasangan ${glyph} ialah ${label}, berkaitan dengan ${meaning}.`,
          `${dm} இலிருந்து பார்த்தால் துணையின் நாள் தண்டு ${glyph} என்பது ${label}. இங்கு முக்கியமானது ${meaning}.`,
        );
    const mark = (index: number, branch: number) => b.names[index] + (zh ? '' : ' ') + branches[branch];
    const exposed = [
      ...a.visible.filter((x) => x.stem === target).map((x) => x.index),
      ...(a.day.stem === target ? [2] : []),
    ]
      .sort()
      .map((j) => b.names[j])
      .join(zh ? '、' : ' / ');
    const hidden = a.hidden
      .filter((x) => x.stem === target)
      .map((x) => mark(x.index, x.branch))
      .join(zh ? '、' : ' / ');
    const main = a.dayMain.stem === target;
    const visibleLine = exposed
      ? t(
          `你自己的${exposed}也透出${glyph}。`,
          `${glyph} is visible in your chart (${exposed}).`,
          `${glyph} juga nyata dalam carta anda (${exposed}).`,
          `உங்கள் ஜாதகத்திலும் ${glyph} வெளிப்படுகிறது (${exposed}).`,
        )
      : '';
    const hiddenLine = hidden
      ? t(
          `${hidden}中藏有${glyph}。`,
          `Your branches also contain ${glyph} (${hidden}).`,
          `Cabang anda turut mengandungi ${glyph} (${hidden}).`,
          `உங்கள் கிளைகளிலும் ${glyph} உள்ளது (${hidden}).`,
        )
      : '';
    const distinction = main
      ? ''
      : a.hidden.some((x) => x.index === 2 && x.stem === target)
        ? t(
            `${glyph}在你的夫妻宫里，但本气是${root}。两种侧重可以并存，不宜把其中一种当作全部期待。`,
            `${glyph} is in your partner palace, but ${root} is its principal stem. Both themes can matter.`,
            `${glyph} ada di istana pasangan anda, tetapi batang utamanya ${root}. Kedua-dua tema boleh penting.`,
            `துணை இடத்தில் ${glyph} இருந்தாலும் முதன்மைத் தண்டு ${root}. இரு அம்சங்களும் முக்கியமாகலாம்.`,
          )
        : exposed || hidden
          ? t(
              `这份呼应落在夫妻宫以外，和日支${branch}本身的侧重有区别。`,
              `This overlap lies outside your partner palace. Day branch ${branch} has a distinct emphasis.`,
              `Persamaan ini di luar istana pasangan. Cabang hari ${branch} mempunyai penekanan tersendiri.`,
              `இந்த ஒற்றுமை துணை இடத்துக்கு வெளியே உள்ளது. நாள் கிளை ${branch} இன் நோக்கம் வேறு.`,
            )
          : t(
              `在你已确认的明干和藏干中未见${glyph}。这个角色来自两人对照，不能说你缺少这种能力。`,
              `${glyph} is absent from your verified visible and hidden stems. This role comes from the comparison and implies no personal shortcoming.`,
              `${glyph} tiada dalam batang nyata atau tersembunyi yang disahkan. Peranan ini timbul daripada perbandingan dan tidak menandakan kekurangan diri.`,
              `உறுதியான வெளி, மறைத் தண்டுகளில் ${glyph} இல்லை. இந்த நிலை ஒப்பீட்டில் தோன்றுகிறது. இது உங்கள் குறையைக் காட்டவில்லை.`,
            );
    const key = [Math.floor(side.palaceGod / 2), Math.floor(side.otherGod / 2)].sort().join('');
    return {
      own,
      partner,
      placement: join([visibleLine, hiddenLine, distinction]),
      contrast: same ? '' : contrast[key]!,
    };
  }
  return {
    sides: [view(0), view(1)] as const,
    days: [dayName(0), dayName(1)] as const,
    links,
    kind: day ? facts.comparison.summary : ('missing' as const),
    partial: valid.some((chart) => !chart?.complete),
  };
}

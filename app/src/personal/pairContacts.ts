import { insightLabels } from './pairInsightLabels';
import type { Locale } from '../data/repository';
import { baziLabels } from './baziLabels';
import { branches, stems, tr } from './common';
import { pairLabels } from './pairLabels';
import type { Couple } from './pairReadingRules';
import { type pairHighlights, type PairLink } from './pairRules';
import { known } from './baziStrengthRules';
import { stemCombination } from './baziRelationsRules';

type Contact = ReturnType<typeof pairHighlights>['bond'][number];
type Side = 'bond' | 'friction';

export function contactEvidence(charts: Couple, entry: Contact, locale: Locale) {
  const { i, j, links } = entry;
  const a = charts[0].pillars[i],
    b = charts[1].pillars[j];
  if (!a || !b || !known(a) || !known(b)) return '';
  const label = pairLabels(locale);
  const names = baziLabels(locale).names;
  const zh = locale === 'zh-Hans';
  const first = [label.people[0], names[i], stems[a.stem]! + branches[a.branch]!].join(zh ? '' : ' ');
  const second = [label.people[1], names[j], stems[b.stem]! + branches[b.branch]!].join(zh ? '' : ' ');
  const proof = links.map((id) => label.links[id]).join(zh ? '、' : ' / ');
  return [first, second].join(zh ? '与' : ' × ') + (zh ? '有' : ' · ') + proof;
}

// Keep both readings of a mixed cell. Do not infer a transformation or a full
// punishment group from the two characters in a single cell.
export function contactReading(charts: Couple, entry: Contact, locale: Locale, side: Side) {
  const { i, j, links } = entry;
  const a = charts[0].pillars[i],
    b = charts[1].pillars[j];
  if (!a || !b || !known(a) || !known(b)) return '';
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const first = insightLabels(locale).fields;
  const z = locale === 'zh-Hans';
  const both = i === j;
  const subject = both
    ? first[i]!
    : t(
        '男方的' + first[i] + '和女方的' + first[j],
        'his ' + first[i] + ' and her ' + first[j],
        first[i] + ' pihak lelaki dan ' + first[j] + ' pihak wanita',
        'ஆணின் ' + first[i] + ', பெண்ணின் ' + first[j],
      );
  const join = (arr: string[]) => arr.join(z ? '' : ' ');
  const stem = stems[a.stem]! + stems[b.stem]!,
    branch =
      z && a.branch === b.branch ? '两个' + branches[a.branch] : branches[a.branch]! + branches[b.branch]!;
  const combo = stemCombination(a.stem, b.stem);
  const { links: names } = pairLabels(locale);
  const keys = (items: PairLink[]) => items.map((id) => names[id]).join(z ? '、' : ' / ');
  const friction = links.filter((id) => id !== 'stem' && id !== 'combine');
  const bond = links.filter((id) => id === 'stem' || id === 'combine');
  if (side === 'bond') {
    const main =
      links.includes('stem') && combo !== null
        ? t(
            stem +
              '相合，传统归在' +
              baziLabels(locale).elements[combo] +
              '这一组。' +
              (links.includes('combine') ? branch + '也有六合。' : ''),
            stem +
              ' form a stem pair in the ' +
              baziLabels(locale).elements[combo] +
              ' group.' +
              (links.includes('combine') ? ' ' + branch + ' also form a branch pair.' : ''),
            stem +
              ' bergabung dalam kumpulan ' +
              baziLabels(locale).elements[combo] +
              '.' +
              (links.includes('combine') ? ' ' + branch + ' turut bergabung.' : ''),
            stem +
              ' தண்டுகள் ' +
              baziLabels(locale).elements[combo] +
              ' தொகுதியில் இணைகின்றன.' +
              (links.includes('combine') ? ' ' + branch + ' கிளைகளும் இணைகின்றன.' : ''),
          )
        : t(
            branch + '形成六合，联系落在地支。',
            branch + ' form a pair at the branch level.',
            branch + ' bergabung pada peringkat cabang.',
            branch + ' கிளைகளில் இணைவு உள்ளது.',
          );
    const meaning = friction.length
      ? t(
          '同一位置也见' + keys(friction) + '。谈到' + subject + '，有共同意愿和落实时遇到阻力可以同时成立。',
          'The same comparison also shows ' +
            keys(friction) +
            '. Agreement about ' +
            subject +
            ' may still leave practical differences.',
          'Perbandingan yang sama juga menunjukkan ' +
            keys(friction) +
            '. Persetujuan tentang ' +
            subject +
            ' masih boleh berbeza dalam pelaksanaan.',
          'இதே இடத்தில் ' +
            keys(friction) +
            ' உள்ளது. ' +
            subject +
            ' பற்றி உடன்பட்டாலும் நடைமுறையில் வேறுபாடு இருக்கலாம்.',
        )
      : both
        ? t(
            '两边指向同一层面。谈到' + subject + '，可以从已经做得到的配合看起。',
            'Both positions concern ' +
              subject +
              '. Look for arrangements that already work for both of you.',
            'Kedua-duanya menyentuh ' + subject + '. Perhatikan apa yang sudah dapat dilakukan bersama.',
            'இரு இடங்களும் ' + subject + ' பற்றியவை. தற்போது எதில் இணைந்து செயல்பட முடிகிறது என்பதைக் கவனிக்கலாம்.',
          )
        : t(
            '这条联系把' + subject + '放在一起看。能否配合，取决于两件事能不能兼顾。',
            'Here the link connects ' + subject + '. Cooperation depends on making room for both.',
            'Kaitan ini menghubungkan ' + subject + '. Kerjasama memerlukan ruang untuk kedua-duanya.',
            'இந்த இணைவு ' + subject + ' ஆகியவற்றைத் தொடர்புபடுத்துகிறது. இரண்டுக்கும் இடம் தருவது முக்கியம்.',
          );
    return join([main, meaning]);
  }
  const meaning = friction.includes('clash')
    ? t(
        '「冲」看两边的节奏和方向。先分清目标不同，还是对先后次序的看法不同。',
        'A clash brings pace and direction into focus. Different timing can look like different goals.',
        'Pertembungan menyorot rentak dan arah. Masa yang berbeza boleh disangka matlamat yang berbeza.',
        'மோதல் வேகத்தையும் திசையையும் சுட்டுகிறது. காலம் மாறுவதால் இலக்கும் வேறு எனத் தோன்றலாம்.',
      )
    : friction.includes('harm')
      ? t(
          '「害」值得留意的是没说清的期待。一边认为已经尽责，另一边可能在等完全不同的回应。',
          'Harm points to unspoken expectations. One person may feel they have done their part while the other expected a different response.',
          'Kaitan ini menyorot jangkaan tersirat. Satu pihak mungkin berasa tugas selesai sedangkan pihak lain menanti respons yang berbeza.',
          'மறைமுகமான எதிர்பார்ப்புகளைக் கவனிக்கலாம். ஒருவர் தன் பங்கை நிறைவேற்றியதாக எண்ணியும் மற்றவர் வேறு பதிலை எதிர்பார்க்கலாம்.',
        )
      : t(
          '「刑」在这里用来检查反复卡住的规矩，尤其是同一条约定对两人是否同样适用。',
          'This link raises the issue of repeating rules. Consider whether the same agreement applies equally to both people.',
          'Lihat semula aturan yang kerap menimbulkan masalah dan sama ada kedua-duanya terikat pada syarat yang sama.',
          'தொடர்ந்து சிக்கல் தரும் விதிகளைக் கவனிக்கலாம். ஒரே நிபந்தனை இருவருக்கும் சமமாகப் பொருந்துகிறதா என்பதைப் பாருங்கள்.',
        );
  const lead = t(
    branch + '见' + keys(friction) + '，可从' + subject + '来理解。',
    branch + ' · ' + keys(friction) + '. Consider ' + subject + '.',
    branch + ' · ' + keys(friction) + '. Perhatikan ' + subject + '.',
    branch + ' · ' + keys(friction) + '. ' + subject + ' ஆகியவற்றைக் கவனிக்கலாம்.',
  );
  const same = bond.length
    ? t(
        '这里同时有' + keys(bond) + '，两条线索要一起保留。',
        'Keep the accompanying ' + keys(bond) + ' in view.',
        'Ambil kira juga ' + keys(bond) + '.',
        keys(bond) + ' என்பதையும் சேர்த்துப் பார்க்க வேண்டும்.',
      )
    : '';
  return join([lead, meaning, same].filter(Boolean));
}

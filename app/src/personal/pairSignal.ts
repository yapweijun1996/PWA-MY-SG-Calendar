import type { Locale } from '../data/repository';
import { tr } from './common';
import { linkKind } from './pairInsightFacts';
import type { PairLink } from './pairRules';

// Only call with a verified cell. A pairing and a caution may coexist.
export function pairSignal(locale: Locale, a: string, b: string, links: PairLink[]) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const first = links.includes('stem'),
    last = links.includes('combine');
  const kind = linkKind(links);
  const x = a[first ? 0 : 1],
    y = b[first ? 0 : 1],
    u = a[1],
    v = b[1];
  if (kind === 'mixed')
    return t(
      `${x}与${y}相合，${u}与${v}也有牵制。`,
      `${x} and ${y} pair, but ${u} and ${v} also signal tension.`,
      `${x} dan ${y} berpasangan, namun ${u} dan ${v} juga menunjukkan ketegangan.`,
      `${x}, ${y} இணைகின்றன. ${u}, ${v} இடையே முரண் குறிப்பும் உள்ளது.`,
    );
  if (first && last)
    return t(
      `${x}与${y}、${u}与${v}，两组字都相合。`,
      `Both pairs match: ${x} and ${y}, ${u} and ${v}.`,
      `Kedua-duanya berpadanan: ${x} dan ${y}, ${u} dan ${v}.`,
      `${x}, ${y} மற்றும் ${u}, ${v} ஆகிய இரு இணைகளும் பொருந்துகின்றன.`,
    );
  if (kind === 'bond')
    return t(
      `${first ? '前' : '后'}一组字相合，${x}与${y}是一对。`,
      `${x} and ${y} form a traditional pair.`,
      `${x} dan ${y} berpadanan mengikut kaedah tradisional.`,
      `${x}, ${y} மரபுப்படி இணையாவன.`,
    );
  if (links.includes('clash'))
    return t(
      `${u}与${v}在十二地支中正好相对。`,
      `${u} and ${v} sit opposite each other in the cycle of twelve.`,
      `${u} dan ${v} bertentangan dalam kitaran dua belas.`,
      `பன்னிரண்டு குறிகளின் வட்டத்தில் ${u}, ${v} எதிரெதிரே உள்ளன.`,
    );
  if (kind === 'tension')
    return t(
      `传统上，${u}与${v}提示要留意期待的差异。`,
      `${u} and ${v} suggest checking for different expectations.`,
      `${u} dan ${v} mengajak kita menyemak perbezaan harapan.`,
      `${u}, ${v} எதிர்பார்ப்புகளில் வேறுபாடு உள்ளதா எனக் கேட்கத் தூண்டுகின்றன.`,
    );
  return t(
    `${a}和${b}没有列出的合或冲，不能据此说不合。`,
    `No listed pairing or clash for ${a} and ${b}. This does not mean incompatibility.`,
    `Tiada padanan atau pertembungan tersenarai bagi ${a} dan ${b}. Ini tidak bermakna tidak serasi.`,
    `${a}, ${b} இடையே பட்டியலிட்ட இணைவும் மோதலும் இல்லை. பொருத்தம் இல்லை எனக் கூற முடியாது.`,
  );
}

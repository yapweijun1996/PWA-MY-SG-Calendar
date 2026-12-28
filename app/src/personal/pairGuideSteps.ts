import type { Locale } from '../data/repository';
import { tr } from './common';
import type { pairFirstLook } from './pairFirstLook';
import type { pairSelection } from './pairSelection';
import { pairPurpose, type PairPurpose } from './pairPurpose';
import { pairBoard } from './pairBoardText';
import { linkKind } from './pairInsightFacts';
import type { PairLink } from './pairRules';

export type GuideStep = {
  spot: 'answer' | 'finding' | 'question' | 'left' | 'right' | 'conclusion';
  excerpt: string;
  caption: string;
  terms?: [string, string];
};
type Source = {
  locale: Locale;
  board: boolean;
  purpose: PairPurpose;
  row: number;
  col: number;
  reading: ReturnType<typeof pairSelection>;
  pillars: [string[], string[]];
  opening: NonNullable<ReturnType<typeof pairFirstLook>>;
  links: PairLink[] | null;
};

// Use the selected cell's verified links. A pair of signs can occur in several
// traditional lists. None of those lists is a score, or an account of events.
function explainSigns(
  locale: Locale,
  a: string,
  b: string,
  links: PairLink[],
  hours?: [string, string],
  mixedHour = false,
) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const first = links.includes('stem');
  const last = links.includes('combine');
  const x = a[first ? 0 : 1]!,
    y = b[first ? 0 : 1]!;
  const u = a[1]!,
    v = b[1]!;
  const kind = linkKind(links);
  if (kind === 'mixed')
    return t(
      `按传统的配对表，${x}和${y}可以配成一对。换一条规则看，${u}和${v}又提醒人留意差异。两条规则回答的问题不同，不能加减打分。`,
      `${x} and ${y} pair on one traditional list. Another flags ${u} and ${v} as a reason to check for differences. They answer different questions, so they do not cancel out.`,
      `${x} dan ${y} berpasangan dalam satu senarai. Peraturan lain menandai ${u} dan ${v} untuk menyemak perbezaan. Kedua-dua bacaan ini tidak saling membatalkan.`,
      `ஒரு மரபுப் பட்டியலில் ${x}, ${y} இணைகின்றன. இன்னொரு விதியில் ${u}, ${v} வேறுபாடுகளைப் பற்றி கேட்கத் தூண்டுகின்றன. இவற்றைக் கூட்டிக் கழிக்க முடியாது.`,
    );
  if (first && last)
    return t(
      `${x}和${y}按传统规则能配成一对，${u}和${v}也是。这里的「合」说的是字。两个人对同一件事有没有共识，还得分别问。`,
      `${x} and ${y} form a traditional pair, as do ${u} and ${v}. “Match” here refers to the signs. It cannot tell us what the people agree on.`,
      `${x} dan ${y} berpasangan mengikut tradisi, begitu juga ${u} dan ${v}. Padanan ini hanya tentang aksara. Ia tidak membuktikan mereka sependapat.`,
      `மரபுப்படி ${x}, ${y} இணைகின்றன. அதேபோல் ${u}, ${v} இணைகின்றன. இந்தப் பொருத்தம் எழுத்துகளுக்கு மட்டுமே. இருவரும் எதில் ஒத்துப்போகிறார்கள் எனக் கேட்க வேண்டும்.`,
    );
  if (first || last)
    return t(
      `「合」就是在传统的配对表里，${x}和${y}列在一起。至于两个人愿不愿意一起做某件事，得听各自的回答。`,
      `A “match” means ${x} and ${y} appear together on a traditional list. Only the two people can say what they would like to do together.`,
      `Padanan bermakna ${x} dan ${y} disenaraikan bersama mengikut tradisi. Hanya mereka boleh menyatakan apa yang ingin dilakukan bersama.`,
      `மரபுப் பட்டியலில் ${x}, ${y} ஒன்றாக இருப்பதே இங்கு பொருத்தம். எதைச் சேர்ந்து செய்ய விரும்புகிறார்கள் என்று இருவரிடமும் கேட்டே அறியலாம்.`,
    );
  if (links.includes('clash')) {
    const circle = t(
      `把十二个字排成一圈，${u}和${v}正好隔了半圈，这就叫「冲」。`,
      `Place the twelve signs in a circle. ${u} and ${v} sit half a turn apart. This is called a “clash”. `,
      `Dalam bulatan dua belas aksara, ${u} dan ${v} saling bertentangan. Ini dipanggil pertembungan. `,
      `பன்னிரண்டு குறிகளை வட்டமாக வைத்தால் ${u}, ${v} எதிரெதிரே இருக்கும். இதுவே “மோதல்”. `,
    );
    return (
      circle +
      (hours && mixedHour
        ? t(
            `出生时段的${hours[0]}和${hours[1]}既在配对表里，也在提醒留意差异的表里。两条规则同时适用，不能拿一个「合」抵消出生日的「冲」。`,
            `The hour signs ${hours[0]} and ${hours[1]} appear on both the pairing and tension lists. One match does not cancel the opposite day signs.`,
            `Tanda waktu ${hours[0]} dan ${hours[1]} muncul dalam senarai padanan dan ketegangan. Padanan ini tidak membatalkan pertentangan tanda hari.`,
            `நேரக் குறிகள் ${hours[0]}, ${hours[1]} இணைவு, முரண் ஆகிய இரு பட்டியல்களிலும் உள்ளன. இந்த இணைவு நாளின் எதிர்நிலையை நீக்காது.`,
          )
        : hours
          ? t(
              `再看出生时段，${hours[0]}和${hours[1]}却能配成一对。只看一处就会漏掉另一面。`,
              `The hour signs ${hours[0]} and ${hours[1]} pair up. Either detail alone misses part of the picture.`,
              `Tanda masa lahir ${hours[0]} dan ${hours[1]} pula berpasangan. Melihat satu sahaja memberi gambaran separuh.`,
              `நேரக் குறிகளான ${hours[0]}, ${hours[1]} இணைகின்றன. ஒன்றை மட்டும் பார்த்தால் இன்னொன்று தெரியாது.`,
            )
          : t(
              '它说的是字的位置，不能据此断定两个人会吵架。',
              'It describes positions. It cannot predict an argument.',
              'Ini menjelaskan kedudukan, bukan meramalkan pertengkaran.',
              'இது இடத்தைக் குறிக்கிறது. இதனால் சண்டை வரும் என்று கணிக்க முடியாது.',
            ))
    );
  }
  if (kind === 'tension')
    return t(
      `传统读法会从${u}和${v}谈到彼此的期待。比如，同一句「晚点再说」，各自想到的时间一样吗？`,
      `In this tradition, ${u} and ${v} invite a check on expectations. If someone says “later”, do both picture the same time?`,
      `Mengikut tradisi, ${u} dan ${v} mengajak kita menyemak jangkaan. Jika seseorang kata “nanti”, adakah kedua-duanya membayangkan masa yang sama?`,
      `${u}, ${v} என்ற குறிகளால் எதிர்பார்ப்புகளைப் பற்றிக் கேட்கலாம். “பிறகு” என்றால் இருவரும் ஒரே நேரத்தை நினைப்பார்களா?`,
    );
  return t(
    `把${a}和${b}的前后两个字分别对照，没查到这里列的关系。就像两个人的生日不同，光凭这一点看不出合不合。`,
    `Comparing ${a} with ${b}, neither pair has a listed link. Like having different birthdays, this alone tells us little about getting along.`,
    `Tiada kaitan tersenarai antara dua pasang aksara ${a} dan ${b}. Seperti hari lahir yang berbeza, ini tidak menentukan keserasian.`,
    `${a}, ${b} இன் முதல், இரண்டாம் எழுத்துகளை ஒப்பிட்டதில் பட்டியலிட்ட தொடர்பு இல்லை. பிறந்த நாள் வேறாக இருப்பது போல, இதுவும் பொருத்தத்தைத் தீர்மானிக்காது.`,
  );
}

export function guideSteps({
  locale,
  board,
  purpose,
  row,
  col,
  reading,
  pillars,
  opening,
  links,
}: Source): GuideStep[] {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const prompt = pairPurpose(locale, purpose);
  const a = pillars[0][board ? row : 2]!,
    b = pillars[1][board ? col : 2]!;
  if (board) {
    const text = pairBoard(locale, purpose, row, col, reading);
    if (!reading.example || !links)
      return [
        { spot: 'left', excerpt: text.left, caption: reading.reason },
        { spot: 'right', excerpt: text.right, caption: reading.takeaway },
        { spot: 'conclusion', excerpt: text.conclusion, caption: reading.scope },
      ];
    const [left, right] = reading.positions;
    const introduce = purpose === 'introduce' && row === 2 && col === 2;
    const one = introduce
      ? t(
          `男方的出生日记作${a}。这张便签先问他是否愿意认识对方。可以私下问，让他有说「暂时不想」的余地。`,
          `${a} records his birth day. Ask him privately whether he would welcome an introduction, leaving room to decline.`,
          `${a} ialah catatan hari lahirnya. Tanya lelaki ini secara peribadi jika dia mahu berkenalan dan benarkan dia menolak.`,
          `அவருடைய பிறந்த நாளைக் குறிப்பது ${a}. அறிமுகம் வேண்டுமா என அவரிடம் தனியே கேளுங்கள். மறுக்கவும் இடமளியுங்கள்.`,
        )
      : t(
          `左边选的是${a}。传统上可以从这个位置聊「${left}」。先听听男方自己的例子，女方也可以回答同一道题。`,
          `The left selection is ${a}. Traditionally this position opens a question about “${left}”. Start with his own example. She can answer it too.`,
          `Sebelah kiri ialah ${a}. Mengikut tradisi kedudukan ini membuka topik “${left}”. Dengar contoh lelaki itu dahulu. Wanita itu juga boleh menjawab.`,
          `இடப்புறம் ${a}. மரபுப்படி “${left}” பற்றிப் பேச இந்த இடத்தைப் பயன்படுத்தலாம். முதலில் அவருடைய உதாரணத்தைக் கேளுங்கள். இருவரும் பதில் சொல்லலாம்.`,
        );
    const two = introduce
      ? t(
          `女方的出生日记作${b}。也要单独问她。如果她愿意，可以让她选先发消息，还是找机会当面聊。`,
          `${b} records her birth day. Ask her separately. If she is interested, would she prefer a message or an in-person introduction?`,
          `${b} ialah catatan hari lahir wanita itu. Tanya dia secara berasingan. Jika berminat, adakah dia lebih suka mesej atau berjumpa?`,
          `அவருடைய பிறந்த நாளைக் குறிப்பது ${b}. அவரிடமும் தனியே கேளுங்கள். விருப்பமிருந்தால் குறுஞ்செய்தியா, நேரில் சந்திப்பதா என்று கேட்கலாம்.`,
        )
      : t(
          `右边选的是${b}。从「${right}」这个角度，请女方举个例子。再把两人的回答放在一起，看看哪些地方需要问清楚。`,
          `On the right, ${b} opens the topic “${right}”. Ask her for an example, then compare the answers. What would you like to clarify?`,
          `Sebelah kanan, ${b} membuka topik “${right}”. Minta contoh daripada wanita itu dan bandingkan kedua-dua jawapan. Apa yang perlu dijelaskan?`,
          `வலப்புறம் ${b}. “${right}” பற்றி அவரிடம் ஓர் உதாரணம் கேளுங்கள். இரு பதில்களையும் ஒப்பிட்டால் எதைத் தெளிவுபடுத்த வேண்டும்?`,
        );
    return [
      { spot: 'left', excerpt: text.left, caption: one },
      { spot: 'right', excerpt: text.right, caption: two },
      { spot: 'conclusion', excerpt: text.conclusion, caption: explainSigns(locale, a, b, links) },
    ];
  }
  if (!links) return [];
  const [his, hers] = opening.angles;
  const read =
    t(
      `男方的出生日记作${a}，女方是${b}。每组两个字叫「日柱」。`,
      `His birth day is written ${a}, hers ${b}. Each pair is called a day pillar. `,
      `Hari lahir lelaki ditulis ${a}, wanita ${b}. Setiap pasangan aksara dipanggil tiang hari. `,
      `அவர்களின் பிறந்த நாட்கள் ${a}, ${b}. ஒவ்வோர் இரட்டைக் குறியும் “நாள் தூண்”. `,
    ) +
    (his === hers
      ? t(
          `用第一个字互相对照，两边都谈到「${his}」。两人心里的标准一样吗？要分别问才知道。`,
          `Read the first signs in either direction and the theme is “${his}”. Ask each what that means to them.`,
          `Bandingkan aksara pertama dari kedua-dua arah. Temanya sama, “${his}”. Tanya maksudnya bagi setiap orang.`,
          `முதல் குறிகளை இரு திசையிலும் ஒப்பிட்டால் “${his}” என்ற ஒரே கருத்து கிடைக்கும். ஒவ்வொருவருக்கும் அதன் பொருள் என்ன எனக் கேளுங்கள்.`,
        )
      : t(
          `传统上，从${a[0]}看${b[0]}，着眼于「${his}」。倒过来看，关注的是「${hers}」。这是同一件事的两个问法，双方都可以回答。`,
          `Reading ${a[0]} toward ${b[0]} suggests “${his}”. In reverse the focus is “${hers}”. Both people can explore either question.`,
          `Dari ${a[0]} ke ${b[0]}, temanya “${his}”. Arah sebaliknya menekankan “${hers}”. Kedua-duanya boleh membincangkan kedua-dua sudut.`,
          `${a[0]} இலிருந்து ${b[0]} வரை நோக்கினால் “${his}”. மறுதிசையில் “${hers}”. இருவரும் இரு கோணங்களையும் பற்றி பேசலாம்.`,
        ));
  const scene = opening.context?.scene;
  const caution = ['mixed', 'tension'].includes(linkKind(links));
  // Consent is required regardless of the reading. The optional follow-up
  // depends on what the comparison suggests checking, never a presumed answer.
  const question =
    {
      open: opening.example,
      introduce: caution
        ? t(
            '你愿意认识对方吗？如果愿意，哪些资料可以转达？',
            'Would you like an introduction? If so, what may I share?',
            'Mahu berkenalan? Jika ya, maklumat apa boleh saya kongsi?',
            'அறிமுகம் வேண்டுமா? ஆம் எனில் எதைப் பகிரலாம்?',
          )
        : prompt.question,
      unattached: caution
        ? t(
            '你想先聊聊，还是暂时不考虑认识新朋友？',
            'Would you like to chat, or would you rather pass for now?',
            'Mahu berbual atau belum bersedia buat masa ini?',
            'பேச விருப்பமா, இப்போதைக்கு வேண்டாமா?',
          )
        : prompt.question,
      consider: caution
        ? t(
            '你愿意交往吗？如果还有顾虑，想先谈清楚什么？',
            'Would you like to date? What would you like to clarify first?',
            'Mahu bercinta? Apa yang ingin dijelaskan dahulu?',
            'காதல் உறவு வேண்டுமா? முதலில் எதைத் தெளிவுபடுத்த விரும்புகிறீர்கள்?',
          )
        : prompt.question,
      together: scene?.example ?? opening.example,
    }[purpose] ?? opening.example;
  const invite =
    purpose === 'introduce'
      ? t(
          '可以分别问。有人说「再想想」，就先别交换联系方式。',
          'Ask separately. If someone needs time, hold off on sharing contact details.',
          'Tanya secara berasingan. Jika seseorang mahu berfikir dahulu, tangguhkan perkongsian maklumat hubungan.',
          'தனித்தனியே கேளுங்கள். யாரேனும் யோசிக்க நேரம் கேட்டால், தொடர்பு விவரங்களைப் பகிரக் காத்திருங்கள்.',
        )
      : purpose === 'together' && scene
        ? scene.check
        : purpose === 'open'
          ? opening.advice
          : opening.example;
  const field = links.includes('stem') ? 0 : 1;
  const hours: [string, string] | undefined = opening.comparesHours
    ? [pillars[0][3]![1]!, pillars[1][3]![1]!]
    : undefined;
  return [
    {
      spot: 'answer',
      excerpt:
        purpose === 'open'
          ? opening.answer
          : opening.lead + (locale === 'zh-Hans' ? '' : ' ') + prompt.answer,
      caption: read,
    },
    {
      spot: 'finding',
      excerpt: opening.finding,
      caption: explainSigns(locale, a, b, links, hours, opening.mixedHour),
      terms: [a[field]!, b[field]!],
    },
    { spot: 'question', excerpt: question, caption: invite },
  ];
}

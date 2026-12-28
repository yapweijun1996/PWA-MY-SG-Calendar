import { branchNames, branches } from '../domain/day-cycle';
import type { Locale } from '../data/repository';
import { tr } from './common';
import type { ReadingLesson } from './readingLesson';
import type { ziweiInsight } from './ziweiInsight';
import { ziweiLabels } from './ziweiLabels';

type Reading = NonNullable<ReturnType<typeof ziweiInsight>>;
type Seat = Reading['facts']['selected'];

export function ziweiLesson(reading: Reading, locale: Locale): ReadingLesson {
  const { selected, opposite, trines } = reading.facts;
  const zh = locale === 'zh-Hans';
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const z = ziweiLabels(locale);
  const palace = (s: Seat) => z.palaces[s.id]! + (zh && s.id !== 0 ? '宫' : '');
  const branch = (s: Seat) => (zh ? branches[s.branch]! : branchNames[s.branch]!);
  const stars = (s: Seat) => s.stars.map((i) => z.stars[i]).join(zh ? '、' : ' / ') || z.empty;
  const cell = (s: Seat) => palace(s) + ' · ' + branch(s);
  const here = palace(selected);
  const across = palace(opposite);
  const area = [
    t('个人选择', 'personal choices', 'pilihan sendiri', 'தனிப்பட்ட தேர்வு'),
    t('手足往来', 'sibling ties', 'hubungan adik-beradik', 'உடன்பிறந்தோர் உறவு'),
    t('伴侣相处', 'life with a partner', 'hubungan pasangan', 'துணையுடன் உறவு'),
    t('照料晚辈', 'care for younger people', 'penjagaan generasi muda', 'இளையோர் பராமரிப்பு'),
    t('收支安排', 'income and expenses', 'pendapatan dan belanja', 'வரவும் செலவும்'),
    t('日常作息', 'daily routines', 'rutin harian', 'அன்றாட வழக்கம்'),
    t('外出与新环境', 'new surroundings', 'persekitaran baharu', 'புதிய சூழல்'),
    t('朋友与合作', 'friendship and teamwork', 'rakan dan kerjasama', 'நட்பும் ஒத்துழைப்பும்'),
    t('工作职责', 'work responsibilities', 'tugas kerja', 'வேலைப் பொறுப்புகள்'),
    t('居住空间', 'living space', 'ruang kediaman', 'வாழும் இடம்'),
    t('休息与兴趣', 'rest and interests', 'rehat dan minat', 'ஓய்வும் விருப்பங்களும்'),
    t('与长辈相处', 'ties with elders', 'hubungan dengan orang tua', 'மூத்தோர் உறவு'),
  ][selected.id]!;
  const count = selected.stars.length;
  const topics = [
    {
      label: t('宫位', 'Palace', 'Istana', 'ஜாதக இடம்'),
      explanation: t(
        '命盘分成十二格，每格叫一宫。宫名点出生活主题，地支标出位置。',
        'Each of the twelve cells is a palace. Its name gives the topic and its branch marks the position.',
        'Setiap satu daripada 12 petak ialah istana. Nama menunjukkan topik, cabang menandakan kedudukan.',
        'பன்னிரண்டு கட்டங்களில் ஒவ்வொன்றும் ஓர் இடம். பெயர் அதன் தலைப்பையும் கிளை அதன் நிலையையும் குறிக்கும்.',
      ),
      example: t(
        here + '在' + branch(selected) + '，这里看' + area + '。',
        cell(selected) + ' · ' + area,
        cell(selected) + ' · ' + area,
        cell(selected) + ' · ' + area,
      ),
    },
    {
      label: t('主星', 'Major stars', 'Bintang utama', 'முதன்மை நட்சத்திரங்கள்'),
      explanation:
        count === 0
          ? t(
              '十四颗主星都不在这一宫，就叫空宫。宫名代表的主题仍然存在。',
              'A palace with none of the fourteen major stars is empty. Its topic still applies.',
              'Istana tanpa satu pun daripada 14 bintang utama disebut kosong. Topiknya tetap ada.',
              '14 முதன்மை நட்சத்திரங்களிலும் ஒன்று கூட இல்லாத இடம் காலி எனப்படும். அதன் தலைப்பு தொடரும்.',
            )
          : count === 1
            ? t(
                '主星是解读宫位的传统符号。这里有十四主星中的一颗，读时要结合宫名。',
                'Major stars are traditional symbols. One of the fourteen is here. Read it with this palace’s topic.',
                'Bintang utama ialah simbol tradisional. Satu daripada 14 bintang berada di sini. Bacalah bersama topik istana.',
                'முதன்மை நட்சத்திரங்கள் மரபுச் சின்னங்கள். பதினான்கில் ஒன்று இங்குள்ளது. இடத்தின் தலைப்போடு சேர்த்துப் படிக்கலாம்.',
              )
            : t(
                '十四主星中有两颗在这里，叫双星同宫。两颗要合起来读，数量不代表好坏。',
                'Two of the fourteen major stars share this palace. Read the combination. The count is not a rating.',
                'Dua daripada 14 bintang utama berkongsi istana ini. Baca gabungannya. Bilangan bukan penilaian.',
                '14 முதன்மை நட்சத்திரங்களில் இரண்டு இங்கு இணைகின்றன. இரண்டையும் சேர்த்துப் படிக்கலாம். எண்ணிக்கை தரத்தைக் குறிக்காது.',
              ),
      example: here + ' · ' + stars(selected),
    },
    {
      label: t('对宫', 'Opposite palace', 'Istana bertentangan', 'எதிர் இடம்'),
      explanation: t(
        '从本宫沿外圈走六格就是对宫。两宫可以对照，主星仍各在原位。',
        'Move six steps around the outer ring to find the opposite palace. Compare them without moving their stars.',
        'Gerak enam langkah di gelang luar ke istana bertentangan. Bandingkan tanpa mengalihkan bintang.',
        'வெளிவட்டத்தில் ஆறு கட்டங்கள் நகர்ந்தால் எதிர் இடம். நட்சத்திரங்களை மாற்றாமல் இரண்டையும் ஒப்பிடலாம்.',
      ),
      example: cell(selected) + ' ↔ ' + cell(opposite) + ' · ' + stars(opposite),
    },
    {
      label: t(
        '三合与三方四正',
        'Trines and the four palaces',
        'Trigon dan empat istana',
        'முக்கோணமும் நான்கு இடங்களும்',
      ),
      explanation: t(
        '从本宫沿地支顺序走四格、八格，找到两个三合宫。两宫加上本宫和对宫，就是三方四正。',
        'Four and eight steps ahead in branch order give the two trines. Add this palace and its opposite to read all four.',
        'Empat dan lapan langkah mengikut urutan cabang memberi dua istana trigon. Tambah istana ini dan yang bertentangan untuk membaca keempat-empatnya.',
        'கிளை வரிசையில் நான்கு, எட்டு கட்டங்கள் நகர்ந்தால் இரு முக்கோண இடங்கள். இந்த இடமும் எதிர் இடமும் சேர்ந்து நான்காகும்.',
      ),
      example: trines.map((s) => '+' + ((s.branch - selected.branch + 12) % 12) + ' ' + cell(s)).join(' / '),
    },
  ];

  // Ask about a visible placement, even when the local palace has no stars.
  // A co-located pair gets a geometry question with a real trine as the alternative.
  const locateStar = count < 2 && (count > 0 || opposite.stars.length > 0);
  const target = locateStar && count > 0 ? selected : opposite;
  const other = locateStar ? (target === selected ? opposite : selected) : trines[0]!;
  const answer = selected.branch % 2 === 0 ? 1 : 0;
  const star = stars(target);
  return {
    title: t('读懂' + here, 'Reading ' + here, 'Membaca ' + here, here + ' இடத்தைப் படிப்போம்'),
    topics,
    quiz: {
      question: locateStar
        ? t(
            '这张盘里，' + star + '在哪一宫？',
            'Which palace holds ' + star + ' on this chart?',
            'Istana manakah yang mengandungi ' + star + ' pada carta ini?',
            star + ' இந்த ஜாதகத்தில் எந்த இடத்தில் உள்ளது?',
          )
        : t(
            here + '的对宫是哪一宫？',
            'Which palace is opposite ' + here + '?',
            'Istana manakah yang bertentangan dengan ' + here + '?',
            here + ' இடத்திற்கு எதிரில் எது இருக்கிறது?',
          ),
      choices: answer === 0 ? [palace(target), palace(other)] : [palace(other), palace(target)],
      answer,
      why: locateStar
        ? t(
            '看' +
              branch(target) +
              '这一格，' +
              star +
              '在' +
              palace(target) +
              '。' +
              (count === 0 ? here + '仍是空宫。' : '两宫相隔六格。'),
            'At branch ' +
              branch(target) +
              ', ' +
              palace(target) +
              ' holds ' +
              star +
              '. ' +
              (count === 0 ? here + ' stays empty.' : 'The palaces are six steps apart.'),
            'Di cabang ' +
              branch(target) +
              ', ' +
              palace(target) +
              ' mengandungi ' +
              star +
              '. ' +
              (count === 0 ? here + ' kekal kosong.' : 'Kedua-duanya berjarak enam langkah.'),
            branch(target) +
              ' கிளையில் ' +
              palace(target) +
              ' இடத்தில் ' +
              star +
              ' உள்ளது. ' +
              (count === 0 ? here + ' காலியாகவே உள்ளது.' : 'இரண்டுக்கும் இடைவெளி ஆறு கட்டங்கள்.'),
          )
        : t(
            '从' + here + '走六格到' + across + '，走四格到' + palace(other) + '。',
            'From ' + here + ', six steps lead to ' + across + ' and four to ' + palace(other) + '.',
            'Dari ' + here + ', enam langkah ke ' + across + ' dan empat ke ' + palace(other) + '.',
            here + ' இடத்திலிருந்து ஆறு கட்டங்களில் ' + across + ', நான்கு கட்டங்களில் ' + palace(other) + '.',
          ),
    },
  };
}

import type { LearnContent } from '../contract';
import { text } from './card';

export const terms: LearnContent['terms'] = {
  pillar: {
    name: text('柱', 'Pillar (Zhu)', 'Tiang (Zhu)'),
    meaning: text(
      '出生的年、月、日、时各用两个字表示。每一对叫一柱，四柱合起来就是八字。',
      'A pillar is a pair of characters for the year, month, day or hour of birth. Together the four pairs make up the eight characters of BaZi.',
      'Setiap tiang ada dua aksara yang mewakili tahun, bulan, hari atau jam kelahiran. Empat pasang aksara ini membentuk BaZi, yang bermaksud lapan aksara.',
    ),
  },
  stem: {
    name: text('天干', 'Stem (Tian Gan)', 'Batang (Tian Gan)'),
    meaning: text(
      '每柱的第一个字叫天干。天干有十个，每个都属于五行中的一种。',
      'The first character in each pillar is the stem. Each of the ten stems belongs to one of the five elements.',
      'Aksara pertama pada setiap tiang dipanggil batang. Ada sepuluh batang dan setiap satunya tergolong dalam satu daripada lima unsur.',
    ),
  },
  branch: {
    name: text('地支', 'Branch (Di Zhi)', 'Cabang (Di Zhi)'),
    meaning: text(
      '每柱的第二个字叫地支，共有十二种。日柱的地支简称日支。',
      'The second character in each pillar is one of twelve branches. The one in the day pillar is the day branch.',
      'Aksara kedua pada setiap tiang ialah satu daripada dua belas cabang. Cabang pada tiang hari dipanggil cabang hari.',
    ),
  },
  dayMaster: {
    name: text('日主', 'Day Master (Ri Zhu)', 'Tuan hari (Ri Zhu)'),
    meaning: text(
      '日柱的天干就是日主，代表“我”。其他天干都跟它比较，它本身不计分。',
      'The Day Master is the stem of the day pillar and stands for “me”. We compare the other stems with it and leave it out of the count.',
      'Tuan hari ialah batang pada tiang hari yang mewakili “saya”. Kita bandingkan batang lain dengannya tanpa mengira mata untuk tuan hari sendiri.',
    ),
  },
  element: {
    name: text('五行', 'Five elements (Wu Xing)', 'Lima unsur (Wu Xing)'),
    meaning: text(
      '传统上用木、火、土、金、水这五类来归纳事物，合称五行。',
      'Traditionally, the five elements are a way to group things under Wood, Fire, Earth, Metal and Water.',
      'Dalam tradisi ini, pelbagai benda dikelaskan mengikut lima unsur, iaitu Kayu, Api, Tanah, Logam dan Air.',
    ),
  },
  hiddenStem: {
    name: text('藏干', 'Hidden stem (Cang Gan)', 'Batang tersembunyi (Cang Gan)'),
    meaning: text(
      '传统上，每个地支里藏着一到三个天干。这里也把这些藏干算进去。',
      'Traditionally, each branch holds one to three hidden stems. We count these stems too.',
      'Mengikut tradisi, setiap cabang mengandungi satu hingga tiga batang tersembunyi. Kita turut mengira batang ini.',
    ),
  },
  generate: {
    name: text('生', 'Generate (Sheng)', 'Menjana (Sheng)'),
    meaning: text(
      '生就是滋养，像水滋润树木。水生木，木生火，火生土，土生金，金生水。',
      'One element feeds another, like water nourishing a tree. Each generates the next (Water → Wood → Fire → Earth → Metal → Water).',
      'Satu unsur menyuburkan unsur lain, seperti air menyuburkan pokok. Setiap unsur menjana unsur seterusnya (Air → Kayu → Api → Tanah → Logam → Air).',
    ),
  },
  control: {
    name: text('克', 'Control (Ke)', 'Mengawal (Ke)'),
    meaning: text(
      '克就是制约，像水能灭火。水克火，火克金，金克木，木克土，土克水。',
      'One element keeps another in check, like water putting out a fire. Each controls the next (Water → Fire → Metal → Wood → Earth → Water).',
      'Satu unsur mengawal unsur lain, seperti air memadamkan api. Setiap unsur mengawal unsur seterusnya (Air → Api → Logam → Kayu → Tanah → Air).',
    ),
  },
  band: {
    name: text('档位', 'Band', 'Julat'),
    meaning: text(
      '这里把主题所占的份额分成三档，分别是较少、中等和较多。',
      'We use three bands to describe a theme’s share of the chart. It can be small, medium or large.',
      'Kita guna tiga julat untuk menunjukkan saiz bahagian setiap tema dalam carta, iaitu kecil, sederhana dan besar.',
    ),
  },
  borderline: {
    name: text('临界', 'Borderline', 'Di sempadan'),
    meaning: text(
      '这里把月柱的地支算两份。如果改算一份或一份半就会换档，这个主题就处在临界点。',
      'We count the month branch twice here. A theme is borderline if counting that branch once or one and a half times changes its band.',
      'Di sini kita kira cabang bulan dua kali. Jika julat berubah apabila kita mengiranya sekali atau satu setengah kali, tema itu berada di sempadan.',
    ),
  },
  share: {
    name: text('份额', 'Share', 'Bahagian'),
    meaning: text(
      '想象总分是一整个蛋糕，分给某个主题的那一块就是它的份额。',
      'Imagine all the points as one cake. A theme’s share is its slice of the cake.',
      'Bayangkan jumlah mata sebagai sebiji kek. Setiap potong kek mewakili bahagian satu tema.',
    ),
  },
  combine: {
    name: text('合', 'Combination (He)', 'Gabungan (He)'),
    meaning: text(
      '传统上有六对地支叫作合，可以想成两个字靠在一起。',
      'Traditionally, six pairs of branches count as combinations. Picture the two characters drawing together.',
      'Mengikut tradisi, ada enam pasangan cabang yang disebut gabungan. Bayangkan dua aksara yang saling mendekati.',
    ),
  },
  clash: {
    name: text('冲', 'Clash (Chong)', 'Pertembungan (Chong)'),
    meaning: text(
      '把十二地支依次排成一圈，正对面的两个地支，传统上叫作冲。',
      'Place the twelve branches in order around a circle. Traditionally, two branches directly opposite each other form a clash.',
      'Susun dua belas cabang mengikut urutan dalam satu bulatan. Mengikut tradisi, dua cabang yang bertentangan membentuk pertembungan.',
    ),
  },
  punish: {
    name: text('刑', 'Friction (Xing)', 'Geseran (Xing)'),
    meaning: text(
      '传统上，有些地支配在一起叫作刑。这里指两个字之间的摩擦，并没有处罚谁的意思。',
      'Traditionally, certain branch pairs are called Xing. It’s an image of friction between characters and says nothing about anyone being punished.',
      'Mengikut tradisi, pasangan cabang tertentu dipanggil Xing. Di sini Xing menggambarkan geseran antara dua aksara dan tiada kaitan dengan menghukum sesiapa.',
    ),
  },
  harm: {
    name: text('害', 'Hidden strain (Hai)', 'Ketegangan tersirat (Hai)'),
    meaning: text(
      '传统上有六对地支叫作害。这里指两个字之间不容易察觉的牵绊。',
      'Traditionally, six pairs of branches are called Hai. Think of a subtle tension between the two characters.',
      'Mengikut tradisi, enam pasangan cabang dipanggil Hai. Bayangkan ketegangan yang sukar dikesan antara dua aksara.',
    ),
  },
};

import type { LearnContent } from '../contract';
import { card, text } from './card';

export const pillars: LearnContent['pillars'] = [
  {
    name: text('年柱', 'Year pillar', 'Tiang tahun'),
    meaning: card(
      'pillar.year',
      '传统上，年柱代表祖辈和小时候生活的环境。',
      'Traditionally, the year pillar stands for ancestors and the world around us in early childhood.',
      'Mengikut tradisi, tiang tahun dikaitkan dengan nenek moyang dan suasana hidup semasa kecil.',
      'school',
    ),
  },
  {
    name: text('月柱', 'Month pillar', 'Tiang bulan'),
    meaning: card(
      'pillar.month',
      '传统上，月柱代表父母和成长环境，也可以指工作环境。',
      'Traditionally, the month pillar represents parents and the surroundings we grew up in. It can also represent the workplace.',
      'Mengikut tradisi, tiang bulan dikaitkan dengan ibu bapa dan suasana semasa kita membesar. Ia juga boleh merujuk kepada suasana di tempat kerja.',
      'school',
    ),
  },
  {
    name: text('日柱', 'Day pillar', 'Tiang hari'),
    meaning: card(
      'pillar.day',
      '传统上，日柱代表自己和伴侣。',
      'Traditionally, the day pillar represents you and your partner.',
      'Mengikut tradisi, tiang hari dikaitkan dengan diri sendiri dan pasangan.',
      'school',
    ),
  },
  {
    name: text('时柱', 'Hour pillar', 'Tiang jam'),
    meaning: card(
      'pillar.hour',
      '传统上，时柱代表子女和晚年的生活。',
      'Traditionally, the hour pillar represents children and life in later years.',
      'Mengikut tradisi, tiang jam dikaitkan dengan anak-anak dan kehidupan pada usia lanjut.',
      'school',
    ),
  },
];

export const elements: LearnContent['elements'] = [
  {
    name: text('木', 'Wood', 'Kayu'),
    picture: card(
      'element.wood',
      '想想窗边的九层塔，枝头刚冒出两片嫩叶。',
      'Picture a basil plant by the window with two new leaves at the tip.',
      'Bayangkan pokok selasih di tepi tingkap dengan dua helai daun muda di hujung pucuk.',
    ),
  },
  {
    name: text('火', 'Fire', 'Api'),
    picture: card(
      'element.fire',
      '想想咖啡店里，水壶底下那圈蓝色的火。',
      'Picture the ring of blue flame under a kettle at the kopitiam.',
      'Bayangkan api biru yang melingkari dasar cerek di kedai kopi.',
    ),
  },
  {
    name: text('土', 'Earth', 'Tanah'),
    picture: card(
      'element.earth',
      '想想雨后花园里的泥土，踩一脚就留下鞋印。',
      'Picture a shoe print in the soft garden soil after rain.',
      'Bayangkan kesan tapak kasut pada tanah lembut di kebun selepas hujan.',
    ),
  },
  {
    name: text('金', 'Metal', 'Logam'),
    picture: card(
      'element.metal',
      '想想搅拌咖啡时，不锈钢汤匙碰到杯边的叮叮声。',
      'Imagine the clink of a stainless steel spoon against the cup as you stir your coffee.',
      'Bayangkan bunyi sudu keluli tahan karat berlaga dengan cawan semasa anda mengacau kopi.',
    ),
  },
  {
    name: text('水', 'Water', 'Air'),
    picture: card(
      'element.water',
      '想想午后下大雨，雨水沿着屋檐流下来。',
      'Picture rainwater pouring off the roof during an afternoon downpour.',
      'Bayangkan air mengalir dari tepi bumbung ketika hujan lebat pada waktu petang.',
    ),
  },
];

export const dayMasters: LearnContent['dayMasters'] = [
  card(
    'master.jia',
    '甲属木。想想校园里那棵高大的芒果树。',
    'For Jia (Wood), picture a tall mango tree in the school grounds.',
    'Untuk Jia (Kayu), bayangkan pokok mangga yang tinggi di kawasan sekolah.',
  ),
  card(
    'master.yi',
    '乙属木。想想小花盆里的一株薄荷。',
    'For Yi (Wood), picture a sprig of mint growing in a small pot.',
    'Untuk Yi (Kayu), bayangkan sepokok pudina di dalam pasu kecil.',
  ),
  card(
    'master.bing',
    '丙属火。想想早上照亮巴刹的太阳。',
    'For Bing (Fire), picture the morning sun lighting up the market.',
    'Untuk Bing (Api), bayangkan cahaya matahari pagi yang menyinari pasar.',
  ),
  card(
    'master.ding',
    '丁属火。想想油灯里轻轻摇动的小火苗。',
    'For Ding (Fire), picture the flickering flame of an oil lamp.',
    'Untuk Ding (Api), bayangkan api pelita yang bergoyang perlahan.',
  ),
  card(
    'master.wu',
    '戊属土。想想远处那座大山。',
    'For Wu (Earth), picture a mountain in the distance.',
    'Untuk Wu (Tanah), bayangkan gunung yang kelihatan dari jauh.',
  ),
  card(
    'master.ji',
    '己属土。想想菜园里刚翻松的泥土。',
    'For Ji (Earth), picture freshly turned soil in a vegetable patch.',
    'Untuk Ji (Tanah), bayangkan tanah yang baru digemburkan di kebun sayur.',
  ),
  card(
    'master.geng',
    '庚属金。想想劈柴用的铁斧头。',
    'For Geng (Metal), picture an iron axe for chopping firewood.',
    'Untuk Geng (Logam), bayangkan kapak besi untuk membelah kayu api.',
  ),
  card(
    'master.xin',
    '辛属金。想想一只打磨得发亮的银手镯。',
    'For Xin (Metal), picture a silver bangle polished to a shine.',
    'Untuk Xin (Logam), bayangkan gelang perak yang digilap hingga berkilat.',
  ),
  card(
    'master.ren',
    '壬属水。想想大桥下那条宽阔的河。',
    'For Ren (Water), picture a wide river flowing under a bridge.',
    'Untuk Ren (Air), bayangkan sungai yang lebar mengalir di bawah jambatan.',
  ),
  card(
    'master.gui',
    '癸属水。想想清早香蕉叶上的露珠。',
    'For Gui (Water), picture drops of dew on a banana leaf at dawn.',
    'Untuk Gui (Air), bayangkan titisan embun pada daun pisang pada awal pagi.',
  ),
];

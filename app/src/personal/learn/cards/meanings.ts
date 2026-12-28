import type { LearnContent } from '../contract';
import { card } from './card';

export const meanings: LearnContent['meanings'] = {
  peers: {
    child: card(
      'meaning.peers.child',
      '您的孩子可以和同学一起练跑，运动会时又跟对方比赛。朋友也可以是对手。',
      'Your child and a classmate might train together and then race each other on sports day. That’s one way friends can also be competitors.',
      'Anak anda dan rakan sekelasnya mungkin berlatih bersama, kemudian berlumba sesama sendiri pada hari sukan. Kawan juga boleh menjadi pesaing.',
    ),
    adult: card(
      'meaning.peers.adult',
      '同事可以一起想点子，开会时也可以各自提出不同的方案。',
      'Colleagues can share ideas and still put forward different proposals at a meeting.',
      'Rakan sekerja boleh berkongsi idea dan masing-masing mengemukakan cadangan yang berbeza dalam mesyuarat.',
    ),
    elder: card(
      'meaning.peers.elder',
      '打羽球双打时，朋友这一局跟您搭档，下一局也可以是您的对手。',
      'In badminton doubles, a friend can be your partner in one game and your opponent in the next.',
      'Dalam badminton beregu, kawan yang menjadi pasangan anda dalam satu permainan boleh menjadi lawan anda dalam permainan berikutnya.',
    ),
  },
  expression: {
    child: card(
      'meaning.expression.child',
      '您的孩子画一幅画，或用积木搭出故事里的房子，都是在表达想法。',
      'Your child can express an idea by drawing a picture or using blocks to build a house from a story.',
      'Anak anda boleh menyampaikan idea dengan melukis atau menggunakan blok mainan untuk membina rumah seperti dalam buku cerita.',
    ),
    adult: card(
      'meaning.expression.adult',
      '跟同事解释新点子时，随手画张草图也是一种表达。',
      'A quick sketch is one way to explain a new idea to a colleague.',
      'Lakaran ringkas pun boleh membantu anda menerangkan idea baharu kepada rakan sekerja.',
    ),
    elder: card(
      'meaning.expression.elder',
      '想让朋友知道一条街以前的样子，您可以说给对方听，也可以画给对方看。',
      'To show a friend how a street used to look, you might describe it or draw a picture.',
      'Anda boleh menggambarkan suasana jalan pada masa dahulu kepada kawan melalui cerita atau lukisan.',
    ),
  },
  wealth: {
    child: card(
      'meaning.wealth.child',
      '您和孩子商量零用钱怎么分，多少拿来买点心，多少留下来，就是在做预算。',
      'You and your child can plan a simple budget by deciding how much pocket money to spend on snacks and how much to keep.',
      'Anda dan anak boleh merancang belanja bersama, misalnya berapa banyak wang saku untuk membeli kuih dan berapa banyak untuk disimpan.',
    ),
    adult: card(
      'meaning.wealth.adult',
      '去巴刹前先看看冰箱里有什么，再列购物清单，就是在安排手头的资源。',
      'Planning starts with what you have, like checking the fridge before making a list for the market.',
      'Contoh mudah merancang belanja ialah melihat dahulu isi peti sejuk sebelum membuat senarai barang untuk dibeli di pasar.',
    ),
    elder: card(
      'meaning.wealth.elder',
      '准备聚餐时，您可以按人数来估算要买多少米。',
      'For a gathering, you can use the number of guests to work out how much rice to buy.',
      'Untuk jamuan, anda boleh menganggarkan jumlah beras yang perlu dibeli berdasarkan bilangan tetamu.',
    ),
  },
  work: {
    child: card(
      'meaning.work.child',
      '责任可以是一件小事。比如您和孩子说好，晚饭前由孩子摆好汤匙。',
      'A responsibility can be small. You and your child might agree that their job is to set out the spoons before dinner.',
      'Tanggungjawab boleh bermula dengan tugas kecil. Contohnya, anda dan anak bersetuju bahawa tugasnya ialah menyusun sudu sebelum makan malam.',
    ),
    adult: card(
      'meaning.work.adult',
      '排班时说好谁开店、谁关店，就是把工作和责任分清楚。',
      'A duty roster that says who opens and closes the shop makes each person’s responsibilities clear.',
      'Jadual bertugas yang menyatakan siapa yang membuka dan menutup kedai menjelaskan tanggungjawab masing-masing.',
    ),
    elder: card(
      'meaning.work.elder',
      '邻居一起办活动，有人订场地，有人负责联络大家，这就是分工。',
      'For a neighbourhood event, one person might book the venue while another contacts the participants. That’s one way to share the work.',
      'Untuk aktiviti kejiranan, seorang boleh menempah tempat dan seorang lagi menghubungi peserta. Begitulah tugas boleh dibahagikan.',
    ),
  },
  support: {
    child: card(
      'meaning.support.child',
      '您陪孩子读故事，遇到新词时一起翻图画词典，就是在支持孩子学习。',
      'When you read a story with your child and look up a new word together in a picture dictionary, you’re helping them learn.',
      'Apabila anda membaca cerita bersama anak dan mencari makna perkataan baharu dalam kamus bergambar, anda membantu anak belajar.',
    ),
    adult: card(
      'meaning.support.adult',
      '刚接手一项工作，同事在旁边示范一次，就是一种支持。',
      'Support can be as simple as a colleague showing you how to do a task you’ve just taken on.',
      'Apabila anda baru mengambil alih sesuatu tugas, rakan sekerja boleh membantu dengan menunjukkan caranya.',
    ),
    elder: card(
      'meaning.support.elder',
      '您学种香兰时，朋友示范怎么把幼苗分开来种，就是一种支持。',
      'When you’re learning to grow pandan, a friend can help by showing you how to separate the young plants.',
      'Semasa anda belajar menanam pandan, kawan boleh membantu dengan menunjukkan cara mengasingkan anak pokok.',
    ),
  },
  relationship: {
    child: card(
      'meaning.relationship.child',
      '这里说的是您的孩子和家人、朋友之间的亲近感，比如放学回家路上一起聊聊学校的趣事。',
      'This theme is about closeness with family and friends. One example is your child sharing a funny story on the way home from school.',
      'Tema ini tentang hubungan rapat anak anda dengan keluarga dan kawan. Contohnya, anak anda berkongsi cerita lucu dalam perjalanan pulang dari sekolah.',
    ),
    adult: card(
      'meaning.relationship.adult',
      '跟亲近的人在咖啡店吃早餐，慢慢聊一聊彼此的近况，也是一种陪伴。',
      'Sharing breakfast at the kopitiam and catching up is one way to spend time with someone close.',
      'Bersarapan sambil bertanya khabar di kedai kopi ialah satu cara meluangkan masa dengan orang yang rapat dengan anda.',
    ),
    elder: card(
      'meaning.relationship.elder',
      '跟老朋友互传语音，聊聊今天遇到的小事，也能让人感到亲近。',
      'Exchanging voice messages with a longtime friend about little things from your day can be a way to feel close.',
      'Berkongsi cerita harian melalui pesanan suara dengan kawan lama juga boleh membuatkan anda rasa dekat dengannya.',
    ),
  },
};

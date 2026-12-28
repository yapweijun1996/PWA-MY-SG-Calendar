import type { LearnContent } from '../contract';
import { card } from './card';

export const reflections: LearnContent['reflections'] = {
  peers: {
    child: card(
      'reflection.peers.child',
      '您见过孩子和朋友玩哪些既要合作又有比赛的游戏？',
      'In which games have you seen your child and their friends work together and compete?',
      'Dalam permainan apa anda pernah melihat anak anda dan kawan-kawannya bekerjasama dan bersaing?',
    ),
    adult: card(
      'reflection.peers.adult',
      '你和同事有没有试过因为意见不同，反而一起想出了新做法？',
      'Have you and a colleague ever come up with a new approach together because you saw things differently?',
      'Pernahkah perbezaan pendapat membantu anda dan rakan sekerja mencari cara baharu untuk melakukan sesuatu bersama-sama?',
    ),
    elder: card(
      'reflection.peers.elder',
      '和朋友打一场友谊赛，您最享受的是什么？',
      'When you play a friendly match, which part do you enjoy most?',
      'Apa yang paling anda sukai tentang perlawanan persahabatan?',
    ),
  },
  expression: {
    child: card(
      'reflection.expression.child',
      '最近孩子用画画或做手工的方式，跟您分享了什么故事？',
      'What story has your child shared with you lately through something they drew or made?',
      'Apakah cerita yang dikongsi oleh anak anda baru-baru ini melalui lukisan atau hasil tangannya?',
    ),
    adult: card(
      'reflection.expression.adult',
      '要告诉朋友怎么去夜市，你喜欢画张小地图，还是说说沿途有哪些地标？',
      'To show a friend the way to the night market, do you prefer to sketch a map or describe landmarks?',
      'Kalau kawan tanya jalan ke pasar malam, anda lebih suka melukis peta atau menyebut mercu tanda di sepanjang jalan?',
    ),
    elder: card(
      'reflection.expression.elder',
      '要跟朋友说起一条熟悉的老街，您想先讲哪个细节？',
      'When describing a familiar old street to a friend, what detail would you start with?',
      'Kalau bercerita kepada kawan tentang jalan lama yang anda kenal, apa yang ingin anda ceritakan dahulu?',
    ),
  },
  wealth: {
    child: card(
      'reflection.wealth.child',
      '在文具店里，您和孩子怎么决定用手上的零钱买什么？',
      'At the stationery shop, how do you and your child decide what to buy with the coins you have?',
      'Di kedai alat tulis, bagaimana anda dan anak memilih barang yang hendak dibeli dengan wang syiling yang ada?',
    ),
    adult: card(
      'reflection.wealth.adult',
      '去巴刹前，你通常会先检查哪些食材还够不够用？',
      'Which ingredients do you usually check for at home before going to the market?',
      'Sebelum ke pasar, bahan masakan apa yang biasanya anda periksa dahulu di rumah?',
    ),
    elder: card(
      'reflection.wealth.elder',
      '准备多人聚餐时，您平常怎么估计食材的分量？',
      'How do you usually work out how much food to prepare for a group?',
      'Bagaimanakah anda biasanya menganggarkan kuantiti makanan untuk jamuan?',
    ),
  },
  work: {
    child: card(
      'reflection.work.child',
      '您和孩子一起准备晚餐时，通常怎么分工？',
      'When you and your child get dinner ready together, how do you usually share the tasks?',
      'Apabila anda dan anak menyediakan makan malam bersama, bagaimana biasanya anda membahagikan tugas?',
    ),
    adult: card(
      'reflection.work.adult',
      '跟同事换班时，你们怎么确认还有哪些事要做？',
      'At a shift change, how do you and your colleagues check what’s left to do?',
      'Semasa bertukar syif, bagaimana anda dan rakan sekerja menyemak kerja yang masih perlu dibuat?',
    ),
    elder: card(
      'reflection.work.elder',
      '如果和邻居一起办活动，您想负责哪一部分？',
      'If you were organising an event with neighbours, which part would you like to take on?',
      'Kalau anda dan jiran menganjurkan aktiviti bersama, tugas apa yang anda ingin buat?',
    ),
  },
  support: {
    child: card(
      'reflection.support.child',
      '陪孩子学新东西时，您和孩子喜欢一起试，还是先看别人示范？',
      'When your child is learning something new, do you both like to try it together or watch someone show you first?',
      'Apabila anak belajar sesuatu yang baharu, anda dan anak lebih suka mencuba bersama atau melihat orang lain menunjuk caranya dahulu?',
    ),
    adult: card(
      'reflection.support.adult',
      '上次学做一件新事情时，别人怎么示范，让你看懂了步骤？',
      'The last time you learnt a new task, what did someone show you that made the steps clearer?',
      'Kali terakhir anda belajar sesuatu yang baharu, bagaimana tunjuk ajar orang lain membantu anda memahami langkah-langkahnya?',
    ),
    elder: card(
      'reflection.support.elder',
      '最近您学到了什么小窍门，又跟别人分享了什么？',
      'What tip have you picked up from someone recently, and what have you passed on to others?',
      'Apakah petua yang anda pelajari baru-baru ini dan apa pula yang anda kongsikan dengan orang lain?',
    ),
  },
  relationship: {
    child: card(
      'reflection.relationship.child',
      '您留意到哪些小事让孩子和家人或朋友更亲近？',
      'What little moments have you noticed that bring your child closer to family or friends?',
      'Apakah perkara kecil yang anda perasan dapat merapatkan hubungan anak dengan keluarga atau kawan?',
    ),
    adult: card(
      'reflection.relationship.adult',
      '和亲近的人在一起，什么时候你最自在，最想聊聊心里话？',
      'When do you feel most at ease opening up to someone close to you?',
      'Bilakah anda paling selesa berkongsi isi hati dengan orang yang rapat dengan anda?',
    ),
    elder: card(
      'reflection.relationship.elder',
      '您喜欢怎样跟住得远的亲友保持联系？',
      'How do you like to keep in touch with friends and family who live far away?',
      'Apakah cara kegemaran anda untuk terus berhubung dengan saudara-mara dan kawan yang tinggal jauh?',
    ),
  },
};

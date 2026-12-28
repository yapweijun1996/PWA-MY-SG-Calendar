import type { LearnContent } from '../contract';
import { card } from './card';

export const relations: LearnContent['relations'] = {
  combine: card(
    'relation.combine',
    '传统上，合有靠拢的意思，像两股线拧在一起。合不一定是好事。',
    'Traditionally, a combination suggests coming together, like two threads twisted into one. A combination isn’t automatically good.',
    'Mengikut tradisi, gabungan menggambarkan dua benda yang bercantum, seperti dua helai benang yang dipintal bersama. Gabungan tidak semestinya baik.',
    'project',
    'combine',
  ),
  clash: card(
    'relation.clash',
    '传统上，冲表示方向相反，像两股水流迎面相遇。冲不一定是坏事。',
    'Traditionally, a clash suggests opposing directions, like two currents meeting head-on. A clash isn’t automatically bad.',
    'Mengikut tradisi, pertembungan menggambarkan dua arah yang bertentangan, seperti dua arus yang bertemu. Pertembungan tidak semestinya buruk.',
    'project',
    'clash',
  ),
  punish: card(
    'relation.punish',
    '传统上，刑有互相牵制的意思，像两扇门一开就卡在一起。',
    'Traditionally, Xing suggests friction, like two doors that catch on each other as they open.',
    'Mengikut tradisi, Xing menggambarkan geseran, ibarat dua daun pintu yang tersangkut antara satu sama lain apabila dibuka.',
    'project',
    'punish',
  ),
  harm: card(
    'relation.harm',
    '传统上，害指不明显的牵绊，像拉窗帘时，布角被钩子勾住了。',
    'Traditionally, Hai suggests a hidden snag, like a corner of a curtain catching on a hook as you draw it.',
    'Mengikut tradisi, Hai menggambarkan halangan yang kurang ketara, seperti hujung langsir yang tersangkut pada cangkuk apabila ditarik.',
    'project',
    'harm',
  ),
  none: card(
    'relation.none',
    '日支跟其他已知地支之间没有这四种关系，这里无从解读。这不代表身边没有亲近的人。',
    'The day branch has none of these four links with the known branches, so there’s nothing to read here. It doesn’t mean you have no one close.',
    'Antara cabang yang diketahui, tiada satu pun daripada empat padanan ini melibatkan cabang hari, jadi tiada apa untuk ditafsirkan. Ini tidak bermakna tiada orang yang rapat dengan anda.',
  ),
};

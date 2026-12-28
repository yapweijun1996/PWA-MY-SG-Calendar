import type { Card, LearnContent, Text } from '../contract';

// The references identify element directions and branch pairs. The everyday examples are ours.
export const sources = {
  project: { title: 'BaZi for beginners · Project teaching wording' },
  elements: {
    title: 'Wu Xing Da Yi, volume 2, On the flourishing and resting of the four seasons',
    url: 'https://zh.wikisource.org/zh-hans/五行大義/2',
  },
  combine: {
    title: 'San Ming Tong Hui, volume 2, Six combinations',
    url: 'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/026/',
  },
  clash: {
    title: 'San Ming Tong Hui, volume 2, Six clashes',
    url: 'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/032/',
  },
  punish: {
    title: 'San Ming Tong Hui, volume 2, Xing',
    url: 'https://www.qj.hk/jingdian/book/443/13118.html',
  },
  harm: {
    title: 'San Ming Tong Hui, volume 2, Six harms',
    url: 'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/030/',
  },
} satisfies LearnContent['sources'];

export function text(zh: string, en: string, ms: string): Text {
  return { 'zh-Hans': zh, en, ms };
}

export function card(
  id: string,
  zh: string,
  en: string,
  ms: string,
  certainty: Card['certainty'] = 'project',
  source: keyof typeof sources = 'project',
): Card {
  return { id, text: text(zh, en, ms), source, certainty, review: 'pending' };
}

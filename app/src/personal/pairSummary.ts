import type { compareCharts } from './pairRules';
import { chineseDayLink } from './pairTimingLabels';

type Comparison = ReturnType<typeof compareCharts>;

// This part describes the day cell only. pairInsight handles the other positions.
export function pairSummary({ summary, grid }: Comparison, man: string, woman: string) {
  const day = grid[2]?.[2];
  if (summary === 'missing' || !day)
    return {
      title: '日柱资料不足，暂不判断两人的相处方式',
      text: '至少一人的日柱还没确定，无法互看日主和夫妻宫。',
    };
  const explain = () => day.map((link) => chineseDayLink(man, woman, link)).join('，') + '。';
  switch (summary) {
    case 'union': {
      const both = day.includes('stem') && day.includes('combine');
      return {
        title: both
          ? '两处相合，分别在日干和日支'
          : day.includes('stem')
            ? '相合的是日干，夫妻宫另看'
            : '相合的是日支，也就是夫妻宫',
        text: both
          ? explain()
          : '日柱的' + (day.includes('stem') ? '第一个字' : '第二个字') + '相合。' + explain(),
      };
    }
    case 'mixed':
      return {
        title: '两人日柱既有合，也有不同的着力点',
        text: explain(),
      };
    case 'tension':
      return {
        title: '日支提示分歧，不能据此推断感情好坏',
        text: explain() + '这不能断定两人会闹别扭。',
      };
    case 'neutral':
      return {
        title: '日柱未见合冲刑害，再看两人的日干',
        text: man + '与' + woman + '没有构成这里所列的配对，单凭这一点判断不了感情好坏。',
      };
  }
}

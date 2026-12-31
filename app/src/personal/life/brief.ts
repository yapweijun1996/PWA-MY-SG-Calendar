// The text behind "copy to ask your own AI": the calculated chart and reading, without name or birth date.
import { composeSelf, monthYear, sayPart, word, type Words } from './compose';
import type { Chart } from './facts';

export function aiBrief(chart: Chart, w: Words, now: Date, status: number | null = null) {
  const lines = [
    w.ui.brief,
    '',
    chart.pillars.map((p, i) => `${w.seats[i]}: ${word(w, p)}`).join(', '),
    w.themes.map((t, i) => `${t} ${chart.shares[i]}%`).join(', '),
    ...chart.decades.map((d) => `${monthYear(w, d.start)}: ${word(w, d)}, ${w.themes[d.theme]}`),
    '',
    ...composeSelf(chart, w, now, status).all.map((p) => `- ${sayPart(p, w)}`),
    '',
    w.ui.foot,
  ];
  return lines.join('\n');
}

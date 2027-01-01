// @vitest-environment node
import { expect, test } from 'vitest';
import { buildChart } from './facts';
import { nodeEngine, built } from './nodeEngine.fixture';
import { answer, suggestions } from './cards';
import { adviceNow, cardOf, decadeCard, composeSelf, wordsFor } from './compose';
import { composeFront, sayDecade, sayYear } from './direct';
import { direct } from './direct.zh';
import { judgeDecade, judgeYear, themeValues, type Side } from './luck';
import { focus, now, nobody, w } from './people.fixture';
import { tellFacts } from './tell';
import { readSelf } from './reading';

// Fixed civil dates and minutes found by stepping 71 days and cycling hours in Singapore.
const births: [string, number][] = [
  ['1964-01-01', 0],
  ['1964-10-11', 300],
  ['1965-10-01', 1020],
  ['1970-10-21', 900],
  ['1973-11-30', 720],
  ['1974-07-01', 600],
  ['1975-08-31', 360],
  ['1976-06-10', 660],
  ['1978-05-21', 720],
  ['1978-07-31', 1140],
  ['1988-11-18', 1320],
  ['1990-06-09', 540],
  ['1995-06-29', 420],
  ['1998-12-28', 1080],
  ['2004-10-27', 1260],
  ['2005-10-17', 600],
  ['1966-10-11', 300],
  ['1969-09-10', 1080],
  ['1973-12-20', 660],
  ['1975-11-30', 720],
  ['1978-06-10', 660],
  ['1978-10-30', 120],
  ['1982-04-30', 780],
  ['1983-11-19', 0],
  ['1988-12-08', 1260],
  ['1992-10-28', 0],
  ['1994-05-19', 600],
  ['2005-11-06', 540],
  ['1967-01-10', 660],
  ['1975-12-20', 660],
  ['1976-07-20', 540],
  ['1978-09-09', 1020],
  ['1982-05-20', 720],
  ['1983-12-09', 1320],
  ['1984-04-29', 780],
  ['1986-04-09', 840],
  ['1992-11-17', 1320],
  ['1994-06-08', 540],
  ['1995-10-18', 720],
  ['1966-11-20', 180],
  ['1967-01-30', 600],
  ['1978-07-20', 540],
  ['1978-09-29', 960],
  ['1982-10-29', 120],
  ['1983-12-29', 1260],
  ['1986-04-29', 780],
  ['1988-04-08', 840],
  ['1995-11-07', 660],
];
const chartOf = (
  engine: Awaited<ReturnType<typeof nodeEngine>>,
  [date, minute]: [string, number],
  i: number,
) =>
  buildChart(
    { date, minute, sex: i % 2 ? 'female' : 'male', name: '', city: 'SG', policy: 1, solar: false },
    engine,
    new AbortController().signal,
  );
test.skipIf(!built)(
  'following stays consistent across the self page, answers, periods and years',
  async () => {
    const engine = await nodeEngine();
    const conflicts = new Set<string>();
    const check = (page: unknown) => {
      const text = JSON.stringify(page);
      for (const sentence of text.split(/["。⟦⟧]/))
        if (
          /(?:适合学习休整|suit study and rest|sesuai untuk belajar dan berehat|有人扶持|一起往前|靠自己打江山|先找一个做过的人|偏弱|偏强|算弱|力气不够|底子薄|撑不久|一个人顾不过来|先找.{0,4}帮|先.{0,4}帮手|扛不|钱来得多，也留不住|赚得到大钱，守不住|靠.{0,3}(?:朋友|兄弟|姐妹|长辈)|(?:朋友|兄弟|姐妹|长辈).{0,6}(?:帮你|撑你|拉你|贵人|替你分担)|(?:请|托|要找).{0,3}朋友介绍|strength weak|not have much strength|Tenaga anda tidak banyak|钱多扛不住|先找人帮|你自己的底子薄|Your real helpers are often (companions|elders)|you need (friends|siblings|elders)|anda perlukan (kawan|adik-beradik|orang tua))/i.test(
            sentence,
          )
        )
          conflicts.add(sentence);
    };
    const signs = new Set<string>();
    const side = ({ theme, sign }: Side) => signs.add(theme + '-' + sign);
    expect(births.length).toBeGreaterThanOrEqual(40);
    for (const [i, b] of births.entries()) {
      const c = await chartOf(engine, b, i);
      expect(c).toMatchObject({
        level: 'follow',
        sure: false,
        firm: false,
        contested: false,
        helpAgreed: false,
      });
      const facts = tellFacts(c, { job: 0, love: 0 }, now)!;
      expect(facts.level).toBe('follow');
      for (const row of [...facts.years, ...facts.decades])
        for (const [theme, sign] of row.sides) signs.add(theme + '-' + sign);
      const first = readSelf(c).first;
      expect(c.help).toEqual([first, first === 2 ? 1 : 2]);
      expect(readSelf(c).keep).toBe('friends');
      expect(themeValues(c)).toEqual([-0.5, 0.5, 0.5, 0.5, -0.5]);
      for (const lang of ['zh-Hans', 'en', 'ms']) {
        const words = wordsFor(lang);
        const self = composeSelf(c, words, now, nobody);
        check(self.all);
        check(adviceNow(c, words, now, null, null));
        for (const question of suggestions(focus, false)) check(answer(question, c, words, now, nobody));

        for (const d of c.decades) check(decadeCard(c, d, words, now));
        for (let year = focus; year < focus + 12; year++) check(cardOf(c, year, words, now, nobody));
        check(composeSelf(c, words, new Date(c.born.year + 12, 11, 31), nobody).all);
        // Said once on the page, whichever card owns it.
        const verdict = lang === 'zh-Hans' ? '你不是硬撑的人' : words.ground.follow;
        expect(JSON.stringify(self.all).split(verdict)).toHaveLength(2);
      }
      check(composeFront(c, w, direct, now, focus, nobody).asks);
      check(composeFront(c, w, direct, now, focus, { job: 0, love: 0 }).asks);
      expect(c.decades).toHaveLength(10);
      for (const d of c.decades) {
        const period = judgeDecade(c, d);
        side(period.stem);
        side(period.branch);
        check(sayDecade(c, d, w, direct));
      }
      for (let year = focus; year < focus + 60; year++) {
        const y = judgeYear(c, year);
        side(y.stem);
        side(y.branch);
        for (const a of [y.money, y.work]) side({ ...a.side, sign: a.sign });
        check(sayYear(c, y, w, direct, nobody));
        check(sayYear(c, y, w, direct, { job: 0, love: 0 }));
      }
    }
    for (const t of [0, 1, 2, 3, 4])
      expect(signs.has(t + '-' + (t === 0 || t === 4 ? 'good' : 'bad'))).toBe(false);
    expect([...conflicts]).toEqual([]);
  },
);

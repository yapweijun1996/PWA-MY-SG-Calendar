import type { Locale } from './data/repository';
import { dayCycle } from './domain/day-cycle';

export const tongSheng = {
  en: {
    toggle: 'Show Tong Sheng on the red tear-off',
    title: 'Tong Sheng',
    day: 'Day stem & branch',
    advice: 'Favour / avoid · clash & direction · auspicious hours',
    missing: 'Unavailable',
    source: 'Method and limits',
    method:
      'One step per civil day at midnight, not 23:00. Cycle starts at 甲子 on 2000-01-07. Advice varies by tradition; no verified rule set and cleared tables selected.',
  },
  'zh-Hans': {
    toggle: '在红色撕页日历显示通胜',
    title: '通胜',
    day: '日干支',
    advice: '宜忌 · 冲煞 · 吉时',
    missing: '暂无可靠资料',
    source: '算法与限制',
    method:
      '按公历日期，每天零时换日，不在子初（23时）换日。以2000年1月7日甲子日为起点。各家说法不一，尚未选定经核实且获准使用的择日规则和资料。',
  },
  ms: {
    toggle: 'Papar Tong Sheng pada kalendar koyak merah',
    title: 'Tong Sheng',
    day: 'Batang langit dan cabang bumi harian',
    advice: 'Digalakkan / dielakkan · pertembungan dan arah · waktu bertuah',
    missing: 'Tidak tersedia',
    source: 'Kaedah dan batasan',
    method:
      'Hari bertukar pada tengah malam, bukan 23:00. Kitaran bermula dengan 甲子 pada 2000-01-07. Tradisi berbeza; belum ada kaedah yang disahkan dan jadual yang dibenarkan untuk digunakan.',
  },
  ta: {
    toggle: 'சிவப்பு கிழிக்கும் நாள்காட்டியில் தொங் ஷெங் காட்டு',
    title: 'தொங் ஷெங்',
    day: 'நாளின் வானத் தண்டும் நிலக் கிளையும்',
    advice: 'செய்யலாம் / தவிர்க்கலாம் · முரண்பாடும் திசையும் · நல்ல நேரம்',
    missing: 'கிடைக்கவில்லை',
    source: 'முறையும் வரம்புகளும்',
    method:
      'நாள் நள்ளிரவில் மாறும், 23:00 மணிக்கு அல்ல. சுழற்சியின் தொடக்கம் 2000-01-07 அன்று 甲子. மரபுகள் வேறுபடுகின்றன. சரிபார்த்த விதிகளும் பயன்பாட்டு அனுமதி பெற்ற அட்டவணைகளும் இன்னும் தேர்வு செய்யப்படவில்லை.',
  },
};

export function TongSheng({ date, locale }: { date: string; locale: Locale }) {
  const t = tongSheng[locale];
  const cycle = dayCycle(date);
  return (
    <section className="tong-sheng" aria-labelledby="tong-title">
      <div className="tong-cycle">
        <h2 id="tong-title">{t.title}</h2>
        <div>
          {t.day}
          {cycle && <div>{cycle.position} / 60</div>}
        </div>
        {cycle ? (
          <div>
            <strong lang="zh-Hans">{cycle.name}</strong>
            {locale !== 'zh-Hans' && <div lang="zh-Latn">{cycle.pinyin}</div>}
          </div>
        ) : (
          <span>{t.missing}</span>
        )}
      </div>
      <div className="tong-advice">
        {locale !== 'zh-Hans' && <b lang="zh-Hans">宜忌 · 冲煞 · 吉时</b>}
        <span>
          {t.advice}: {t.missing}
        </span>
      </div>
      <details>
        <summary>{t.source}</summary>
        <p>D60 v1 · 1900–2100 · {t.method}</p>
        <cite lang="en">Reingold &amp; Dershowitz, Calendrical Calculations · chinese-day-name</cite>
      </details>
    </section>
  );
}

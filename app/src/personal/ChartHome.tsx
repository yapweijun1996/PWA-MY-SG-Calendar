import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { dayCycle } from '../domain/day-cycle';
import { formatter } from '../messages/presentation';
import { tr } from './common';
import { labels } from './labels';
import type { Method } from './protocol';
import './chartHome.css';

type Route = Method | 'pair';
export function homeLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    home: t('首页', 'Home', 'Utama', 'முகப்பு'),
    title: t('星辰命盘', 'Star charts', 'Carta bintang', 'விண்மீன் ஜாதகம்'),
    bazi: t(
      '看事业、财富和人生阶段',
      'Work, money and life stages',
      'Kerjaya, wang dan fasa hidup',
      'தொழில், பணம், வாழ்க்கைக் கட்டங்கள்',
    ),
    ziwei: t(
      '读懂十二宫和每年的变化',
      'Explore the twelve palaces by year',
      'Terokai dua belas istana mengikut tahun',
      'ஆண்டு வாரியாகப் பன்னிரு பாவங்கள்',
    ),
    pair: t(
      '对照两张命盘，了解相处方式',
      'Compare two charts and explore how to get along',
      'Bandingkan dua carta dan bincang cara bergaul',
      'இரு ஜாதகங்களையும் ஒப்பிட்டுப் பழகும் விதம் பற்றி உரையாடுங்கள்',
    ),
    resume: t('继续', 'Resume', 'Sambung', 'தொடர்க'),
    local: t(
      '出生资料只在本机处理，结束后清除本次输入。',
      'Birth details stay on this device. Ending clears this session.',
      'Butiran kelahiran kekal dalam peranti ini. Input sesi dipadam apabila tamat.',
      'பிறப்புத் தகவல் இந்தச் சாதனத்தில் மட்டுமே இருக்கும். அமர்வு முடியும்போது உள்ளீடுகள் அழியும்.',
    ),
  };
}

function Emblem({ route }: { route: Route }) {
  return (
    <svg
      className="pc-emblem"
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="32" cy="32" r="30" stroke="var(--pc-gold)" strokeWidth=".8" />
      <circle cx="32" cy="32" r="26.5" strokeDasharray="1 4.55" strokeWidth="1" />
      {route === 'bazi' ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={'translate(' + (17 + i * 8) + ' 20)'}>
              <rect width="6" height="24" rx="1.3" />
              <path d="M0 12h6 M2 6h2 M2 18h2" />
            </g>
          ))}
        </g>
      ) : route === 'ziwei' ? (
        <g>
          <path d="m14 30 9 10 11 -4 1 -9 6 -7 10 4" />
          {[
            [14, 30],
            [23, 40],
            [34, 36],
            [35, 27],
            [41, 20],
            [51, 24],
          ].map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="2.6" fill="var(--pc-paper)" />
          ))}
          <path
            d="M22 15q0 7 6 7-6 0-6 7 0-7-6-7 6 0 6-7Zm22 19q0 6 5 6-5 0-5 6 0-6-5-6 5 0 5-6Z"
            fill="currentColor"
            stroke="none"
          />
        </g>
      ) : (
        <g>
          <circle cx="25" cy="32" r="12" />
          <circle cx="39" cy="32" r="12" />
          <path d="M32 18v-4m0 36v-4m-4-14 4 5 4-5-4-5Z" fill="currentColor" />
        </g>
      )}
    </svg>
  );
}

type Props = { locale: Locale; today: string; resume: Route | null; onOpen: (route: Route) => void };
export function ChartHome({ locale, today, resume, onOpen }: Props) {
  const h = homeLabels(locale),
    l = labels(locale),
    cycle = dayCycle(today);
  return (
    <div className="pc-home">
      <div className="pc-moon">
        <time dateTime={today}>
          {formatter(locale)(today, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
        </time>
        <h2>{h.title}</h2>
        {cycle && (
          <div>
            <span aria-hidden="true">✦</span> {locale === 'zh-Hans' ? cycle.name + '日' : cycle.pinyin}
          </div>
        )}
      </div>
      <div className="pc-routes" role="navigation" aria-label={l.title}>
        {(['bazi', 'ziwei', 'pair'] as const).map((route) => (
          <button type="button" key={route} data-route={route} onClick={() => onOpen(route)}>
            <Emblem route={route} />
            <span>
              <strong>{route === 'bazi' ? l.pillars : l[route]}</strong>
              <span>{h[route]}</span>
            </span>
            <Icon name="right" />
          </button>
        ))}
      </div>
      {resume && (
        <button type="button" className="pc-text pc-resume" onClick={() => onOpen(resume)}>
          {h.resume} · {l[resume]} <Icon name="right" />
        </button>
      )}
      <p>{h.local}</p>
    </div>
  );
}

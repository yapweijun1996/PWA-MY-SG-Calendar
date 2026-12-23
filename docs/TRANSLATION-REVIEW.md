# Translation review list: layout, Heritage and density strings

[Tong Sheng](../app/src/TongSheng.tsx): independent review pending in en, zh-Hans, ms and ta, particularly terminology for 冲煞, tone marks and the midnight convention. Chinese cycle names and traditional field headings are intentional, not localized translations; other locales include pinyin for names and localized field explanations. The bibliographic title remains in English.

These strings were added with the layout work. English and Simplified Chinese were written by the agent; Malay and Tamil are best-effort and have had no independent review (the app states this in its About text). Reviewers: please confirm or correct the Malay and Tamil columns and record the reviewer and date below.

| Key | English | 简体中文 | Bahasa Melayu (review) | தமிழ் (review) |
| --- | --- | --- | --- | --- |
| `layout` | Layout | 布局 | Susun atur | தளவமைப்பு |
| `layoutClassic` | Classic | 经典 | Klasik | கிளாசிக் |
| `layoutClassicDesc` | Navigation, calendar and day details | 导航、日历和日期详情 | Navigasi, kalendar dan butiran tarikh | வழிசெலுத்தல், நாட்காட்டி, நாள் விவரங்கள் |
| `layoutFocus` | Focus | 专注 | Fokus | கவனம் |
| `layoutFocusDesc` | Full-width calendar, details on demand | 日历占满宽度，详情按需展开 | Kalendar lebar penuh, butiran apabila perlu | முழு அகல நாட்காட்டி, தேவையானபோது விவரம் |
| `layoutCompact` | Compact | 紧凑 | Padat | சுருக்கம் |
| `layoutCompactDesc` | High-density month grid | 高密度月历 | Grid bulan padat | அடர்த்தியான மாத அட்டவணை |
| `layoutComparison` | Comparison | 对比 | Perbandingan | ஒப்பீடு |
| `layoutComparisonDesc` | Singapore and Malaysia side by side | 新加坡与马来西亚并排 | Singapura dan Malaysia sebelah-menyebelah | சிங்கப்பூர், மலேசியா அருகருகே |
| `layoutPlanner` | Planner | 规划 | Perancang | திட்டமிடல் |
| `layoutPlannerDesc` | Calendar with upcoming agenda | 日历与近期日程 | Kalendar dengan agenda akan datang | நாட்காட்டியுடன் வரவிருக்கும் நிகழ்வுகள் |
| `layoutCultural` | Cultural | 文化 | Budaya | கலாச்சாரம் |
| `layoutCulturalDesc` | Lunar, Hijri and Saka together | 农历、回历与印度国家历并列 | Lunar, Hijri dan Saka bersama | சந்திர, ஹிஜ்ரி, சக ஒன்றாக |
| `layoutHeritage` | Malaysia Heritage | 马来西亚传统挂历 | Warisan Malaysia | மலேசிய பாரம்பரியம் |
| `layoutHeritageDesc` | Daily tear-off and printed wall calendars | 传统手撕日历与纸质挂历 | Kalendar harian koyak dan kalendar dinding bercetak | கிழித்தெடுக்கும் தினசரி நாள்காட்டி, அச்சிட்ட சுவர் மாதக்காட்டி |
| `layoutSoon` | Coming soon | 即将推出 | Akan datang | விரைவில் |
| `heritageStyle` | Heritage style | 挂历风格 | Gaya warisan | பாரம்பரிய பாணி |
| `styleClassicRed` | Classic Red | 经典红 | Merah Klasik | கிளாசிக் சிவப்பு |
| `styleClassicBlue` | Classic Blue | 经典蓝 | Biru Klasik | கிளாசிக் நீலம் |
| `styleClassicYellow` | Classic Yellow | 经典黄 | Kuning Klasik | கிளாசிக் மஞ்சள் |
| `styleKalendarKuda` | Kalendar Kuda | 大马跑马历 | Kalendar Kuda | கலெண்டர் குடா |
| `styleRedTearOff` | Red tear-off calendar | 红色手撕日历 | Kalendar koyak merah | சிவப்பு தினசரித் தாள் நாள்காட்டி |
| `previousDay` | Previous day | 上一天 | Hari sebelumnya | முந்தைய நாள் |
| `nextDay` | Next day | 下一天 | Hari seterusnya | அடுத்த நாள் |
| `density` | Density | 密度 | Kepadatan | அடர்த்தி |
| `densityComfortable` | Comfortable | 舒适 | Selesa | வசதியான |
| `densityDense` | Dense | 紧凑 | Padat | அடர் |
| `hijriPrefix` | H | 回 | H | ஹி |
| `sakaPrefix` | S | 萨 | S | ச |

Notes for reviewers:
- `hijriPrefix` and `sakaPrefix` are the short label before the month and day in a calendar cell (for example H7·8); they follow the existing convention for the Chinese lunar prefix (M, B, மா).
- `styleKalendarKuda` names a printed-calendar tradition, not a brand. Check that the localized form is recognizable and does not suggest the app provides race schedules.
- Zodiac animals in `app/src/messages/presentation.ts` cover all twelve years. Malay and Tamil need review, particularly `Khinzir` (or `Babi`), `Lembu` (or `Kerbau`) and `டிராகன்`.

Review status: Malay NOT REVIEWED. Tamil NOT REVIEWED. Procedure and result table: `docs/MANUAL-VERIFICATION.md`, section 3.

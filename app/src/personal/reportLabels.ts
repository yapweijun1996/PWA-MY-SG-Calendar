import type { Locale } from '../data/repository';
import { labels } from './labels';
import { tr } from './common';

export function reportClockRule(locale: Locale, policy: number) {
  const base = labels(locale);
  if (locale !== 'zh-Hans') return base.rule + ' · ' + base.policies.bazi[policy];
  return (
    '如果在晚上 11 点到午夜之间出生，' +
    ['日期和时辰都按当天算。', '日期按当天算，时辰里的第一个字按第二天算。', '日期和时辰都按第二天算。'][
      policy
    ]
  );
}

export function reportLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('命盘报告', 'Chart report', 'Laporan carta', 'ஜாதக அறிக்கை'),
    print: t('打印或保存 PDF', 'Print or save PDF', 'Cetak atau simpan PDF', 'அச்சிடு அல்லது PDF ஆகச் சேமி'),
    alert: t(
      '报告包含出生资料。打印件或 PDF 会保留这些资料，结束排盘后也不会删除。请在浏览器中选择可信的打印机或本地 PDF。',
      'This report includes birth details. A printout or saved PDF remains after this session ends. Choose a trusted printer or local PDF in the browser.',
      'Laporan ini mengandungi butiran kelahiran. Cetakan atau PDF kekal selepas sesi ini. Pilih pencetak dipercayai atau PDF setempat dalam pelayar.',
      'அறிக்கையில் பிறப்பு விவரங்கள் உள்ளன. அமர்வு முடிந்தாலும் அச்சுப்பிரதி அல்லது PDF நீங்காது. நம்பகமான அச்சுப்பொறி அல்லது உள்ளூர் PDF ஐத் தேர்ந்தெடுக்கவும்.',
    ),
    confirm: t(
      '确认并打开打印窗口',
      'Continue to print dialog',
      'Teruskan ke dialog cetak',
      'அச்சுச் சாளரத்தைத் திற',
    ),
    warning: t(
      '这些传统说法只供参考，排盘规则还没有经过独立核对。做重要决定时，请以实际情况为准。',
      'Traditional chart methods await independent review. Do not use this report to predict outcomes or make major decisions.',
      'Kaedah tradisi ini belum disemak secara bebas. Jangan gunakan laporan ini untuk meramal atau membuat keputusan penting.',
      'இந்த மரபுக் கணிப்பு முறைகள் தனியாக ஆய்வு செய்யப்படவில்லை. இதை வைத்து எதிர்காலத்தைக் கணிக்கவோ முக்கிய முடிவுகள் எடுக்கவோ வேண்டாம்.',
    ),
    synthesis: t(
      '八字与紫微合读 · 从命盘到日常生活',
      'BaZi and Zi Wei together in everyday life',
      'BaZi dan Zi Wei dalam kehidupan harian',
      'அன்றாட வாழ்வில் பா ஸியும் ஸி வேயும்',
    ),
    notes: t(
      '附上文化解读与进阶说明',
      'Include cultural interpretations and advanced notes',
      'Sertakan tafsiran budaya dan nota lanjutan',
      'மரபு விளக்கங்களையும் கூடுதல் குறிப்புகளையும் சேர்',
    ),
    options: t('报告选项', 'Report options', 'Pilihan laporan', 'அறிக்கை விருப்பங்கள்'),
    off: t('不附加', 'Omit', 'Tidak disertakan', 'சேர்க்க வேண்டாம்'),
    civil: t('当地钟表时间', 'Local civil time', 'Waktu tempatan', 'உள்ளூர் நேரம்'),
    solar: t(
      '估算真太阳时',
      'Estimated apparent solar time',
      'Anggaran waktu suria ketara',
      'தோராயமான சூரிய நேரம்',
    ),
    missing: t('尚未排盘', 'Not calculated', 'Belum dikira', 'கணக்கிடப்படவில்லை'),
    unavailable: t(
      '资料或规则不足，暂无法排盘。',
      'Insufficient data or rules to resolve this chart.',
      'Data atau kaedah tidak mencukupi untuk carta ini.',
      'இந்தக் கணிப்புக்கான தகவல் அல்லது விதிகள் போதவில்லை.',
    ),
    lunar: t(
      '农历日期不确定，紫微命盘暂缺。',
      'Lunar date uncertain. Zi Wei is unavailable.',
      'Tarikh lunar tidak pasti. Carta Zi Wei tidak tersedia.',
      'சந்திரத் தேதி உறுதியில்லை. ஸி வேய் கிடைக்கவில்லை.',
    ),
    needed: t(
      '紫微排盘需要出生时辰。',
      'Zi Wei needs a birth hour.',
      'Zi Wei memerlukan waktu lahir.',
      'ஸி வேய்க்குப் பிறந்த நேரம் தேவை.',
    ),
    scope: t(
      '只汇总已计算的命盘。附加选项只影响本报告。',
      'Only calculated charts are included. These options apply to this report alone.',
      'Hanya carta yang telah dikira disertakan. Pilihan ini untuk laporan ini sahaja.',
      'கணக்கிட்ட ஜாதகங்கள் மட்டும் சேர்க்கப்படும். இந்த விருப்பங்கள் இந்த அறிக்கைக்கு மட்டும்.',
    ),
  };
}

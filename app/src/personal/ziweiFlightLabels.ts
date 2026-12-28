import type { Locale } from '../data/repository';
import { tr } from './common';

export function flightLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    toggle: t('飞星路径', 'Flight paths', 'Laluan bintang', 'நட்சத்திரப் பாதைகள்'),
    out: t('飞出', 'Outgoing', 'Keluar', 'வெளியே'),
    in: t('飞入', 'Incoming', 'Masuk', 'உள்ளே'),
    from: t('起宫', 'Source', 'Asal', 'தொடக்கம்'),
    to: t('落宫', 'Target', 'Destinasi', 'இலக்கு'),
    opposite: t('落宫的对宫', 'Opposite the target', 'Bertentangan dengan destinasi', 'இலக்கின் எதிர் இடம்'),
    previous: t('上一条路径', 'Previous path', 'Laluan sebelumnya', 'முந்தைய பாதை'),
    next: t('下一条路径', 'Next path', 'Laluan seterusnya', 'அடுத்த பாதை'),
    trace: t('高亮路径', 'Highlight path', 'Serlahkan laluan', 'பாதையைக் காட்டு'),
    jump: t('查看宫位', 'View palace', 'Lihat istana', 'இடத்தைக் காண்க'),
    none: t(
      '此宫没有已确定的飞入路径。',
      'No confirmed paths enter this palace.',
      'Tiada laluan masuk yang disahkan.',
      'இந்த இடத்திற்கு உறுதியான வருகைப் பாதைகள் இல்லை.',
    ),
    noSelf: t(
      '此宫没有已确定的自化。',
      'No confirmed self-transformations here.',
      'Tiada perubahan sendiri yang disahkan di sini.',
      'இங்கு உறுதியான சுய மாற்றம் இல்லை.',
    ),
    gap: t(
      '闰月右弼位置未定，戊干化科无法确认落宫。',
      'You Bi is unresolved in a leap month. Wu-stem Hua Ke has no confirmed target.',
      'You Bi belum pasti pada bulan lompat. Destinasi Hua Ke bagi batang Wu belum disahkan.',
      'அதிக மாதத்தில் You Bi இடம் உறுதியில்லை. Wu தண்டின் Hua Ke இலக்கைத் தீர்மானிக்க முடியாது.',
    ),
    rule: t(
      '飞出看本宫发出的四化，飞入查十二宫落在此宫的四化。两者都含自化。落宫的对宫与它相隔六支。庚、壬干的四化有不同取法。',
      'Outgoing starts here. Incoming checks all twelve sources for paths ending here. Both include self-transformations. The opposite lies six branches from the target. Geng and Ren vary by tradition.',
      'Keluar bermula di sini. Masuk menyemak semua dua belas istana bagi laluan yang tiba di sini. Kedua-duanya termasuk perubahan sendiri. Istana bertentangan berjarak enam cabang dari destinasi. Geng dan Ren berbeza mengikut tradisi.',
      'வெளியே செல்லும் பாதை இங்கு தொடங்கும். உள்ளே வரும் பாதைக்கு பன்னிரண்டு இடங்களும் சரிபார்க்கப்படும். இரண்டிலும் சுய மாற்றங்கள் அடங்கும். எதிர் இடம் இலக்கிலிருந்து ஆறு கிளைகள் தள்ளி உள்ளது. Geng, Ren முறைகள் மரபுக்கு ஏற்ப மாறும்.',
    ),
  };
}

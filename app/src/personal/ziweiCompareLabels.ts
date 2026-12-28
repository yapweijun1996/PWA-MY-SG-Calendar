import type { Locale } from '../data/repository';
import { tr } from './common';

export function compareLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    compare: t('宫位对照', 'Palace comparison', 'Perbandingan istana', 'இட ஒப்பீடு'),
    branch: t('地支', 'Branch', 'Cabang', 'கிளை'),
    anchors: t('定位命宫', 'Find Life', 'Cari Diri', 'வாழ்வு இடத்தைக் காண்க'),
    all: t('全部十二宫', 'All twelve', 'Semua istana', 'பன்னிரண்டு இடங்கள்'),
    linked: t('只看关联', 'Related only', 'Berkaitan sahaja', 'தொடர்புள்ளவை மட்டும்'),
    rule: t(
      '同一行是同一地支。各层从命宫逆排十二宫。顺逆只决定大限命宫，飞星仍用本命宫干。',
      'Each row shares a branch. Roles run backward from Life in each layer. Direction moves decade Life only. Flights use natal palace stems.',
      'Setiap baris berkongsi satu cabang. Susunan istana mengundur dari Diri bagi setiap lapisan. Arah hanya menentukan Diri dekad. Laluan ikut batang istana kelahiran.',
      'ஒவ்வொரு வரியும் ஒரே கிளையைக் குறிக்கும். ஒவ்வொரு அடுக்கிலும் வாழ்விலிருந்து இடங்கள் எதிர்வரிசையில் அமையும். திசை பத்தாண்டு வாழ்வு இடத்தை மட்டும் மாற்றும். பாதைகள் பிறப்பு இடத் தண்டுகளைப் பின்பற்றும்.',
    ),
    tracking: t('追踪记录', 'Path history', 'Sejarah laluan', 'பாதை வரலாறு'),
    back: t('回退一步', 'Back one step', 'Undur selangkah', 'ஒரு படி பின்னே'),
    reset: t('清空记录', 'Clear history', 'Kosongkan sejarah', 'வரலாற்றை அழி'),
    continue: t('继续飞出', 'Continue from', 'Teruskan dari', 'இங்கிருந்து தொடர்க'),
    visit: t('选宫', 'Select', 'Pilih', 'தேர்வு'),
    returned: t(
      '已回到走过的宫位。',
      'You have revisited a palace.',
      'Anda kembali ke istana yang pernah dilihat.',
      'முன்பு பார்த்த இடத்திற்குத் திரும்பியுள்ளீர்கள்.',
    ),
    manual: t(
      '仅记录最近十二次手动跳转，可点宫名回退。',
      'Select a palace to return. Only the last twelve manual moves are kept.',
      'Pilih istana untuk kembali. Hanya dua belas langkah manual terakhir disimpan.',
      'திரும்ப ஓர் இடத்தைத் தேர்வு செய்க. கடைசியாகத் தேர்ந்தெடுத்த பன்னிரண்டு நகர்வுகள் மட்டும் இருக்கும்.',
    ),
    legend: t(
      '宫格中，虚线连接三合与对宫，箭头标示本命飞星。',
      'In grid view, dashed lines join the trines and opposite. The arrow marks the natal flight.',
      'Dalam grid, garis putus-putus menghubungkan trigon dan istana bertentangan. Anak panah menandakan laluan kelahiran.',
      'கட்டத்தில் கோடிட்ட வரிகள் முக்கோணத்தையும் எதிரிடத்தையும் இணைக்கின்றன. அம்பு பிறப்புப் பாதையைக் காட்டும்.',
    ),
  };
}

import type { Locale } from '../data/repository';
import { tr } from './common';
export function backupLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '加密备份与恢复',
      'Encrypted backup and restore',
      'Sandaran dan pemulihan sulit',
      'மறைகுறியாக்கிய காப்பும் மீட்டெடுப்பும்',
    ),
    hint: t(
      '备份包括已保存的档案、收藏、伴侣标记和历史报告。换网址或设备前，请把文件和口令分开保管。',
      'Includes saved profiles, favorites, partner flags and report history. Keep the file and passphrase separately when moving sites or devices.',
      'Termasuk profil, kegemaran, tanda pasangan dan laporan tersimpan. Simpan fail dan frasa laluan berasingan apabila bertukar laman atau peranti.',
      'சேமித்த சுயவிவரங்கள், பிடித்தவை, துணைக் குறிகள் மற்றும் அறிக்கைகள் அடங்கும். தளம் அல்லது சாதனம் மாறும்போது கோப்பையும் கடவுச்சொற்றொடரையும் தனித்தனியே வைக்கவும்.',
    ),
    export: t(
      '下载加密备份',
      'Download encrypted backup',
      'Muat turun sandaran sulit',
      'மறைகுறியாக்கிய காப்பைப் பதிவிறக்கு',
    ),
    file: t('选择备份文件', 'Choose a backup file', 'Pilih fail sandaran', 'காப்புக் கோப்பைத் தேர்ந்தெடு'),
    phrase: t(
      '备份时的口令',
      'Original backup passphrase',
      'Frasa laluan asal sandaran',
      'காப்பின் அசல் கடவுச்சொற்றொடர்',
    ),
    preview: t('检查备份', 'Check backup', 'Semak sandaran', 'காப்பைச் சரிபார்'),
    count: t('恢复后合计', 'Totals after restore', 'Jumlah selepas pemulihan', 'மீட்ட பின் மொத்தம்'),
    profiles: t('档案', 'Profiles', 'Profil', 'சுயவிவரங்கள்'),
    reports: t('历史报告', 'Saved reports', 'Laporan', 'அறிக்கைகள்'),
    keep: t(
      '只合并新增内容，保留本机资料和口令。重复档案可补上收藏或伴侣标记。',
      'Merge additions and keep local records and passphrase. Matching profiles can gain favorite or partner flags.',
      'Gabungkan tambahan sahaja. Rekod dan frasa laluan setempat kekal. Profil sepadan boleh menerima tanda kegemaran atau pasangan.',
      'புதியவை மட்டும் சேரும். உள்ளூர் பதிவுகளும் கடவுச்சொற்றொடரும் மாறாது. பொருந்தும் சுயவிவரங்களில் பிடித்தவை அல்லது துணைக் குறிகள் சேரலாம்.',
    ),
    fresh: t(
      '恢复后，继续用备份时的口令解锁。',
      'Use the original backup passphrase after restoring.',
      'Gunakan frasa laluan asal sandaran selepas pemulihan.',
      'மீட்ட பின் காப்பின் அசல் கடவுச்சொற்றொடரைப் பயன்படுத்தவும்.',
    ),
    confirm: t('确认恢复', 'Confirm restore', 'Sahkan pemulihan', 'மீட்பை உறுதிசெய்'),
    restored: t(
      '已在本机恢复。',
      'Restored on this device.',
      'Dipulihkan pada peranti ini.',
      'இந்தச் சாதனத்தில் மீட்டெடுக்கப்பட்டது.',
    ),
    duplicate: t(
      '内容已在本机，无需恢复。',
      'Already on this device. Nothing to restore.',
      'Semua kandungan sudah ada pada peranti ini.',
      'அனைத்தும் இந்தச் சாதனத்தில் உள்ளன.',
    ),
    failed: t(
      '无法打开备份。请检查文件和原口令。本机资料没有改变。',
      'Check the backup file and original passphrase. Local records are unchanged.',
      'Semak fail dan frasa laluan asal. Rekod setempat tidak berubah.',
      'கோப்பையும் அசல் கடவுச்சொற்றொடரையும் சரிபார்க்கவும். உள்ளூர் பதிவுகள் மாறவில்லை.',
    ),
    full: t(
      '合并后超出容量，未写入任何内容。',
      'The merged library exceeds capacity. Nothing was written.',
      'Gabungan melebihi had. Tiada perubahan disimpan.',
      'இணைத்தால் கொள்ளளவு மீறப்படும். எதுவும் சேமிக்கப்படவில்லை.',
    ),
  };
}

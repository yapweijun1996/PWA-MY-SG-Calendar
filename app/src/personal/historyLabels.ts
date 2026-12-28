import type { Locale } from '../data/repository';
import { tr } from './common';
export function historyLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '加密保存与历史报告',
      'Save or read encrypted reports',
      'Simpan atau baca laporan sulit',
      'மறைகுறியாக்கிய அறிக்கைகளைச் சேமி அல்லது படி',
    ),
    unlock: t('解锁报告', 'Unlock reports', 'Buka kunci laporan', 'அறிக்கைகளைத் திற'),
    lock: t('锁定报告', 'Lock reports', 'Kunci laporan', 'அறிக்கைகளைப் பூட்டு'),
    list: t('历史报告', 'Saved reports', 'Laporan tersimpan', 'சேமித்த அறிக்கைகள்'),
    consent: t(
      '我同意在本机加密保存当前所选章节的文字，可能包含出生资料。有其他当事人时，我已征得对方同意。',
      'I agree to encrypt the selected report text on this device, including any birth details. I have permission from everyone involved.',
      'Saya setuju menyimpan teks laporan pilihan, termasuk butiran lahir, secara sulit di sini dengan izin semua pihak.',
      'தேர்ந்த அறிக்கை உரையையும் அதில் உள்ள பிறப்பு விவரங்களையும் இச்சாதனத்தில் மறைகுறியாக்கிச் சேமிக்க ஒப்புக்கொள்கிறேன். அனைவரின் அனுமதியும் பெற்றுள்ளேன்.',
    ),
    save: t(
      '加密保存这份报告',
      'Save encrypted report',
      'Simpan laporan sulit',
      'அறிக்கையை மறைகுறியாக்கிச் சேமி',
    ),
    saved: t(
      '报告文字已在本机加密保存。',
      'Report text saved locally with encryption.',
      'Teks laporan disulitkan dan disimpan di sini.',
      'அறிக்கை உரை இங்கே மறைகுறியாக்கிச் சேமிக்கப்பட்டது.',
    ),
    deleted: t('已删除这份报告。', 'Report deleted.', 'Laporan dipadamkan.', 'அறிக்கை நீக்கப்பட்டது.'),
    full: t(
      '历史报告已满，请先删除一份。',
      'Report history is full. Delete one to continue.',
      'Sejarah penuh. Padam satu laporan dahulu.',
      'இடம் நிரம்பியது. முதலில் ஓர் அறிக்கையை நீக்கவும்.',
    ),
    invalid: t(
      '报告为空或太长，未保存。请减少所选章节后重试。',
      'Report empty or too long. Try fewer chapters.',
      'Laporan kosong atau terlalu panjang. Cuba kurangkan bab.',
      'அறிக்கை காலியாகவோ மிக நீளமாகவோ உள்ளது. குறைவான அத்தியாயங்களுடன் முயலவும்.',
    ),
    personal: t('个人命盘', 'Personal', 'Peribadi', 'தனிநபர்'),
    pair: t('双人合盘', 'Couple', 'Pasangan', 'இணை'),
    view: t('查看原文', 'Read saved text', 'Baca teks asal', 'சேமித்த உரையைப் படி'),
    hide: t('收起原文', 'Hide text', 'Tutup teks', 'உரையை மறை'),
    question: t(
      '永久删除这份报告？删除最后一份资料时口令也会移除。',
      'Permanently delete this report? Removing the last item removes the vault.',
      'Padam laporan ini? Item terakhir turut memadam peti simpanan.',
      'அறிக்கையை நிரந்தரமாக நீக்கவா? கடைசி பதிவு நீங்கினால் பெட்டகமும் நீங்கும்.',
    ),
    favorite: t('收藏', 'Favorite', 'Kegemaran', 'விருப்பம்'),
    partner: t('伴侣', 'Partner', 'Pasangan', 'துணை'),
    filter: t('筛选档案', 'Filter profiles', 'Tapis profil', 'சுயவிவரங்களைத் தேர்ந்தெடு'),
    all: t('全部', 'All', 'Semua', 'அனைத்தும்'),
    empty: t('没有符合的档案', 'No matching profiles', 'Tiada profil sepadan', 'பொருந்தும் பதிவு இல்லை'),
  };
}

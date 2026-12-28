import type { Locale } from '../data/repository';
import { tr } from './common';
import { minPhrase, profileLimit } from './vault';

export function vaultLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t('本机加密档案', 'Encrypted profiles', 'Profil disulitkan', 'மறைகுறியாக்கிய சுயவிவரங்கள்'),
    warning: t(
      '仅保存在此浏览器和网址。临时网址更换、清除网站数据或遗忘口令后，档案和报告可能无法找回。请使用独立的长口令。',
      'Stored only in this browser at this site. A changed temporary URL, cleared site data or a forgotten passphrase can make profiles and reports unrecoverable. Use a long, unique passphrase.',
      'Disimpan dalam pelayar dan laman ini sahaja. URL sementara yang berubah, data laman dipadam atau frasa laluan terlupa boleh menyebabkan profil dan laporan hilang. Gunakan frasa panjang yang unik.',
      'இந்த உலாவியிலும் இந்தத் தளத்திலும் மட்டும் சேமிக்கப்படும். தற்காலிக முகவரி மாறினால், தளத் தரவை நீக்கினால் அல்லது கடவுச்சொற்றொடரை மறந்தால் மீட்க முடியாமல் போகலாம். தனித்துவமான நீண்ட சொற்றொடரைப் பயன்படுத்தவும்.',
    ),
    empty: t(
      '尚无档案。先填写出生资料，核对后可选择加密保存。',
      'No profiles yet. Review birth details first to enable encrypted saving.',
      'Tiada profil. Semak butiran lahir dahulu untuk menyimpan secara sulit.',
      'சுயவிவரம் இல்லை. சேமிக்க முதலில் பிறப்பு விவரங்களைச் சரிபார்க்கவும்.',
    ),
    phrase: t('口令', 'Passphrase', 'Frasa laluan', 'கடவுச்சொற்றொடர்'),
    minimum: t(
      `新口令（至少 ${minPhrase} 个字符）`,
      `New passphrase (at least ${minPhrase} characters)`,
      `Frasa baharu (sekurang-kurangnya ${minPhrase} aksara)`,
      `புதிய கடவுச்சொற்றொடர் (குறைந்தது ${minPhrase} எழுத்துகள்)`,
    ),
    repeat: t('再次输入口令', 'Repeat passphrase', 'Ulang frasa laluan', 'மீண்டும் உள்ளிடவும்'),
    mismatch: t(
      '请确认口令长度及两次输入一致。',
      'Check the length and make sure both passphrases match.',
      'Semak panjang dan pastikan kedua-dua frasa sama.',
      'நீளத்தையும் இரு சொற்றொடர்களும் பொருந்துவதையும் சரிபார்க்கவும்.',
    ),
    create: t(
      '设置口令，继续保存',
      'Set passphrase and continue',
      'Tetapkan frasa dan teruskan',
      'சொற்றொடரை அமைத்துத் தொடர்க',
    ),
    unlock: t('解锁档案', 'Unlock profiles', 'Buka kunci profil', 'சுயவிவரங்களைத் திற'),
    lock: t('锁定档案', 'Lock profiles', 'Kunci profil', 'பூட்டு'),
    locked: t('已锁定', 'Locked', 'Dikunci', 'பூட்டப்பட்டது'),
    open: t('已解锁', 'Unlocked', 'Dibuka', 'திறந்துள்ளது'),
    limit: t(
      '隐藏页面或五分钟后自动锁定。锁定或删除档案不会清除当前排盘。',
      'Locks when hidden or after five minutes. Locking or deleting a profile leaves the current chart open.',
      'Dikunci apabila tersembunyi atau selepas lima minit. Mengunci atau memadam profil tidak menutup carta semasa.',
      'பக்கம் மறைந்தாலோ ஐந்து நிமிடங்கள் கடந்தாலோ பூட்டப்படும். பூட்டுவதும் நீக்குவதும் தற்போதைய ஜாதகத்தை மூடாது.',
    ),
    nickname: t('昵称（选填）', 'Nickname (optional)', 'Nama panggilan (pilihan)', 'புனைப்பெயர் (விருப்பம்)'),
    save: t(
      '加密保存为新档案',
      'Encrypt and save as new',
      'Sulitkan dan simpan sebagai baharu',
      'புதிதாக மறைகுறியாக்கிச் சேமி',
    ),
    saved: t(
      '档案已加密保存在本机。',
      'Encrypted profile saved locally.',
      'Profil disulitkan disimpan pada peranti.',
      'சாதனத்தில் மறைகுறியாக்கிச் சேமிக்கப்பட்டது.',
    ),
    full: t(
      `最多保存 ${profileLimit} 份，请先删除旧档案。`,
      `Limit of ${profileLimit} profiles reached. Delete one to continue.`,
      `Had ${profileLimit} profil dicapai. Padam satu untuk teruskan.`,
      `${profileLimit} சுயவிவர வரம்பை அடைந்துவிட்டீர்கள். ஒன்றை நீக்கவும்.`,
    ),
    load: t('载入核对', 'Load for review', 'Muat untuk semakan', 'சரிபார்க்க ஏற்று'),
    edit: t(
      '如需切换档案，请先选择修改资料。',
      'Choose Edit details to switch profiles.',
      'Pilih Ubah butiran untuk beralih profil.',
      'மாற்ற முதலில் விவரங்களைத் திருத்தவும்.',
    ),
    remove: t('删除', 'Delete', 'Padam', 'நீக்கு'),
    question: t(
      '永久删除这份档案？档案和历史报告都删完后，口令也会移除。',
      'Delete this profile permanently? The vault is removed when no profiles or reports remain.',
      'Padam profil ini secara kekal? Peti dipadam apabila tiada profil atau laporan tinggal.',
      'நிரந்தரமாக நீக்கவா? சுயவிவரங்களும் அறிக்கைகளும் இல்லாவிட்டால் பெட்டகம் நீங்கும்.',
    ),
    confirm: t('确认删除', 'Confirm deletion', 'Sahkan pemadaman', 'நீக்க உறுதிசெய்'),
    cancel: t('取消', 'Cancel', 'Batal', 'ரத்துசெய்'),
    deleted: t('已删除档案。', 'Profile deleted.', 'Profil dipadamkan.', 'சுயவிவரம் நீக்கப்பட்டது.'),
    failed: t(
      '无法解锁。请检查口令，或确认档案是否受损。',
      'Unable to unlock. Check the passphrase. The vault may be damaged.',
      'Gagal membuka. Semak frasa laluan. Data mungkin rosak.',
      'திறக்க முடியவில்லை. சொற்றொடரைச் சரிபார்க்கவும். தரவு சேதமடைந்திருக்கலாம்.',
    ),
    unavailable: t(
      '无法使用加密或本机存储，未保存更改。请检查浏览器设置。',
      'Encryption or local storage unavailable. Changes were not saved. Check browser settings.',
      'Penyulitan atau storan tidak tersedia. Perubahan tidak disimpan. Semak tetapan pelayar.',
      'மறைகுறியாக்கம் அல்லது சேமிப்பிடம் கிடைக்கவில்லை. மாற்றங்கள் சேமிக்கப்படவில்லை. உலாவி அமைப்புகளைச் சரிபார்க்கவும்.',
    ),
    conflict: t(
      '其他窗口已更改档案或报告。请关闭后重新打开。',
      'Profiles or reports changed in another panel. Close and reopen this panel.',
      'Profil atau laporan berubah di panel lain. Tutup dan buka semula panel.',
      'வேறு தாவலில் தரவு மாறியது. மூடி மீண்டும் திறக்கவும்.',
    ),
  };
}

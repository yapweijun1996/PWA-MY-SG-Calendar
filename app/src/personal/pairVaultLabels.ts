import type { Locale } from '../data/repository';
import { tr } from './common';
import { profileLimit } from './vault';

export function pairVaultLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '载入两份加密档案',
      'Load two encrypted profiles',
      'Muat dua profil disulitkan',
      'இரு மறைகுறியாக்கிய சுயவிவரங்களை ஏற்று',
    ),
    both: t(
      '加密保存或载入双方资料',
      'Save or load both profiles',
      'Simpan atau muat kedua-dua profil',
      'இருவரின் விவரங்களைச் சேமி அல்லது ஏற்று',
    ),
    save: t(
      '加密保存双方资料',
      'Encrypt and save both',
      'Sulitkan dan simpan kedua-duanya',
      'இரண்டையும் மறைகுறியாக்கிச் சேமி',
    ),
    current: t('当前双方资料', 'Current birth records', 'Butiran kelahiran semasa', 'தற்போதைய பிறப்பு விவரங்கள்'),
    policy: t(
      '请先征得双方同意。只新增缺少的档案，不保存配对或覆盖旧资料。',
      'Get both people’s consent. Only missing profiles are added. The pairing is not saved and existing profiles stay unchanged.',
      'Dapatkan izin kedua-duanya. Hanya profil baharu ditambah. Padanan tidak disimpan dan profil asal kekal.',
      'இருவரின் ஒப்புதலுடன் புதிய சுயவிவரங்கள் மட்டும் சேர்க்கப்படும். இணை சேமிக்கப்படாது. பழைய விவரங்கள் மாறாது.',
    ),
    existing: t('已有档案', 'Already saved', 'Sudah disimpan', 'ஏற்கெனவே சேமித்தது'),
    duplicate: t(
      '双方出生资料完全相同，只保留一份。',
      'The birth records are identical. Only one copy will be kept.',
      'Butiran kelahiran sama. Hanya satu salinan disimpan.',
      'பிறப்பு விவரங்கள் ஒன்றே. ஒரு பிரதி மட்டும் சேர்க்கப்படும்.',
    ),
    capacity: t(
      `档案上限为 ${profileLimit} 份。剩余位置不够，请先到本机加密档案整理后再试。`,
      `Not enough room for the whole save (limit ${profileLimit}). Manage encrypted profiles first.`,
      `Ruang tidak mencukupi (had ${profileLimit}). Urus profil sulit dahulu.`,
      `இடம் போதவில்லை (வரம்பு ${profileLimit}). முதலில் சேமித்த சுயவிவரங்களை நிர்வகிக்கவும்.`,
    ),
    saved: t(
      '新档案已加密保存在本机。',
      'New profiles encrypted and saved on this device.',
      'Profil baharu disulitkan dan disimpan di sini.',
      'புதிய விவரங்கள் இச்சாதனத்தில் மறைகுறியாக்கிச் சேமிக்கப்பட்டன.',
    ),
    failed: t(
      '未能保存。请检查昵称、浏览器权限和剩余空间。',
      'Could not save. Check nicknames, browser permissions and available storage.',
      'Gagal menyimpan. Semak nama panggilan, kebenaran pelayar dan ruang storan.',
      'சேமிக்க முடியவில்லை. புனைப்பெயர், உலாவி அனுமதி, சேமிப்பிடம் ஆகியவற்றைச் சரிபார்க்கவும்.',
    ),
    single: t(
      '目前只有一份档案。打开对应一方的资料卡即可载入。',
      'One profile is saved. Open the matching person’s entry to load it.',
      'Satu profil disimpan. Buka ruang orang berkenaan untuk memuatkannya.',
      'ஒரு சுயவிவரம் உள்ளது. உரிய நபரின் பதிவைத் திறந்து அதனை ஏற்றுங்கள்.',
    ),
    order: t(
      '默认按档案顺序排列，请核对双方位置。确认后会替换当前两人的资料。',
      'The default is saved order. Check the positions before replacing both current entries.',
      'Turutan awal mengikut simpanan. Semak kedudukan sebelum menggantikan kedua-dua rekod semasa.',
      'தொடக்கத்தில் சேமித்த வரிசையில் உள்ளன. தற்போதைய இரு பதிவுகளையும் மாற்றும் முன் இடங்களைச் சரிபார்க்கவும்.',
    ),
    choose: t(
      '请选择两份不同的档案。确认后会替换当前两人的资料。',
      'Choose two different profiles to replace both current entries.',
      'Pilih dua profil berbeza untuk menggantikan kedua-dua rekod semasa.',
      'தற்போதைய இரு பதிவுகளையும் மாற்ற இரண்டு வெவ்வேறு சுயவிவரங்களைத் தேர்ந்தெடுக்கவும்.',
    ),
    placeholder: t('选择档案', 'Select a profile', 'Pilih profil', 'சுயவிவரத்தைத் தேர்ந்தெடு'),
    profile: t('档案', 'Profile', 'Profil', 'சுயவிவரம்'),
    swap: t('互换位置', 'Swap positions', 'Tukar kedudukan', 'இடங்களை மாற்று'),
    load: t(
      '确认载入双方',
      'Confirm and load both',
      'Sahkan dan muat kedua-duanya',
      'உறுதிப்படுத்தி இரண்டையும் ஏற்று',
    ),
  };
}

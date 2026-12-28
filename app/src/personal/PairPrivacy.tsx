import type { Locale } from '../data/repository';
import { Icon } from '../Icons';
import { tr } from './common';
import { historyLabels } from './historyLabels';
import { labels } from './labels';
import { pairLabels } from './pairLabels';
import { vaultLabels } from './vaultLabels';

function privacyLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const pair = pairLabels(locale);
  const base = labels(locale);
  const vault = vaultLabels(locale);
  const library = vault.title + ' · ' + historyLabels(locale).list;
  return {
    title: t(
      '资料用在哪里？怎样清除？',
      'How are details used and cleared?',
      'Bagaimana maklumat digunakan dan dipadam?',
      'விவரங்கள் எப்படிப் பயன்படும்? நீக்குவது எப்படி?',
    ),
    use: t('本机处理', 'On this device', 'Pada peranti ini', 'இந்தச் சாதனத்தில்'),
    local: t(
      '出生日期、时间和地点用来排盘。双方揭晓的问卷答案可用于相处练习和所选报告章节。免费合盘报告不收集邮箱。',
      'Birth date, time and place are used to calculate each chart. Answers you reveal together can inform exercises and selected chapters. The free couple report collects no email address.',
      'Tarikh, waktu dan tempat lahir digunakan untuk mengira carta. Jawapan yang dikongsi bersama boleh digunakan dalam latihan dan bab pilihan. Laporan pasangan percuma tidak mengumpul alamat e-mel.',
      'பிறந்த நாள், நேரம், இடம் கொண்டு ஜாதகம் கணக்கிடப்படும். இருவரும் பகிர்ந்த பதில்கள் பயிற்சிகளிலும் தேர்ந்த அறிக்கைப் பகுதிகளிலும் பயன்படலாம். இலவச இணை அறிக்கை மின்னஞ்சல் முகவரியைச் சேகரிப்பதில்லை.',
    ),
    stop: t('撤回同意', 'Withdrawing consent', 'Menarik balik izin', 'சம்மதத்தைத் திரும்பப் பெற'),
    clear: t(
      `填写、保存或分享前都要双方同意。任何一方改变主意，请停止使用，点“${pair.reset}”清空本次配对，或点“${base.end}”结束本次使用。只切换标签或回到命盘首页，仍能继续填写。`,
      `Both people must agree before entry, saving or sharing. If either changes their mind, stop and choose “${pair.reset}” for this pairing or “${base.end}” for the session. Switching chart tabs or returning to the chart home keeps this session available.`,
      `Dapatkan izin kedua-duanya sebelum mengisi, menyimpan atau berkongsi. Jika seorang menarik balik izin, berhenti dan pilih “${pair.reset}” untuk padanan ini atau “${base.end}” untuk sesi ini. Beralih tab carta atau kembali ke halaman utama carta mengekalkan sesi ini.`,
      `நிரப்ப, சேமிக்க அல்லது பகிர இருவரின் சம்மதமும் தேவை. ஒருவர் மனம் மாறினால் நிறுத்துங்கள். இணை விவரங்களுக்கு “${pair.reset}” அல்லது அமர்வுக்கு “${base.end}” என்பதைத் தேருங்கள். கட்டத் தாவலை மாற்றினாலும் கட்ட முகப்பிற்குத் திரும்பினாலும் அமர்வைத் தொடரலாம்.`,
    ),
    keep: t('另删已保存的副本', 'Removing saved copies', 'Memadam salinan tersimpan', 'சேமித்த நகல்களை நீக்க'),
    saved: t(
      `档案和报告文字只在主动保存时加密存入此浏览器。清空配对不会删除它们。到“${base.bazi}”打开“${library}”，解锁后逐项点“${vault.remove}”并确认。`,
      `Profiles and report text are encrypted in this browser only when you choose to save them. Clearing the pairing leaves them intact. In “${base.bazi}”, unlock “${library}”. Choose “${vault.remove}” for each item and confirm.`,
      `Profil dan teks laporan hanya disimpan secara sulit dalam pelayar ini jika dipilih. Mengosongkan padanan tidak memadamnya. Di “${base.bazi}”, buka kunci “${library}”. Pilih “${vault.remove}” bagi setiap rekod dan sahkan.`,
      `தேர்ந்தால் மட்டுமே சுயவிவரமும் அறிக்கை உரையும் இந்த உலாவியில் மறைகுறியாக்கிச் சேமிக்கப்படும். இணையை நீக்கினாலும் இவை இருக்கும். “${base.bazi}” பகுதியில் “${library}” பூட்டைத் திறந்து ஒவ்வொன்றுக்கும் “${vault.remove}” தேர்ந்து உறுதிசெய்யுங்கள்.`,
    ),
    copies: t(
      '导出的 PDF、电子书、备份和同步到云端的副本仍会保留，需另行删除。',
      'Exported PDFs, e-books, backups and any cloud-synced copies remain until removed separately.',
      'PDF, e-buku dan sandaran yang dieksport serta salinan yang disegerakkan ke awan perlu dipadam berasingan.',
      'ஏற்றுமதி செய்த PDF, மின்னூல், காப்புநகல் மற்றும் மேகச் சேமிப்புடன் ஒத்திசைத்த நகல்களைத் தனியே நீக்க வேண்டும்.',
    ),
  };
}

export function PairPrivacy({ locale }: { locale: Locale }) {
  const l = privacyLabels(locale);
  return (
    <>
      <p className="pair-note">
        <Icon name="lock" /> {pairLabels(locale).consent}
      </p>
      <details className="pair-privacy" lang={locale}>
        <summary className="pc-note">
          <strong>{l.title}</strong>
        </summary>
        <div className="pair-privacy-body">
          <p>
            <strong>{l.use}</strong> · {l.local}
          </p>
          <p>
            <strong>{l.stop}</strong> · {l.clear}
          </p>
          <p>
            <strong>{l.keep}</strong> · {l.saved}
          </p>
          <p>{l.copies}</p>
        </div>
      </details>
    </>
  );
}

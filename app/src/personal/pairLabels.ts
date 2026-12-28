import type { Locale } from '../data/repository';
import { tr } from './common';

export function pairLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    together: t(
      '从两个人的出生资料，看哪些地方相合，哪些地方有差异。',
      'Compare two birth charts to see where their patterns align or differ.',
      'Bandingkan dua carta kelahiran untuk melihat persamaan dan perbezaannya.',
      'இரு பிறப்புக் கட்டங்களின் ஒற்றுமைகளையும் வேறுபாடுகளையும் பாருங்கள்.',
    ),
    inputs: t(
      '填写双方的出生资料',
      'Enter both birth records',
      'Isi maklumat kelahiran berdua',
      'இருவரின் பிறப்பு விவரங்கள்',
    ),
    dial: t('双人命盘', 'Two charts', 'Dua carta', 'இரு ஜாதகங்கள்'),
    guideDial: t(
      '左右各选一项，看对照结果。',
      'Choose one topic on each side. Change either to update the reading.',
      'Pilih satu topik di setiap sisi. Tukar mana-mana satu untuk melihat bacaan baharu.',
      'இருபுறமும் ஒரு தலைப்பைத் தேர்ந்தெடுங்கள். ஒன்றை மாற்றினாலும் விளக்கம் மாறும்.',
    ),
    whyDial: t('为什么这样看', 'Why this reading', 'Sebab tafsiran ini', 'இந்த விளக்கத்தின் அடிப்படை'),
    table: t('到原盘核对', 'Check in table', 'Semak jadual', 'அட்டவணை காண்க'),
    title: t('双人八字合盘', 'BaZi for two', 'BaZi berdua', 'இருவரின் பா ஸி'),
    people: [t('男方', 'Man', 'Lelaki', 'ஆண்'), t('女方', 'Woman', 'Wanita', 'பெண்')],
    consent: t(
      '请经双方同意后填写。本次切换页面可继续使用，点「清除两人资料」或「结束」可清空。仅在主动保存后，本机才会保留加密档案。',
      'Get both people’s consent. Entries stay in this session across tabs. Clear both entries or end to remove them. Only profiles you choose to save remain encrypted on this device.',
      'Dapatkan persetujuan kedua-duanya. Isian kekal semasa bertukar tab. Kosongkan kedua-duanya atau tamatkan sesi untuk memadamnya. Hanya profil yang anda simpan kekal disulitkan di sini.',
      'இருவரின் அனுமதியும் பெறுங்கள். தாவலை மாற்றும்போது விவரங்கள் இந்த அமர்வில் இருக்கும். இரண்டையும் நீக்கவும் அல்லது அமர்வை முடிக்கவும். சேமிக்கத் தேர்ந்தெடுத்த விவரங்கள் மட்டும் சாதனத்தில் மறையாக்கப்படும்.',
    ),
    add: t('填写或载入', 'Enter or load', 'Isi atau muat', 'நிரப்பு அல்லது ஏற்று'),
    edit: t('修改', 'Edit', 'Sunting', 'திருத்து'),
    example: t('试用双人示例', 'Try two sample charts', 'Cuba dua carta contoh', 'இரு மாதிரி ஜாதகங்கள்'),
    use: t(
      '带入已核对的单人资料',
      'Use reviewed birth details',
      'Guna butiran yang disemak',
      'சரிபார்த்த விவரங்களைப் பயன்படுத்து',
    ),
    swap: t('互换双方', 'Swap sides', 'Tukar tempat', 'இடம் மாற்று'),
    reset: t('清除两人资料', 'Clear both entries', 'Kosongkan kedua-duanya', 'இரண்டையும் நீக்கு'),
    run: t('查看双人合盘', 'Compare charts', 'Bandingkan carta', 'இரண்டையும் ஒப்பிடு'),
    duplicate: t(
      '两份资料相同，请确认是否选中了同一份档案。',
      'Details match. Check that you intended to use identical records.',
      'Butiran sama. Semak pilihan profil.',
      'தகவல் ஒன்றாக உள்ளது. தேர்வைச் சரிபார்.',
    ),
    tools: t('查看合盘工具', 'Go to comparison tools', 'Ke alat perbandingan', 'ஒப்பீட்டுக் கருவிகளுக்குச் செல்'),
    day: t('先看双方日柱', 'Day pillars', 'Tiang hari', 'நாள் தூண்கள்'),
    union: t('日柱有合象', 'A day-pillar combination', 'Gabungan pada tiang hari', 'நாள் தூண்களில் இணைவு'),
    tension: t(
      '日支有冲、刑或害的线索',
      'A day-branch tension',
      'Petunjuk ketegangan pada cabang hari',
      'நாள் கிளைகளில் முரண் குறி',
    ),
    mixed: t(
      '日柱合与冲刑害并见',
      'Both combination and tension',
      'Gabungan dan ketegangan',
      'இணைவும் முரணும் உள்ளன',
    ),
    neutral: t(
      '日柱未见所查的合冲刑害',
      'No listed day-pillar link',
      'Tiada kaitan tersenarai pada tiang hari',
      'நாள் தூண்களில் பட்டியலிட்ட உறவு இல்லை',
    ),
    missing: t('日柱未定，暂不判断', 'Day pillar unresolved', 'Tiang hari belum pasti', 'நாள் தூண் உறுதியில்லை'),
    note: t(
      '日柱是代表出生那天的两个字。传统上会用第二个字来看伴侣关系。合不保证幸福，冲也不代表不合适。',
      'Each day branch represents a partner palace here. These patterns cannot predict whether a relationship will work.',
      'Cabang hari kedua-duanya mewakili istana pasangan. Corak ini tidak meramalkan kejayaan hubungan.',
      'இருவரின் நாள் கிளைகளையும் துணை இடமாக ஒப்பிடுகிறோம். இதனால் உறவின் முடிவைக் கணிக்க முடியாது.',
    ),
    partial: t(
      '有些资料还没确定，只比较已知部分。空白的地方不算合，也不算冲。',
      'Only known pillars are compared. Gaps count neither way.',
      'Hanya tiang yang pasti dibandingkan. Ruang kosong tidak dikira.',
      'உறுதியான தூண்கள் மட்டுமே ஒப்பிடப்படும். காலி இடங்கள் கணக்கில் வராது.',
    ),
    cross: t('四柱交叉对照', 'Compare two pillars', 'Bandingkan dua tiang', 'தூண்களை ஒப்பிடு'),
    guide: t(
      '行看男方，列看女方。点任一格看依据。「·」表示这组没有列出的配对，「—」表示资料不全。',
      'Rows show the man, columns the woman. Select any cell for details. A dot means no listed link, a dash means unknown.',
      'Baris lelaki, lajur wanita. Pilih sel untuk butiran. Titik bermakna tiada kaitan tersenarai, sengkang bermakna tidak pasti.',
      'வரிசை ஆண், நெடுவரிசை பெண். ஒரு கட்டத்தைத் தேர்ந்தெடுக்கவும். புள்ளி பட்டியலில் தொடர்பில்லை, கோடு தெரியவில்லை.',
    ),
    links: {
      stem: t('天干五合', 'Stem pair', 'Gabungan batang', 'தண்டு இணைவு'),
      combine: t('地支六合', 'Branch pair', 'Gabungan cabang', 'கிளை இணைவு'),
      clash: t('地支六冲', 'Clash', 'Pertembungan', 'மோதல்'),
      punish: t('相刑线索', 'Punishment link', 'Petunjuk Xing', 'சிங் குறி'),
      harm: t('地支六害', 'Harm link', 'Kaitan Hai', 'ஹாய் குறி'),
    },
    noLink: t(
      '这里没有查到天干五合、地支六合、冲、刑或害。',
      'No listed stem or branch pairing, clash, Xing or harm was found here.',
      'Tiada padanan batang atau cabang, pertembungan, Xing atau Hai di sini.',
      'இங்கு பட்டியலிட்ட தண்டு அல்லது கிளை இணைவு, மோதல், சிங், ஹாய் இல்லை.',
    ),
    trio: t('两盘合见三合', 'Joint branch trio', 'Tiga cabang bersama', 'கூட்டு மூன்று கிளைகள்'),
    scope: t(
      '只列天干五合、地支六合、六冲、刑、害，以及需双方凑齐的三合。两支相刑不代表三刑齐全，合也不等于合化。不按性别加权，不计婚配分数。',
      'Checks stem and branch pairs, clashes, punishment links, harm and trios needing both charts. Two branches do not establish a full triple. No transformation, gender weighting or marriage score.',
      'Semakan meliputi gabungan batang dan cabang, pertembungan, Xing, Hai dan tiga cabang bersama. Dua cabang tidak melengkapkan tiga. Tiada transformasi, pemberat jantina atau markah.',
      'தண்டு, கிளை இணைவு, மோதல், சிங், ஹாய், இணைந்த மூன்று கிளைகள் மட்டும். இரண்டு கிளைகள் முழு முக்கூட்டாகாது. பாலின எடை, மாற்றம் அல்லது பொருத்த மதிப்பெண் இல்லை.',
    ),
  };
}

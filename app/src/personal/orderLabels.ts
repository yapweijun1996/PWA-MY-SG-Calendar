import type { Locale } from '../data/repository';
import { tr } from './common';
import offer from './pairOffer.json';

export function orderLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  const { claimDays, refundDays, retentionDays, paymentMinutes } = offer;
  return {
    title: t('一起过四周', 'Four weeks together', 'Empat minggu bersama', 'சேர்ந்து நான்கு வாரங்கள்'),
    test: t(
      '本机演练 · 不扣款',
      'Local rehearsal · No charge',
      'Latihan tempatan · Tiada caj',
      'உள்ளூர் சோதனை · கட்டணம் இல்லை',
    ),
    free: t(
      '合盘、两封信和原有的 PDF 与电子书仍然免费。',
      'The charts, letters and existing PDF and EPUB exports stay free.',
      'Carta, surat dan eksport PDF serta EPUB sedia ada kekal percuma.',
      'பொருத்தம், கடிதங்கள், வழக்கமான PDF மற்றும் EPUB இலவசம்.',
    ),
    pitch: t(
      '加一章双人练习册。每周用十分钟，练习倾听、分工、家庭界限与争执后的和好。',
      'Add a workbook chapter. Spend ten minutes a week on listening, sharing chores, family boundaries and reconnecting.',
      'Tambah bab latihan. Luangkan sepuluh minit seminggu untuk mendengar, berkongsi tugas, menetapkan batas keluarga dan berbaik semula.',
      'பயிற்சி அத்தியாயம் சேர்க்கலாம். வாரம் பத்து நிமிடங்கள் கேட்பது, வேலைப் பகிர்வு, குடும்ப எல்லைகள், சமாதானம் பற்றி பேசலாம்.',
    ),
    sample: t(
      '试一句 · “我想先说完这件事。等我讲完，你再告诉我听到了什么，好吗？”',
      'Try saying “Can I finish first? Then tell me what you heard.”',
      'Cuba tanya “Boleh saya habiskan cerita dulu? Kemudian beritahu saya apa yang awak dengar.”',
      '“முதலில் நான் சொல்லி முடிக்கட்டுமா? பிறகு நீ கேட்டதைச் சொல்வாயா?”',
    ),
    open: t('试看与模拟下单', 'Preview and test order', 'Pratonton dan uji pesanan', 'முன்னோட்டம், சோதனை ஆர்டர்'),
    close: t('收起', 'Collapse', 'Tutup', 'சுருக்கு'),
    currency: t('选择试算币种', 'Test currency', 'Mata wang ujian', 'சோதனை நாணயம்'),
    once: t('一次购买 · 模拟总价', 'One-time test total', 'Jumlah ujian sekali bayar', 'ஒருமுறை சோதனை விலை'),
    terms: t(
      '本机演练，无真实卖家或扣费。一次获取这套练习，不续费。确认后立即联网领取，' +
        claimDays +
        ' 天内可凭领取码重新领取，' +
        refundDays +
        ' 天内可模拟全额退款。退款后不能再领，已导出的文件须自行删除。',
      'Local test only, no merchant or charge. One workbook, no renewal. Claim online immediately after confirmation or use your code for ' +
        claimDays +
        ' days. Test a full refund within ' +
        refundDays +
        ' days. Refunds stop new claims. Delete exported files yourself.',
      'Ujian tempatan tanpa penjual atau caj sebenar. Satu buku, tiada pembaharuan. Tuntut dalam talian selepas pengesahan atau guna kod dalam ' +
        claimDays +
        ' hari. Uji bayaran balik penuh dalam ' +
        refundDays +
        ' hari. Tuntutan baharu dihentikan selepas itu. Padam sendiri fail yang dieksport.',
      'உள்ளூர் சோதனை மட்டும். விற்பனையோ கட்டணமோ இல்லை. ஒரே பயிற்சி நூல். உறுதிப்படுத்தியதும் இணையத்தில் பெறலாம். குறியீட்டுடன் ' +
        claimDays +
        ' நாட்களுக்குள் மீண்டும் பெறலாம். ' +
        refundDays +
        ' நாட்களுக்குள் முழுப் பணத்திருப்பைச் சோதிக்கலாம். பிறகு புதிதாகப் பெற முடியாது. பதிவிறக்கிய கோப்புகளை நீங்களே நீக்கவும்.',
    ),
    privacy: t(
      '生日、合盘和回答不会传给订单服务。为恢复与对账，本机服务记录订单编号、领取码摘要、版本、币种金额、时间、状态与问题类别，保留 ' +
        retentionDays +
        ' 天后清理。无需邮箱或银行卡。可用本页的“反馈问题”演练售后。',
      'The order service never receives birthdays, charts or answers. For recovery and reconciliation it keeps an order ID, code digest, version, currency, price, times, status and issue category for ' +
        retentionDays +
        ' days before cleanup. No email or card. Use Report an issue to test support.',
      'Tarikh lahir, carta dan jawapan tidak dihantar. Untuk pemulihan dan semakan, ID pesanan, hash kod, versi, nilai, mata wang, masa, status dan kategori aduan disimpan ' +
        retentionDays +
        ' hari sebelum dipadam. Tiada e-mel atau kad. Uji bantuan dengan Laporkan masalah.',
      'பிறந்த நாள், ஜாதகம், பதில்கள் அனுப்பப்படாது. மீட்புக்கும் கணக்கு ஒப்பீட்டுக்கும் ஆர்டர் எண், குறியீட்டின் சுருக்கம், பதிப்பு, நாணயம், விலை, நேரம், நிலை, சிக்கல் வகை ஆகியவை ' +
        retentionDays +
        ' நாட்கள் சேமிக்கப்பட்டுப் பிறகு நீக்கப்படும். மின்னஞ்சலோ அட்டையோ தேவையில்லை. உதவிக்குச் சிக்கலைப் புகாரளிக்கவும்.',
    ),
    policy: t(
      '仅作交流练习，不能预测婚姻结果。',
      'Conversation exercises only. They cannot predict marriage outcomes.',
      'Latihan komunikasi sahaja. Hasil perkahwinan tidak dapat diramal.',
      'உரையாடல் பயிற்சி மட்டும். திருமண முடிவைக் கணிக்காது.',
    ),
    agree: t(
      '我已阅读以上说明，同意创建模拟订单。',
      'I understand and agree to create a test order.',
      'Saya faham dan setuju membuat pesanan ujian.',
      'விவரங்களைப் படித்து சோதனை ஆர்டருக்கு ஒப்புக்கொள்கிறேன்.',
    ),
    start: t('创建模拟订单', 'Create test order', 'Buat pesanan ujian', 'சோதனை ஆர்டரை உருவாக்கு'),
    restore: t('已有领取码', 'Have a code?', 'Sudah ada kod?', 'ஏற்கெனவே குறியீடு உள்ளதா?'),
    retrieve: t('恢复订单', 'Recover order', 'Pulihkan pesanan', 'ஆர்டரை மீட்டெடு'),
    code: t('私人领取码', 'Private recovery code', 'Kod pemulihan peribadi', 'தனிப்பட்ட மீட்புக் குறியீடு'),
    protect: t(
      '请先保存领取码。持码人可以领取或退款。切换语言、离开报告或换机后需凭码恢复，订单不会还原生日与回答。',
      'Save the code first. Its holder can claim or refund. After leaving, changing language or moving devices, recover with the code. It does not restore birthdays or answers.',
      'Simpan kod dahulu. Pemegangnya boleh menuntut atau meminta bayaran balik. Gunakan kod selepas keluar, menukar bahasa atau peranti. Butiran lahir dan jawapan tidak dipulihkan.',
      'முதலில் குறியீட்டைச் சேமிக்கவும். அதை வைத்திருப்பவர் பெறவோ பணத்தைத் திரும்பப் பெறவோ முடியும். மொழி, சாதனம் மாற்றினால் அல்லது வெளியேறினால் குறியீடு தேவை. பிறந்த விவரங்களும் பதில்களும் மீட்கப்படாது.',
    ),
    load: t('选取领取码文件', 'Choose code file', 'Pilih fail kod', 'குறியீட்டுக் கோப்பைத் தேர்ந்தெடு'),
    local: t(
      '选取已下载的 TXT 文件，或在下方输入领取码。文件留在本机，点恢复订单后才核对领取码。共用设备上请勿保存密码。',
      'Choose your saved TXT file or type the code below. The file stays here. Only the code is checked when you select Recover order. Avoid saving passwords on a shared device.',
      'Pilih fail TXT yang disimpan atau taip kod. Fail kekal di sini. Kod disemak apabila anda memilih Pulihkan pesanan. Jangan simpan kata laluan pada peranti kongsi.',
      'சேமித்த TXT கோப்பைத் தேர்ந்தெடுக்கவும் அல்லது குறியீட்டை இடவும். கோப்பு இங்கேயே இருக்கும். ஆர்டரை மீட்கும்போது மட்டுமே குறியீடு சரிபார்க்கப்படும். பகிரும் சாதனத்தில் கடவுச்சொல்லைச் சேமிக்க வேண்டாம்.',
    ),
    loaded: t(
      '已读入领取码，请点恢复订单。',
      'Code ready. Select Recover order.',
      'Kod sedia. Pilih Pulihkan pesanan.',
      'குறியீடு தயார். ஆர்டரை மீட்டெடு என்பதைத் தேர்ந்தெடுக்கவும்.',
    ),
    invalidFile: t(
      '读不到领取码。请选择单独保存的领取码 TXT 文件，也可以手动输入。',
      'No code found. Choose the separate code TXT file or enter it below.',
      'Kod tidak ditemui. Pilih fail TXT kod yang berasingan atau taip kod di bawah.',
      'குறியீடு இல்லை. தனியாகச் சேமித்த TXT கோப்பைத் தேர்ந்தெடுக்கவும் அல்லது கீழே குறியீட்டை இடவும்.',
    ),
    show: t('显示领取码', 'Show code', 'Papar kod', 'குறியீட்டைக் காட்டு'),
    hide: t('隐藏领取码', 'Hide code', 'Sembunyi kod', 'குறியீட்டை மறை'),
    save: t('下载领取码', 'Save code file', 'Muat turun kod', 'குறியீட்டைப் பதிவிறக்கு'),
    backed: t(
      '我已单独保存领取码',
      'I saved my code separately',
      'Kod saya telah disimpan',
      'என் குறியீட்டைத் தனியே சேமித்தேன்',
    ),
    pay: t('模拟支付成功', 'Simulate payment', 'Simulasi pembayaran', 'சோதனைக் கட்டணம்'),
    limit: t(
      '请在 ' + paymentMinutes + ' 分钟内完成演练',
      'Complete within ' + paymentMinutes + ' minutes',
      'Selesaikan dalam ' + paymentMinutes + ' minit',
      paymentMinutes + ' நிமிடங்களுக்குள் முடிக்கவும்',
    ),
    lost: t('模拟回执丢失', 'Test lost confirmation', 'Uji pengesahan hilang', 'உறுதிச் செய்தி தவறினால்'),
    decline: t('模拟拒付', 'Test decline', 'Uji penolakan', 'நிராகரிப்பைச் சோதி'),
    cancel: t('取消订单', 'Cancel order', 'Batal pesanan', 'ஆர்டரை ரத்து செய்'),
    confirm: t(
      '确认模拟全额退款',
      'Confirm test refund',
      'Sahkan bayaran balik ujian',
      'பணத்திருப்பை உறுதி செய்',
    ),
    refund: t('模拟退款', 'Test refund', 'Uji bayaran balik', 'பணத்திருப்பைச் சோதி'),
    receipt: t('下载模拟收据', 'Download test receipt', 'Muat turun resit ujian', 'சோதனை ரசீது'),
    billing: t('反馈账单问题', 'Report billing issue', 'Lapor isu bil', 'கட்டணச் சிக்கல்'),
    problem: t(
      '反馈问题 · 无法下载',
      'Report an issue · download',
      'Laporkan masalah muat turun',
      'பதிவிறக்கச் சிக்கல் புகார்',
    ),
    reported: t(
      '问题已在本机登记，未发送给外部客服。',
      'Issue logged locally. No message was sent.',
      'Isu direkod setempat. Tiada mesej dihantar.',
      'சிக்கல் இங்கே பதிவானது. செய்தி அனுப்பப்படவில்லை.',
    ),
    retry: t('查询订单状态', 'Check order status', 'Semak pesanan', 'நிலையைச் சரிபார்'),
    reset: t('退出这笔订单', 'Leave this order', 'Keluar daripada pesanan', 'இந்த ஆர்டரிலிருந்து வெளியேறு'),
    claim: t(
      '领取并加入报告',
      'Claim and add to report',
      'Tuntut dan tambah pada laporan',
      'பெற்றுச் சேர்க்கவும்',
    ),
    remove: t('从报告移除练习册', 'Remove workbook from report', 'Keluarkan latihan', 'பயிற்சியை நீக்கு'),
    attached: t(
      '已加入报告，可在下方目录阅读、打印或下载电子书。',
      'Included. Use the contents below to read, print or download the EPUB.',
      'Sudah ditambah. Baca, cetak atau muat turun EPUB di bawah.',
      'சேர்க்கப்பட்டது. கீழே படிக்கலாம், அச்சிடலாம் அல்லது EPUB பெறலாம்.',
    ),
    attachNeeds: t(
      '另附双方已填写的支持需求（请先征得双方同意）',
      'Include both support choices with permission',
      'Lampirkan pilihan sokongan dengan izin kedua-duanya',
      'இருவரின் ஒப்புதலுடன் ஆதரவு விருப்பங்களையும் சேர்க்கவும்',
    ),
    until: t('可再次领取至', 'Claim again until', 'Tuntut semula hingga', 'மீண்டும் பெறும் கடைசி நாள்'),
    refundUntil: t('可退款至', 'Refund until', 'Bayaran balik hingga', 'பணத்திருப்புக் கடைசி நாள்'),
    ended: t('领取期已结束', 'Claim period ended', 'Tempoh tamat', 'பெறும் காலம் முடிந்தது'),
    states: {
      pending: t('等待模拟付款', 'Test payment pending', 'Menunggu ujian bayaran', 'கட்டணம் நிலுவை'),
      paid: t(
        '模拟付款已确认',
        'Test payment confirmed',
        'Bayaran ujian disahkan',
        'சோதனைக் கட்டணம் உறுதியானது',
      ),
      cancelled: t('已取消，未扣款', 'Cancelled, no charge', 'Dibatalkan, tiada caj', 'ரத்தானது, கட்டணம் இல்லை'),
      expired: t('订单已过期', 'Order expired', 'Pesanan tamat', 'ஆர்டர் காலாவதியானது'),
      declined: t(
        '付款已拒绝，未扣款',
        'Declined, no charge',
        'Ditolak, tiada caj',
        'நிராகரிக்கப்பட்டது, கட்டணம் இல்லை',
      ),
      refunded: t(
        '已模拟全额退款，停止领取',
        'Test refund complete. New claims stopped.',
        'Bayaran balik ujian selesai. Tuntutan dihentikan.',
        'சோதனைப் பணத்திருப்பு முடிந்தது. மீண்டும் பெற இயலாது.',
      ),
    },
    issues: {
      uncertain: t(
        '没有收到确认。请先查询订单状态，不要重复付款。原有免费报告仍可使用。',
        'No confirmation. Check the order before trying again. Do not pay twice. Your free report is still available.',
        'Tiada pengesahan. Semak status dahulu. Jangan bayar dua kali. Laporan percuma masih ada.',
        'உறுதி கிடைக்கவில்லை. மீண்டும் செலுத்தாமல் நிலையைச் சரிபார்க்கவும். இலவச அறிக்கை கிடைக்கும்.',
      ),
      missing: t(
        '没有找到这笔订单。请核对领取码和原来的试用网址。',
        'Order not found. Check the code and the original test site.',
        'Pesanan tidak dijumpai. Semak kod dan laman asal.',
        'ஆர்டர் இல்லை. குறியீட்டையும் தளத்தையும் சரிபார்க்கவும்.',
      ),
      paused: t(
        '暂时停止接单，已有付款仍可查询和领取。',
        'New orders paused. Paid orders can still be recovered.',
        'Pesanan baharu dijeda. Pesanan berbayar masih boleh dipulihkan.',
        'புதிய ஆர்டர் நிறுத்தப்பட்டுள்ளது. பழையதை மீட்கலாம்.',
      ),
      unavailable: t(
        '暂时无法领取，请先核对付款、退款和领取期限。',
        'Check payment, refund and claim dates before trying again.',
        'Semak bayaran, bayaran balik dan tempoh tuntutan.',
        'கட்டணம், பணத்திருப்பு மற்றும் காலத்தைச் சரிபார்க்கவும்.',
      ),
    },
  };
}

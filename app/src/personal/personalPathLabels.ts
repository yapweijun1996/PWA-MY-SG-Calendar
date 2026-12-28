import type { Locale } from '../data/repository';
import { tr } from './common';

export function pathLabels(locale: Locale) {
  const t = (zh: string, en: string, ms: string, ta: string) => tr(locale, zh, en, ms, ta);
  return {
    title: t(
      '事业、财富与人生阶段',
      'Work, money and life stages',
      'Kerjaya, wang dan fasa hidup',
      'தொழில், பணம், வாழ்க்கைக் கட்டங்கள்',
    ),
    scope: t(
      '命盘里的名称只用来选话题。下面的问题留给你自己想一想，不能用来判断升迁、收入或投资结果。',
      'Chart labels suggest questions for reflection. They cannot predict promotions, income or investment results.',
      'Label carta memberi idea untuk renungan. Label ini tidak meramalkan kenaikan pangkat, pendapatan atau hasil pelaburan.',
      'ஜாதகப் பெயர்கள் சிந்திக்க உதவும். பதவி உயர்வு, வருமானம், முதலீட்டின் விளைவு ஆகியவற்றை அவை கணிக்காது.',
    ),
    missing: t(
      '八字中暂不对照的部分',
      'BaZi positions excluded',
      'Bahagian BaZi yang tidak dibandingkan',
      'ஒப்பிடாத பா ஸி தூண்கள்',
    ),
    none: t(
      '已知明干里没有这组称呼',
      'No match among known visible stems',
      'Tiada padanan pada batang nyata yang diketahui',
      'தெரிந்த வெளித் தண்டுகளில் பொருத்தம் இல்லை',
    ),
    career: {
      title: t(
        '事业 · 哪些事值得我花心力？',
        'Work · Where does my effort matter?',
        'Kerjaya · Usaha mana yang bermakna?',
        'தொழில் · என் முயற்சி எங்கே பயன் தருகிறது?',
      ),
      explanation: t(
        '八字把“正官”和“七杀”用来比喻规矩与责任。紫微里谈工作，常看官禄宫。',
        'Officer and Seven Killings are BaZi images of rules and responsibility. Zi Wei groups work under the Career palace.',
        'Dalam BaZi, Pegawai dan Tujuh Pembunuhan melambangkan aturan dan tanggungjawab. Dalam Zi Wei, kerja dikaitkan dengan istana Kerjaya.',
        'பா ஸியில் அதிகாரியும் ஏழு கொலைகளும் விதிகள், பொறுப்பு ஆகியவற்றின் உவமைகள். ஸி வேயில் தொழில் இடம் வேலை பற்றியது.',
      ),
      focus: t(
        '回想最近一次临时接手的任务。哪些决定你能自己做？如果再来一次，你会先和谁说清楚分工？',
        'Think of a task you took over at short notice. Which decisions were yours? Whose role would you clarify next time?',
        'Ingat tugas yang anda ambil alih secara tiba-tiba. Apa yang boleh anda putuskan sendiri? Dengan siapa anda mahu jelaskan tugas lain kali?',
        'திடீரென ஏற்ற வேலையை நினைவுகூருங்கள். எந்த முடிவுகளை நீங்களே எடுக்க முடிந்தது? அடுத்த முறை யாருடன் பொறுப்புகளைத் தெளிவுபடுத்துவீர்கள்?',
      ),
      general: t(
        '想一件最近做完的小事。哪一步让你最有成就感？下次还想多练哪一项本领？',
        'Think of a small task you finished. Which part felt most satisfying? What skill would you like to practise again?',
        'Fikirkan satu tugas yang baru selesai. Bahagian mana paling memuaskan? Kemahiran apa yang mahu dilatih lagi?',
        'சமீபத்தில் முடித்த ஒரு வேலையில் எந்தப் பகுதி மனநிறைவு தந்தது? எந்தத் திறனை மீண்டும் பயில விரும்புகிறீர்கள்?',
      ),
    },
    wealth: {
      title: t(
        '财富 · 我在意钱花在哪里？',
        'Money · What matters to me?',
        'Wang · Apa yang saya utamakan?',
        'பணம் · எனக்கு எது முக்கியம்?',
      ),
      explanation: t(
        '“正财”和“偏财”是八字里谈资源的两个名称。财帛宫是紫微里谈钱的地方。有没有这些字，都看不出一个人有多少钱。',
        'Direct and Indirect Wealth refer to resources in BaZi. Zi Wei uses the Wealth palace. Neither measures your finances.',
        'Kekayaan langsung dan tidak langsung merujuk kepada sumber dalam BaZi. Zi Wei menggunakan istana Harta. Kedua-duanya tidak mengukur kekayaan anda.',
        'பா ஸியின் நேரடி, மறைமுகச் செல்வம் வளங்களைக் குறிக்கின்றன. ஸி வேயில் செல்வ இடம் உண்டு. இவை உங்கள் பணத்தின் அளவைக் காட்டாது.',
      ),
      focus: t(
        '想想最近一笔和别人一起商量的开销。你们各自最在意什么？有没有一个顾虑，当时还没说出口？',
        'Recall a purchase you discussed with someone. What mattered to each of you? Was there a concern you left unsaid?',
        'Ingat pembelian yang dibincangkan bersama seseorang. Apa yang penting bagi setiap orang? Ada kerisauan yang belum diluahkan?',
        'ஒருவருடன் பேசிய ஒரு செலவை நினைவுகூருங்கள். ஒவ்வொருவருக்கும் எது முக்கியமாக இருந்தது? சொல்லாத கவலை ஏதும் இருந்ததா?',
      ),
      general: t(
        '最近一次觉得钱花得值得，是因为省下了时间、学到了东西，还是和在乎的人有了共同回忆？',
        'Think of money well spent. Did it save time, teach you something or create a memory with someone you care about?',
        'Fikirkan belanja yang terasa berbaloi. Adakah ia menjimatkan masa, memberi ilmu atau mencipta kenangan bersama orang tersayang?',
        'ஒரு செலவு பயனுள்ளதாகத் தோன்றியதற்குக் காரணம் என்ன? நேரம் மிச்சமானதா, ஒன்றைக் கற்றீர்களா, அன்பானவருடன் நினைவு உருவானதா?',
      ),
    },
    stages: t(
      '人生阶段 · 换个时间看自己',
      'Life stages · Looking back',
      'Fasa hidup · Menoleh kembali',
      'வாழ்க்கைக் கட்டங்கள் · திரும்பிப் பார்க்கலாம்',
    ),
    dyGap: t(
      '未选大运方向。想看估算起始年龄，可在报告选项里选大运顺排或逆排。',
      'No Da Yun direction selected. Choose forward or reverse in the report options for estimated starting ages.',
      'Arah Da Yun belum dipilih. Pilih maju atau undur dalam pilihan laporan untuk anggaran umur mula.',
      'தா யுன் திசை தேர்வாகவில்லை. தொடக்க வயதைக் காண அறிக்கை விருப்பங்களில் திசையைத் தேர்ந்தெடுக்கலாம்.',
    ),
    dxGap: t(
      '未选大限方向，暂不列紫微的年龄段。',
      'No Da Xian direction selected. Zi Wei age ranges are omitted.',
      'Arah Da Xian belum dipilih. Julat umur Zi Wei tidak dipaparkan.',
      'தா சியான் திசை தேர்வாகவில்லை. ஸி வேய் வயதுகள் காட்டப்படவில்லை.',
    ),
    dxRule: t(
      '只摘出命宫、官禄宫和财帛宫对应的三段。虚岁从出生算一岁，每过一次农历新年加一岁。',
      'Only Life, Career and Wealth are shown. Sui age starts at one and increases each Lunar New Year.',
      'Hanya Diri, Kerjaya dan Harta ditunjukkan. Umur sui bermula pada satu dan bertambah setiap Tahun Baru Cina.',
      'வாழ்வு, தொழில், செல்வம் ஆகியவை மட்டும். சுய் வயது பிறப்பில் ஒன்று. ஒவ்வொரு சீனப் புத்தாண்டிலும் ஒன்று கூடும்.',
    ),
    review: t(
      '挑一段你经历过的日子。那时你最想做好什么？现在再选一次，你还愿意把时间花在同一件事上吗？',
      'Pick a time you remember. What mattered most then? Would you spend your time the same way today?',
      'Pilih satu tempoh yang anda ingat. Apa yang penting ketika itu? Adakah anda akan menggunakan masa dengan cara sama hari ini?',
      'நினைவில் உள்ள ஒரு காலத்தை எடுத்துக்கொள்ளுங்கள். அப்போது எது முக்கியம்? இன்றும் அதேபோல் நேரத்தைச் செலவிட விரும்புவீர்களா?',
    ),
    prompt: t('想一想', 'Reflect', 'Renungan', 'சிந்திக்க'),
  };
}

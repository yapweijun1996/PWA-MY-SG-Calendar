// Names of the Tamil solar months, the sixty-year cycle, the tithis and the nakshatras: Latin, then
// Tamil script. Year names follow the lists in the Wikipedia articles "Samvatsara" and "Tamil calendar",
// tithis "Tithi", nakshatras the Tamil article on them, read 2026-12-23.
// No independent review yet (docs/TRANSLATION-REVIEW.md).
import type { Locale } from '../data/repository';
import type { MoonDay } from '../domain/moon-day';
import { clock } from '../domain/sky-times';
import type { TamilDate } from '../domain/tamil-calendar';

const months = [
  ['Chithirai', 'சித்திரை'],
  ['Vaikasi', 'வைகாசி'],
  ['Aani', 'ஆனி'],
  ['Aadi', 'ஆடி'],
  ['Aavani', 'ஆவணி'],
  ['Purattasi', 'புரட்டாசி'],
  ['Aippasi', 'ஐப்பசி'],
  ['Karthigai', 'கார்த்திகை'],
  ['Margazhi', 'மார்கழி'],
  ['Thai', 'தை'],
  ['Maasi', 'மாசி'],
  ['Panguni', 'பங்குனி'],
] as const;
const years = [
  ['Prabhava', 'பிரபவ'],
  ['Vibhava', 'விபவ'],
  ['Shukla', 'சுக்ல'],
  ['Pramoduta', 'பிரமோதூத'],
  ['Prajapati', 'பிரசோற்பத்தி'],
  ['Angirasa', 'ஆங்கீரச'],
  ['Shrimukha', 'ஸ்ரீமுக'],
  ['Bhava', 'பவ'],
  ['Yuva', 'யுவ'],
  ['Dhatu', 'தாது'],
  ['Ishvara', 'ஈஸ்வர'],
  ['Bahudhanya', 'வெகுதானிய'],
  ['Pramathi', 'பிரமாதி'],
  ['Vikrama', 'விக்ரம'],
  ['Vishu', 'விஷு'],
  ['Chitrabhanu', 'சித்திரபானு'],
  ['Svabhanu', 'சுபானு'],
  ['Tarana', 'தாரண'],
  ['Parthiva', 'பார்த்திப'],
  ['Vyaya', 'விய'],
  ['Sarvajit', 'சர்வஜித்'],
  ['Sarvadhari', 'சர்வதாரி'],
  ['Virodhi', 'விரோதி'],
  ['Vikriti', 'விக்ருதி'],
  ['Khara', 'கர'],
  ['Nandana', 'நந்தன'],
  ['Vijaya', 'விஜய'],
  ['Jaya', 'ஜய'],
  ['Manmatha', 'மன்மத'],
  ['Durmukha', 'துன்முகி'],
  ['Hevilambi', 'ஹேவிளம்பி'],
  ['Vilambi', 'விளம்பி'],
  ['Vikari', 'விகாரி'],
  ['Sharvari', 'சார்வரி'],
  ['Plava', 'பிலவ'],
  ['Shubhakrit', 'சுபகிருது'],
  ['Shobhakrit', 'சோபக்ருத்'],
  ['Krodhi', 'க்ரோதி'],
  ['Vishvavasu', 'விசுவாசுவ'],
  ['Parabhava', 'பராபவ'],
  ['Plavanga', 'ப்லவங்க'],
  ['Kilaka', 'கீலக'],
  ['Saumya', 'சௌம்ய'],
  ['Sadharana', 'சாதாரண'],
  ['Virodhakrita', 'விரோதகிருது'],
  ['Paridhavi', 'பரிதாபி'],
  ['Pramadi', 'பிரமாதீச'],
  ['Ananda', 'ஆனந்த'],
  ['Rakshasa', 'ராட்சச'],
  ['Nala', 'நள'],
  ['Pingala', 'பிங்கள'],
  ['Kalayukta', 'காளயுக்தி'],
  ['Siddharthi', 'சித்தார்த்தி'],
  ['Raudri', 'ரௌத்திரி'],
  ['Durmati', 'துன்மதி'],
  ['Dundubhi', 'துந்துபி'],
  ['Rudhirodgari', 'ருத்ரோத்காரி'],
  ['Raktakshi', 'ரக்தாட்சி'],
  ['Krodhana', 'க்ரோதன'],
  ['Akshaya', 'அட்சய'],
] as const;
export function tamilDateText({ month, day, year }: TamilDate, tamilScript: boolean) {
  const script = tamilScript ? 1 : 0;
  return `${months[month - 1]![script]} ${day} · ${years[year]![script]}`;
}

// The fifteenth has its own name: full moon or new moon.
const tithis = [
  ['Prathama', 'பிரதமை'],
  ['Dvitiya', 'துவிதியை'],
  ['Tritiya', 'திருதியை'],
  ['Chaturthi', 'சதுர்த்தி'],
  ['Panchami', 'பஞ்சமி'],
  ['Shashthi', 'சஷ்டி'],
  ['Saptami', 'சப்தமி'],
  ['Ashtami', 'அஷ்டமி'],
  ['Navami', 'நவமி'],
  ['Dashami', 'தசமி'],
  ['Ekadashi', 'ஏகாதசி'],
  ['Dvadashi', 'துவாதசி'],
  ['Trayodashi', 'திரயோதசி'],
  ['Chaturdashi', 'சதுர்த்தசி'],
] as const;
const fullMoon = ['Purnima', 'பௌர்ணமி'] as const;
const newMoon = ['Amavasya', 'அமாவாசை'] as const;
const nakshatras = [
  ['Aswini', 'அஸ்வினி'],
  ['Bharani', 'பரணி'],
  ['Karthigai', 'கார்த்திகை'],
  ['Rohini', 'ரோகிணி'],
  ['Mirugasiridam', 'மிருகசீரிடம்'],
  ['Thiruvathirai', 'திருவாதிரை'],
  ['Punarpoosam', 'புனர்பூசம்'],
  ['Pusam', 'பூசம்'],
  ['Ayilyam', 'ஆயில்யம்'],
  ['Magam', 'மகம்'],
  ['Puram', 'பூரம்'],
  ['Uthiram', 'உத்திரம்'],
  ['Hastham', 'அஸ்தம்'],
  ['Chithirai', 'சித்திரை'],
  ['Swathi', 'சுவாதி'],
  ['Visakam', 'விசாகம்'],
  ['Anusham', 'அனுஷம்'],
  ['Kettai', 'கேட்டை'],
  ['Moolam', 'மூலம்'],
  ['Pooradam', 'பூராடம்'],
  ['Uthiradam', 'உத்திராடம்'],
  ['Thiruvonam', 'திருவோணம்'],
  ['Avittam', 'அவிட்டம்'],
  ['Sadayam', 'சதயம்'],
  ['Poorattathi', 'பூரட்டாதி'],
  ['Uthirattathi', 'உத்திரட்டாதி'],
  ['Revathi', 'ரேவதி'],
] as const;
const halves = {
  en: ['Waxing', 'Waning'],
  ms: ['Mengembang', 'Menyusut'],
  ta: ['வளர்பிறை', 'தேய்பிறை'],
} as const;

/** Name of the tithi or nakshatra at sunrise on `date`, and when it ends. */
export function moonPartText(kind: keyof MoonDay, day: MoonDay, date: string, locale: Locale) {
  const { index, minute, date: end } = day[kind],
    time = clock(minute),
    later = end > date;
  const half = index > 15 ? 1 : 0,
    count = ((index - 1) % 15) + 1;
  if (locale === 'zh-Hans') {
    const name =
      kind === 'nakshatra'
        ? `第${index}宿`
        : count === 15
          ? ['满月日', '新月日'][half]
          : `月${'盈亏'[half]}第${count}日`;
    return `${name} 至${later ? '次日' : ''}${time}`;
  }
  const script = locale === 'ta' ? 1 : 0;
  const name =
    kind === 'nakshatra'
      ? nakshatras[index - 1]![script]
      : count === 15
        ? (half ? newMoon : fullMoon)[script]
        : `${halves[locale][half]} ${tithis[count - 1]![script]}`;
  return {
    en: `${name} until ${time}${later ? ' next day' : ''}`,
    ms: `${name} hingga ${time}${later ? ' esoknya' : ''}`,
    ta: `${name}, ${later ? 'மறுநாள் ' : ''}${time} வரை`,
  }[locale];
}

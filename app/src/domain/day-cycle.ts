import { civilInstant, civilParts } from './civil-date';

const stems = '甲乙丙丁戊己庚辛壬癸';
export const branches = '子丑寅卯辰巳午未申酉戌亥';
const stemNames = 'Jiǎ Yǐ Bǐng Dīng Wù Jǐ Gēng Xīn Rén Guǐ'.split(' ');
export const branchNames = 'Zǐ Chǒu Yín Mǎo Chén Sì Wǔ Wèi Shēn Yǒu Xū Hài'.split(' ');

// D60 v1: 2000-01-07 is 甲子 (RD 730126). UTC is only a civil-day ruler.
const epoch = civilInstant('2000-01-07').getTime();
export function dayCycle(date: string) {
  const parts = civilParts(date);
  if (!parts || parts.year < 1900 || parts.year > 2100) return null;
  const elapsed = (civilInstant(date).getTime() - epoch) / 86400000;
  const index = ((elapsed % 60) + 60) % 60;
  const stem = index % 10;
  const branch = index % 12;
  return {
    ...cycleName(stem, branch),
    position: index + 1,
  };
}
export function cycleName(stem: number, branch: number) {
  return {
    name: `${stems[stem]}${branches[branch]}`,
    pinyin: `${stemNames[stem]} ${branchNames[branch]}`,
  };
}

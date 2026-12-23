import type { Place } from './sky-times';

// The capital stands for its whole region: owner decision 2026-12-23. Two decimals (about 1 km) are
// enough for clock times; checked against the coordinates on each city's Wikipedia page, 2026-12-23.
type Capital = Place & { name: readonly [en: string, zh: string, ta: string] };
const capital = (latitude: number, longitude: number, ...name: [string, string, string]): Capital => ({
  latitude,
  longitude,
  name,
});
export const capitals: Record<string, Capital> = {
  SG: capital(1.29, 103.85, 'Singapore', '新加坡', 'சிங்கப்பூர்'),
  'MY-01': capital(1.47, 103.76, 'Johor Bahru', '新山', 'ஜொகூர் பாரு'),
  'MY-02': capital(6.12, 100.36, 'Alor Setar', '亚罗士打', 'அலோர் ஸ்டார்'),
  'MY-03': capital(6.13, 102.24, 'Kota Bharu', '哥打峇鲁', 'கோத்தா பாரு'),
  'MY-04': capital(2.19, 102.25, 'Melaka', '马六甲', 'மலாக்கா'),
  'MY-05': capital(2.73, 101.94, 'Seremban', '芙蓉', 'சிரம்பான்'),
  'MY-06': capital(3.81, 103.33, 'Kuantan', '关丹', 'குவாந்தான்'),
  'MY-07': capital(5.41, 100.33, 'George Town', '乔治市', 'ஜார்ஜ் டவுன்'),
  'MY-08': capital(4.6, 101.09, 'Ipoh', '怡保', 'ஈப்போ'),
  'MY-09': capital(6.44, 100.2, 'Kangar', '加央', 'கங்கார்'),
  'MY-10': capital(3.07, 101.52, 'Shah Alam', '莎阿南', 'ஷா ஆலாம்'),
  'MY-11': capital(5.33, 103.14, 'Kuala Terengganu', '瓜拉登嘉楼', 'குவாலா திரெங்கானு'),
  'MY-12': capital(5.98, 116.07, 'Kota Kinabalu', '亚庇', 'கோத்தா கினபாலு'),
  'MY-13': capital(1.55, 110.36, 'Kuching', '古晋', 'கூச்சிங்'),
  'MY-14': capital(3.14, 101.69, 'Kuala Lumpur', '吉隆坡', 'கோலாலம்பூர்'),
  'MY-15': capital(5.28, 115.25, 'Victoria', '维多利亚', 'விக்டோரியா'),
  'MY-16': capital(2.93, 101.7, 'Putrajaya', '布城', 'புத்ராஜெயா'),
};

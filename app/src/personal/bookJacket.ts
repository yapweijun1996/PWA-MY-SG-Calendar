import type { Locale } from '../data/repository';
import { pairPanelLabels } from './pairPanelLabels';

async function jpeg(canvas: HTMLCanvasElement) {
  const bytes = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.91));
  if (!bytes) throw Error('Jacket encoding failed');
  return new Uint8Array(await bytes.arrayBuffer());
}

// The library thumbnail can travel beyond the reader. Only public labels and
// the static artwork are typeset here, never a screenshot of the report.
export async function bookJacket(img: HTMLImageElement, locale: Locale) {
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Jacket unavailable');
  ctx.drawImage(img, 0, 0);
  const illustration = await jpeg(canvas);
  const l = pairPanelLabels(locale);
  canvas.width = 1080;
  canvas.height = 1620;
  const dawn = img.closest('.pair-cover')?.getAttribute('data-art') === 'pine';
  const gold = dawn ? '#885522' : '#daba78',
    paper = dawn ? '#faf4df' : '#103c36',
    ink = dawn ? '#143a34' : '#fff9e9';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1620);
  ctx.fillStyle = dawn ? '#d8c7a6' : '#092c2a';
  ctx.fillRect(0, 0, 64, 1620);
  ctx.strokeStyle = gold;
  for (const gap of [0, 12]) {
    ctx.lineWidth = gap ? 2 : 5;
    ctx.strokeRect(90 + gap, 42 + gap, 946 - 2 * gap, 1536 - 2 * gap);
  }
  // Exposed binding and linked rings echo the paper edition.
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 264;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(34, y);
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(34, y, 8, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.lineWidth = 4;
  for (const x of [541, 585]) {
    ctx.beginPath();
    ctx.arc(x, 188, 44, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const line = (value: string, y: number, max: number, color: string) => {
    let size = max;
    do {
      ctx.font = '600 ' + size + 'px "Songti SC", "Noto Serif", serif';
      size -= 2;
    } while (size > 22 && ctx.measureText(value).width > 814);
    ctx.fillStyle = color;
    ctx.fillText(value, 563, y, 825);
  };
  line(locale === 'zh-Hans' ? Array.from(l.coverTitle).join(' ') : l.coverTitle, 370, 136, ink);
  line(l.coverLine, 528, 49, gold);
  ctx.fillStyle = ink;
  ctx.fillRect(122, 640, 882, 588);
  ctx.drawImage(img, 122, 640, 882, 588);
  ctx.lineWidth = 3;
  ctx.strokeRect(122, 640, 882, 588);
  ctx.beginPath();
  ctx.moveTo(339, 1366);
  ctx.lineTo(787, 1366);
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.save();
  ctx.translate(563, 1366);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-12, -12, 24, 24);
  ctx.restore();
  line(l.private, 1460, 36, ink);
  return { illustration, portrait: await jpeg(canvas) };
}

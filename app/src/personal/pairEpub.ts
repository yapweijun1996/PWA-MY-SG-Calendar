import { tr } from './common';
import { bookJacket } from './bookJacket';
import { strToU8, zipSync, type Zippable } from 'fflate';
import type { Locale } from '../data/repository';

const type = 'application/epub+zip';
const container =
  '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>';
const xml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const paperColors = (text: string) =>
  text
    .replaceAll('var(--pc-ink)', '#164a37')
    .replaceAll('var(--pc-gold)', '#946728')
    .replaceAll('var(--pc-seal)', '#823420')
    .replaceAll('var(--pc-paper)', 'white')
    .replaceAll('var(--pc-wash)', '#f3f5ef')
    .replaceAll('var(--pc-line)', '#bcc7bf');

// Reading systems use their own fonts and viewport. Keep tables and quotes reflowable.
const style = paperColors(`
body{margin:5% auto;padding:0 5%;max-width:36em;line-height:1.78;font-family:serif;overflow-wrap:anywhere;widows:2;orphans:2}
p{margin:.6em 0}
body:lang(zh-Hans){line-height:1.88;line-break:strict}
body:lang(zh-Hans) h3{letter-spacing:.055em}
p,li{text-wrap:pretty}
h1,h2,h3,h4{text-wrap:balance;break-after:avoid}
tr,.pw-relative,.pw-clock,.ps-basis,.pf-example{break-inside:avoid}
.pw-clock,.pw-relative{margin:.5em 0}
.pw-relative>*{margin-right:.4em}
.pb-turn{display:flex;align-items:center;justify-content:space-between;gap:.4em;break-inside:avoid;text-align:center;margin-top:2em;border-top:3px double var(--pc-gold);padding:1em 0}
.pb-turn a{flex:1;display:block;margin:.15em;padding:.35em .1em;font-size:.92em}
.pb-turn a[rel]{border:1px solid var(--pc-line)}
.pb-turn a:hover,.pb-turn a:focus{text-decoration:underline}
.pb-folio{font-variant-numeric:tabular-nums;text-align:center;font-size:.9em;letter-spacing:.12em;margin:1em auto;opacity:.85}
@media(max-width:28em){.pb-turn{display:block}.pb-turn a{margin:.45em auto}.pair-cover{padding:.35em}}
h1,h2,h3,h4,strong,th{color:var(--pc-ink)}
h1,h2,h3{line-height:1.45;break-after:avoid}
h1,h2{font-size:1.55em}
h3{font-size:1.16em;margin:1.4em 0 .4em;border-bottom:1px solid var(--pc-gold)}
h4{color:var(--pc-seal);margin:1em 0 .25em}
h4+p{margin-top:.2em}
table{width:100%;border-collapse:collapse;margin:1em auto;text-align:center;font-size:.93em}
th,td{border:1px solid var(--pc-line);padding:.32em .1em}
li{padding:.35em 0}
img{max-width:100%;height:auto}
svg{vertical-align:middle}
a{color:inherit;text-decoration:none}
nav{border:4px double var(--pc-gold);padding:1.3em}
nav h1{text-align:center}
nav h1 small{display:block;letter-spacing:normal;color:var(--pc-seal);font-size:.64em;margin-bottom:.7em}
nav h1{letter-spacing:.16em}
nav ol{padding-left:0;list-style:none}
nav li{border-bottom:1px solid var(--pc-line);padding:.75em 0;break-inside:avoid}
nav span,.pb-number{font-weight:bold;color:var(--pc-seal);padding-right:.65em}
.pair-sheet-heading svg,.pair-cover-title svg{display:block;margin:.25em auto}
.pair-cover-title h2{letter-spacing:.1em}
.pair-cover-title small,.pair-cover-end{color:var(--pc-seal)}
.pair-cover{padding:.8em;border:4px double var(--pc-gold)}
.pair-cover[data-art="pine"]{background:#faf4df;color:#143a34;border-inline-start:8px double #885522}
.pair-cover[data-art="pine"] :is(strong,h2,h3,p){color:#143a34}
.pair-cover[data-art="pine"] :is(small,.pair-cover-end){color:#823420}
.pair-cover img{border-block:1px solid var(--pc-gold)}
.pb-back{font-weight:bold;color:var(--pc-ink)}
.po-side,.po-week,.pn-person,.prel-person,.prel-scene,.pf-scene,.pair-spouse article,.ps-discuss,.ptr-row,.pair-life-item{margin:1em 0;padding:.1em .8em;border-left:2px solid var(--pc-gold);break-inside:avoid}
[data-person="1"],[data-side="1"]{border-left-color:var(--pc-seal)}
.pfm-answer span,.pfm-answer strong{display:block}
.plet-opening,.plet-end{font-size:1.06em}
.plet-voice,.pfm-answer,.plet-evidence{padding-left:.8em;border-left:2px solid var(--pc-gold);break-inside:avoid}
.plet-source,.pfm-caption{font-size:.92em}
.pfm-detail,.ppor-topic,.psv-result{border-top:1px solid var(--pc-gold);margin:1.4em 0;break-inside:avoid}
.ppor-line,.ppor-quote,.psv-pair{padding-left:.8em;border-left:2px solid var(--pc-gold)}
.ppor-line[data-side="1"]{border-left-color:var(--pc-seal)}
.ppor-line span,.psv-pair span{display:block;margin:.25em 0}
.psv-result h4 span{display:inline-block;font-size:.9em;border:1px solid var(--pc-line);padding:0 .4em}
.ppor-evidence,.ppor-intro,.psv-note{font-size:.92em}
.po-plan,.po-quote,.ps-trace{font-weight:600}
.po-quote small,.ps-trace span,.ptr-row .ptr-now{display:block}
.pair-sheet-heading .pb-number{display:inline-block;border:1px solid var(--pc-seal);padding:.15em .55em;margin:.4em}
@media(prefers-color-scheme:dark){body{background:#10221f;color:#fcf6e8}h1,h2,h3,strong,th,.pb-back{color:#bce6d2}nav h1 small,h4,.pair-cover-title small,.pair-cover-end,.pair-example-tag,nav span,.pair-sheet-heading .pb-number,footer{color:#ffb79b}}
.pair-cover,.pair-sheet-header,.pair-sheet-heading{text-align:center;border-block:3px double var(--pc-gold);padding:1em 0}
.pair-sheet-heading{margin-bottom:1em}
.pair-cover-title small,.pair-sheet-header small,.pair-sheet-heading strong,.pair-cover-couple span{display:block}
.pair-cover-couple,.pair-cover img{margin:1em auto}
.pair-advice,.pair-sheet-day,.pd-try,.pw-candidate,.pair-topic-item{border-left:2px solid var(--pc-gold);padding:.4em .8em;text-align:left;margin:1em 0}
.pair-advice p,.pair-sheet-day p{margin:.45em 0}
.pa-action,.pa-context,.pair-cover-end{font-weight:bold}
.pair-example-tag,small{margin-inline:.45em}
.pair-example-tag,.pradar-series[data-side="1"],.pradar-key[data-side="1"],footer,.pb-number{color:var(--pc-seal)}
.pradar-plot{display:block;width:85%;max-width:23em;margin:auto}
.pair-decade-grid>[data-year],.pd-person,footer{margin-top:1em;padding-top:.6em;border-top:1px solid var(--pc-gold)}
.pair-decade-head,.pair-decade-grid>[data-year]{display:grid;grid-template-columns:19% 38% 38%;gap:2%;break-inside:avoid}
.pair-decade-grid span span,.pw-people span,.pw-people b{display:block}
.pw-people{margin-top:.5em}
`);

export async function pairEpub(article: HTMLElement, locale: Locale, title: string, contents: string) {
  const chapters = Array.from(article.querySelectorAll<HTMLElement>(':scope > [data-chapter]'));
  if (!chapters.length) throw Error('Missing book');
  const cover = article.querySelector<HTMLImageElement>('.pair-cover img');
  const xhtml = (name: string, body: string) =>
    strToU8(
      `<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${locale}" lang="${locale}"><head><title>${xml(name)}</title><link rel="stylesheet" href="book.css" type="text/css"/></head><body>${body}</body></html>`,
    );
  const files: Zippable = {
    mimetype: [strToU8(type), { level: 0 }],
    'META-INF/container.xml': strToU8(container),
    'book.css': strToU8(style),
  };
  const manifest = [
    '<item id="css" href="book.css" media-type="text/css"/>',
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
  ];
  const spine: string[] = [];
  const links: string[] = [];
  const prev = tr(locale, '上一章', 'Previous', 'Sebelumnya', 'முந்தையது');
  const next = tr(locale, '下一章', 'Next', 'Seterusnya', 'அடுத்தது');
  function navigation(i: number) {
    const current = i + 1,
      total = chapters.length;
    const before = i > 0 ? '<a rel="prev" href="c' + i + '.xhtml">‹ ' + xml(prev) + '</a>' : '';
    const after =
      current < total ? '<a rel="next" href="c' + (current + 1) + '.xhtml">' + xml(next) + ' ›</a>' : '';
    return (
      '<div class="pb-turn">' +
      before +
      '<a class="pb-back" href="nav.xhtml#toc">' +
      xml(contents) +
      '</a>' +
      after +
      '</div><p class="pb-folio">' +
      current +
      ' / ' +
      total +
      '</p>'
    );
  }
  const serializer = new XMLSerializer();
  const inert = document.implementation.createHTMLDocument();
  // Read only selected, static chapters, never the forms, profile objects or reader controls.
  chapters.forEach((node, i) => {
    const chapter = inert.importNode(node, true);
    const name = chapter.dataset.chapter!;
    const id = 'c' + (i + 1);
    const file = id + '.xhtml';
    if (chapter.querySelector('script,style,button,select,input,textarea,iframe,object,audio,video,a'))
      throw Error('Unexpected interactive content');
    for (const img of chapter.querySelectorAll('img')) {
      if (!cover || !img.closest('.pair-cover')) throw Error('Unexpected illustration');
      img.setAttribute('src', 'landscape.jpg');
      img.removeAttribute('height');
      img.removeAttribute('width');
    }
    chapter.querySelectorAll('[tabindex]').forEach((el) => el.removeAttribute('tabindex'));
    chapter.removeAttribute('tabindex');
    const markup = paperColors(serializer.serializeToString(chapter));
    files[file] = xhtml(name, markup + navigation(i));
    links.push(`<li><a href="${file}"><span>${String(i + 1).padStart(2, '0')}</span> ${xml(name)}</a></li>`);
    manifest.push(
      `<item id="${id}" href="${file}" media-type="application/xhtml+xml"${chapter.querySelector('svg') ? ' properties="svg"' : ''}/>`,
    );
    spine.push(`<itemref idref="${id}"/>`);
  });
  files['nav.xhtml'] = xhtml(
    contents,
    `<nav epub:type="toc" id="toc"><h1><small>${xml(title)}</small>${xml(contents)}</h1><ol>${links.join('')}</ol></nav>`,
  );
  spine.splice(cover ? 1 : 0, 0, '<itemref idref="nav"/>');
  if (cover) {
    const images = await bookJacket(cover, locale);
    files['landscape.jpg'] = images.illustration;
    files['jacket.jpg'] = images.portrait;
    manifest.push('<item id="landscape" href="landscape.jpg" media-type="image/jpeg"/>');
    manifest.push('<item id="cover" href="jacket.jpg" media-type="image/jpeg" properties="cover-image"/>');
  }
  files['book.opf'] = strToU8(
    `<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="${locale}"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">urn:uuid:${crypto.randomUUID()}</dc:identifier><dc:title>${xml(title)}</dc:title><dc:language>${locale}</dc:language><meta property="dcterms:modified">${new Date().toISOString().slice(0, 19)}Z</meta></metadata><manifest>${manifest.join('')}</manifest><spine>${spine.join('')}</spine></package>`,
  );
  return new Blob([new Uint8Array(zipSync(files))], { type });
}

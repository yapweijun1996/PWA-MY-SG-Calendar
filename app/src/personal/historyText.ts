import type { Snapshot } from './vault';

// Walk the mounted sheet, including selected book chapters hidden by pagination.
// No HTML, attributes, controls or graphics are stored.
export function historyText(origin: Element, kind: Snapshot['kind']) {
  const pair = kind === 'pair';
  const sheet = origin
    .closest(pair ? '.pair-report' : '.pc-report-content')
    ?.querySelector(pair ? '.pair-sheet' : '.pc-report-sheet');
  if (!sheet) return '';
  const chunks: string[] = [];
  function visit(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      chunks.push((node.textContent ?? '').replace(/\s+/g, ' '));
      return;
    }
    if (
      !(node instanceof Element) ||
      node.matches('button,input,select,textarea,script,style,svg,[hidden],[aria-hidden="true"]')
    )
      return;
    const block = node.matches('article,header,section,footer,div,p,li,dt,dd,tr,h1,h2,h3,h4,h5,h6,br');
    if (block) chunks.push('\n');
    node.childNodes.forEach(visit);
    if (block) chunks.push('\n');
    else if (node.matches('th,td,small,span,strong')) chunks.push(' ');
  }
  visit(sheet);
  return chunks
    .join('')
    .split('\n')
    .map((line) => line.trim().replace(/ +/g, ' '))
    .filter(Boolean)
    .join('\n');
}

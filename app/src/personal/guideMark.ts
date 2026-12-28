import type { GuideStep } from './pairGuideSteps';

// A range over our own text is measured after wrapping. No image, page
// capture, transcript or model-supplied selector is needed.
function markedRange(target: HTMLElement, terms: GuideStep['terms']) {
  const range = document.createRange();
  range.selectNodeContents(target);
  const text = target.firstChild;
  if (text instanceof Text && terms) {
    const start = text.data.indexOf(terms[0]);
    const end = text.data.indexOf(terms[1], start + 1);
    if (start >= 0 && end > start) {
      range.setStart(text, start);
      range.setEnd(text, end + terms[1].length);
    }
  }
  return range;
}

function loop(box: DOMRect) {
  const x = box.left - 5,
    y = box.top - 3,
    w = box.width + 10,
    h = box.height + 6;
  const r = Math.min(h * 0.56, w * 0.4);
  return `M${x + w * 0.64} ${y} Q${x + w - r * 0.3} ${y - 1} ${x + w - r * 0.13} ${y + h * 0.29} Q${x + w + r * 0.45} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h + 1} Q${x - r * 0.1} ${y + h + 1} ${x} ${y + h * 0.43} Q${x} ${y - 2} ${x + r} ${y} L${x + w * 0.72} ${y - 1}`;
}

export function followGuideMark(
  dialog: HTMLDialogElement,
  screen: HTMLElement,
  tray: HTMLElement,
  path: SVGPathElement,
  step: GuideStep,
) {
  const target = screen.querySelector<HTMLElement>('[data-guide-spot="' + step.spot + '"]');
  if (!target) return;
  const nav = dialog.querySelector('.pc-nav');
  const viewport = window.visualViewport;
  const range = markedRange(target, step.terms);
  let frame = 0,
    reposition = true;
  const mark = () => {
    frame = 0;
    const edge = viewport?.offsetTop ?? 0;
    const top = Math.max(edge, nav?.getBoundingClientRect().bottom ?? 0) + 14;
    const bottom = tray.getBoundingClientRect().top - 12;
    const rects = () => Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
    const box = rects()[0];
    if (!box || bottom <= top) {
      path.removeAttribute('d');
      return;
    }
    if (reposition) {
      reposition = false;
      const last = range.getBoundingClientRect();
      const visible = Math.min(bottom - top, last.height);
      if (box.top < top || box.top + visible > bottom) {
        dialog.scrollTop += box.top - top - Math.max(0, (bottom - top - visible) * 0.43);
      }
    }
    const visible = rects().filter((r) => r.top >= top - 5 && r.bottom <= bottom + 5);
    path.setAttribute('d', visible.map(loop).join(' '));
  };
  function redraw() {
    if (!frame) frame = requestAnimationFrame(mark);
  }
  function position() {
    reposition = true;
    const v = window.visualViewport;
    tray.style.bottom =
      Math.max(0, window.innerHeight - (v ? v.offsetTop + v.height : window.innerHeight)) + 'px';
    redraw();
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(position);
  observer?.observe(tray);
  observer?.observe(screen);
  if (nav) observer?.observe(nav);
  dialog.addEventListener('scroll', redraw, { passive: true });
  window.addEventListener('resize', position);
  viewport?.addEventListener('resize', position);
  viewport?.addEventListener('scroll', position);
  document.fonts?.addEventListener?.('loadingdone', position);
  position();
  return () => {
    if (frame) cancelAnimationFrame(frame);
    observer?.disconnect();
    dialog.removeEventListener('scroll', redraw);
    window.removeEventListener('resize', position);
    viewport?.removeEventListener('resize', position);
    viewport?.removeEventListener('scroll', position);
    document.fonts?.removeEventListener?.('loadingdone', position);
  };
}

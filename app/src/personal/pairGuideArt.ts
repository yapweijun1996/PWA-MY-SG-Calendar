// The button and its static illustration do not depend on a rendering context.
const { sin, cos, PI } = Math;
const tau = PI * 2;
type Point = readonly [number, number, number];
type Colors = { accent: string; companion: string; paper: string; light: string };

// A spherical Fibonacci distribution keeps the poles as dense as the equator.
const sphere: Point[] = Array.from({ length: 900 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 900;
  const radius = Math.sqrt(1 - y * y);
  const angle = i * PI * (3 - Math.sqrt(5));
  return [radius * cos(angle), y, radius * sin(angle)];
});

function camera(yaw: number, pitch: number, roll: number) {
  const a = cos(yaw),
    b = sin(yaw),
    c = cos(pitch),
    d = sin(pitch),
    e = cos(roll),
    f = sin(roll);
  return (x: number, y: number, z: number): Point => {
    const u = x * a + z * b,
      v = z * a - x * b,
      w = y * c + v * d,
      depth = v * c - y * d;
    const perspective = 6 / (6 - depth);
    return [(u * e - w * f) * perspective, (u * f + w * e) * perspective, depth];
  };
}

function draw(ctx: CanvasRenderingContext2D, board: boolean, colors: Colors, time: number) {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  // Use a 100-unit wide coordinate system so dots keep their size relative
  // to the control at high pixel densities and across the compact layouts.
  ctx.setTransform(width / 100, 0, 0, width / 100, width / 2, height / 2);
  const dot = (x: number, y: number, r: number, color: string, alpha: number) => {
    ctx.globalAlpha = Math.min(1, Math.max(0, alpha));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  };
  if (board) {
    // Two clouds wound around inclined tori. Depth sorting keeps the front
    // arc of each loop visible at their two crossings.
    const particles = [];
    for (const side of [-1, 1]) {
      const project = camera(0.13 * cos(time * 0.62), 0.69 + 0.11 * sin(time * 0.41 + side), -0.77 * side);
      const color = side === 1 ? colors.companion : colors.accent;
      for (let i = 0; i < 460; i++) {
        const angle = (i * tau) / 460 + time * 0.2 * side;
        const around = i * 2.4 + time * 0.82;
        const tube = 0.12 + 0.056 * sin(i * 7.97);
        const radius = 1 + tube * cos(around);
        const [x, y, z] = project(radius * cos(angle), radius * sin(angle), tube * sin(around));
        particles.push({
          x: x * 27.4 + side * 12.1,
          y: y * 27.4 + side * 2.1,
          z,
          r: 0.84 + 0.34 * cos(i * 19.4) + z * 0.22,
          color,
        });
      }
    }
    particles.sort((a, b) => a.z - b.z);
    for (const { x, y, z, r, color } of particles) {
      dot(x, y, r, color, 0.68 + z * 0.38);
      if (r > 1.1) dot(x - r * 0.24, y - r * 0.28, r * 0.34, colors.light, 0.53);
    }
  } else {
    const project = camera(time * 0.23, 0.38, -0.57);
    for (const [x, y, z] of sphere) {
      const [u, v, depth] = project(x, y, z);
      if (depth < -0.17) continue;
      const edge = Math.min(1, Math.hypot(u, v));
      const glint = 0.45 + 0.55 * Math.abs(sin(15 * v + 3 * u + time));
      dot(35.8 * u, 35.8 * v, 0.48 + 0.17 * cos(94 * v + time), colors.paper, edge ** 3 * glint);
    }
    for (const side of [-1, 1]) {
      const orbit = camera(0.13 * sin(time * 0.25), 1.3 + 0.09 * sin(time * 0.5 + side), 0.45 * side);
      for (let i = 0; i < 300; i++) {
        const a = (i * tau) / 300;
        const [x, y, z] = orbit(cos(a), sin(a), 0);
        const edge = Math.hypot(x, y);
        if (z < 0 && edge < 0.75) continue;
        const alpha = edge < 0.75 ? 0.12 * edge : 0.76;
        dot(48 * x, 48 * y, 0.34, colors.companion, alpha);
      }
      const phase = side === 1 ? time * 0.77 : PI + time * 0.77;
      const [x, y, z] = orbit(cos(phase), sin(phase), 0);
      if ((z > 0 || Math.hypot(x, y) > 0.75) && Math.hypot(x, y) > 0.49) {
        dot(48 * x, 48 * y, 3.6, colors.companion, 0.15);
        dot(48 * x, 48 * y, 1.65, colors.companion, 1);
        dot(48 * x - 0.35, 48 * y - 0.4, 0.69, colors.light, 1);
      }
    }
  }
  ctx.globalAlpha = 1;
}

export function mountGuideArt(button: HTMLButtonElement) {
  const canvas = button.querySelector('canvas');
  if (!canvas || typeof CanvasRenderingContext2D === 'undefined') return;
  let context: CanvasRenderingContext2D | null;
  try {
    context = canvas.getContext('2d');
  } catch {
    return;
  }
  if (!context) return;
  const ctx = context;
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const start = performance.now();
  let visible = typeof IntersectionObserver === 'undefined';
  let lost = false;
  let hovered = false,
    focused = false,
    disposed = false;
  let frame = 0,
    elapsed = 0,
    previous = start;
  let colors: Colors;
  const moving = (now: number) =>
    !media?.matches && (now - start < 3800 || hovered || focused || button.dataset.active === 'true');
  function tick(now: number) {
    if (disposed || lost || document.hidden || !visible || !moving(now)) return;
    if (now - previous >= 1000 / 24) {
      elapsed += Math.min(0.1, (now - previous) / 1000);
      previous = now;
      draw(ctx, button.dataset.board === 'true', colors, elapsed);
    }
    frame = requestAnimationFrame(tick);
  }
  const refresh = () => {
    if (disposed) return;
    cancelAnimationFrame(frame);
    if (lost || !visible || document.hidden) return;
    const scale = Math.min(2.5, window.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (!width || !height) return;
    const style = getComputedStyle(button);
    const token = (key: string) => style.getPropertyValue(key).trim();
    colors = {
      accent: token('--pc-ink'),
      companion: token('--secondary'),
      paper: token('--pc-paper'),
      light: token('--pc-ivory'),
    };
    if (Object.values(colors).some((c) => !c)) return;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    previous = performance.now();
    draw(ctx, button.dataset.board === 'true', colors, media?.matches ? 0 : elapsed);
    canvas.dataset.painted = '';
    if (moving(previous)) frame = requestAnimationFrame(tick);
  };
  const intersection =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          refresh();
        });
  const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(refresh);
  const changes = new MutationObserver(refresh);
  changes.observe(button, { attributes: true, attributeFilter: ['data-active', 'data-board', 'lang'] });
  const chart = button.closest('dialog.pc');
  if (chart)
    changes.observe(chart, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-palette', 'data-density'],
    });
  const hover = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    hovered = event.type === 'pointerenter';
    refresh();
  };
  const contextChange = (event: Event) => {
    lost = event.type === 'contextlost';
    if (lost) delete canvas.dataset.painted;
    refresh();
  };
  const focus = (event: FocusEvent) => {
    focused = event.type === 'focus' && button.matches(':focus-visible');
    refresh();
  };
  intersection?.observe(canvas);
  size?.observe(canvas);
  canvas.addEventListener('contextlost', contextChange);
  canvas.addEventListener('contextrestored', contextChange);
  button.addEventListener('pointerenter', hover);
  button.addEventListener('pointerleave', hover);
  button.addEventListener('focus', focus);
  button.addEventListener('blur', focus);
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('resize', refresh);
  media?.addEventListener?.('change', refresh);
  refresh();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    changes.disconnect();
    intersection?.disconnect();
    size?.disconnect();
    canvas.removeEventListener('contextlost', contextChange);
    canvas.removeEventListener('contextrestored', contextChange);
    button.removeEventListener('pointerenter', hover);
    button.removeEventListener('pointerleave', hover);
    button.removeEventListener('focus', focus);
    button.removeEventListener('blur', focus);
    document.removeEventListener('visibilitychange', refresh);
    window.removeEventListener('resize', refresh);
    media?.removeEventListener?.('change', refresh);
  };
}

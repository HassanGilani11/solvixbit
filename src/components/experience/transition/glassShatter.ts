/**
 * Glass shatter — a restrained 2D-canvas transition.
 *
 * Takes a snapshot of ONE element (an image frame, never the whole page),
 * cuts it into ~12–24 jittered triangles and lets them fall back and fade,
 * while the destination is already rendered underneath. No WebGL, no
 * full-screen simulation; the overlay is removed as soon as it finishes or
 * the visitor presses Escape/clicks.
 */

type Shard = {
  pts: [number, number][];
  cx: number;
  cy: number;
  vx: number;
  vy: number;
  rot: number;
  delay: number;
};

export type ShatterOptions = {
  /** Number of grid cells across; triangles = cols * rows * 2. */
  cols?: number;
  rows?: number;
  duration?: number; // ms
  /** Impact point, 0..1 within the element. */
  origin?: { x: number; y: number };
};

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const iw = img.naturalWidth || w;
  const ih = img.naturalHeight || h;
  const s = Math.max(w / iw, h / ih);
  const dw = iw * s;
  const dh = ih * s;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/**
 * Plays the shatter over `frame`, using `img` (already loaded) as the outgoing picture.
 * Resolves when done. Call `swap()` is up to the caller: do it BEFORE calling this so the
 * destination is visible underneath from the first shard frame.
 */
export function playShatter(frame: HTMLElement, img: HTMLImageElement, opts: ShatterOptions = {}): Promise<void> {
  const { cols = 4, rows = 3, duration = 720, origin = { x: 0.5, y: 0.45 } } = opts;
  const rect = frame.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (!w || !h || !img.complete) return Promise.resolve();

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  // Snapshot of the outgoing image.
  const snap = document.createElement('canvas');
  snap.width = w * dpr;
  snap.height = h * dpr;
  const sctx = snap.getContext('2d')!;
  sctx.scale(dpr, dpr);
  try {
    drawCover(sctx, img, w, h);
  } catch {
    return Promise.resolve(); // tainted or not decodable: skip the effect
  }

  // Overlay.
  const canvas = document.createElement('canvas');
  canvas.className = 'sx-shatter';
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.setAttribute('aria-hidden', 'true');
  frame.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;

  // Jittered grid -> triangles.
  const rand = seeded(Math.floor(Math.random() * 1e6));
  const P: [number, number][][] = [];
  for (let r = 0; r <= rows; r++) {
    P[r] = [];
    for (let c = 0; c <= cols; c++) {
      const edgeX = c === 0 || c === cols;
      const edgeY = r === 0 || r === rows;
      const jx = edgeX ? 0 : (rand() - 0.5) * (w / cols) * 0.7;
      const jy = edgeY ? 0 : (rand() - 0.5) * (h / rows) * 0.7;
      P[r][c] = [(c / cols) * w + jx, (r / rows) * h + jy];
    }
  }
  const ox = origin.x * w;
  const oy = origin.y * h;
  const maxD = Math.hypot(w, h);
  const shards: Shard[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = P[r][c], b = P[r][c + 1], d = P[r + 1][c], e = P[r + 1][c + 1];
      const tris: [number, number][][] = rand() > 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
      tris.forEach((pts) => {
        const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
        const cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
        const dx = cx - ox;
        const dy = cy - oy;
        const dist = Math.hypot(dx, dy) || 1;
        const push = 0.12 + rand() * 0.14;
        shards.push({
          pts: pts as [number, number][],
          cx,
          cy,
          vx: (dx / dist) * w * push,
          vy: (dy / dist) * h * push,
          rot: (rand() - 0.5) * 0.6,
          delay: (dist / maxD) * 0.35, // shards nearest the impact leave first
        });
      });
    }
  }

  let raf = 0;
  let resolveFn: () => void = () => {};
  const done = new Promise<void>((res) => (resolveFn = res));
  const finish = () => {
    cancelAnimationFrame(raf);
    canvas.remove();
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', finish);
    resolveFn();
  };
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish();
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', finish);

  const t0 = performance.now();
  const ease = (t: number) => t * t * (3 - 2 * t);
  const tick = (now: number) => {
    const T = Math.min(1, (now - t0) / duration);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const s of shards) {
      const t = Math.min(1, Math.max(0, (T - s.delay) / (1 - s.delay)));
      if (t >= 1) continue;
      const k = ease(t);
      const scale = 1 - 0.18 * k; // falling back into depth
      const alpha = 1 - k;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.cx + s.vx * k, s.cy + s.vy * k + 40 * k * k);
      ctx.rotate(s.rot * k);
      ctx.scale(scale, scale);
      ctx.translate(-s.cx, -s.cy);
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      ctx.lineTo(s.pts[1][0], s.pts[1][1]);
      ctx.lineTo(s.pts[2][0], s.pts[2][1]);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(snap, 0, 0, w, h);
      // Thin glass edge catching the light.
      ctx.strokeStyle = `rgba(160, 190, 255, ${0.35 * alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
    if (T < 1) raf = requestAnimationFrame(tick);
    else finish();
  };
  raf = requestAnimationFrame(tick);
  return done;
}

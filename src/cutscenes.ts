// ─── Unique ult cutscenes ───────────────────────────────────────────────────
// Each class can have its own short scene: art behind the character, art in front, and control over how
// the character itself is framed (zoom, offset, tilt, tint, fade). Classes without a scene keep the shared
// motif. Timeline: k runs 0 → 1 over the cutscene; the shared strike flash lands at STRIKE (0.48).
// The title block sits on the right (from 0.57 W), so scene art stays mostly in the left half.
import { drawProp } from "./sprites";

export interface CharFrame { dx?: number; dy?: number; scale?: number; alpha?: number; rot?: number; filter?: string; clip?: [number, number]; hide?: boolean }

export interface SceneCtx {
  ctx: CanvasRenderingContext2D;
  W: number; H: number;
  /** 0 → 1 over the cutscene. */
  k: number;
  /** Seconds since the game started (for flicker / wobble). */
  t: number;
  /** Class accent hue. */
  hue: number;
  /** Where the character stands and the scene's unit size (the body is ~46 units tall, head ~33 above cy). */
  cx: number; cy: number; S: number;
  /** Fixed for this cutscene: use it for anything random-looking. */
  seed: number;
  /** Draw a prop from art/props, `size` px, pivot (ax, ay) in 0..1 of its box. */
  prop: (key: string, x: number, y: number, size: number, rot?: number, ax?: number, ay?: number, alpha?: number) => void;
  /** Draw the class character (an extra copy, a tinted ghost, a clipped slice…). */
  drawCharacter: (o: CharFrame) => void;
}

export interface Scene {
  /** Behind the character (replaces the shared motif). */
  back?: (c: SceneCtx) => void;
  /** In front of the character. */
  front?: (c: SceneCtx) => void;
  /** How the main character is framed at k. */
  frame?: (c: SceneCtx) => CharFrame;
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** 0 → 1 as k goes from a to b. */
export const span = (k: number, a: number, b: number) => clamp01((k - a) / (b - a));
export const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
export const easeIn = (v: number) => v * v * v;
const TAU = Math.PI * 2;
/** Deterministic 0..1 noise. */
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const JP = `"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`;

/** Soft smoke puffs (seeded so they don't shimmer). */
function smoke(ctx: CanvasRenderingContext2D, x: number, y: number, R: number, grow: number, alpha: number, seed = 1, n = 18, shade = 70, hue = 220, sat = 6) {
  for (let i = 0; i < n; i++) {
    const a = rnd(i + seed) * TAU, d = R * (0.25 + 0.75 * rnd(i * 3 + seed)) * grow;
    const r = R * (0.25 + 0.2 * rnd(i * 7 + seed)) * (0.6 + grow * 0.6);
    ctx.fillStyle = `hsla(${hue}, ${sat}%, ${shade - (i % 4) * 8}%, ${alpha * (0.55 + 0.4 * rnd(i * 5 + seed))})`;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r, 0, TAU); ctx.fill();
  }
}
/** Expanding rings (a sound, a drum hit, a stomp). */
function rings(ctx: CanvasRenderingContext2D, x: number, y: number, p: number, R: number, color: (a: number) => string, n = 3, flat = 1) {
  for (let i = 0; i < n; i++) {
    const q = p - i * 0.18; if (q <= 0 || q >= 1) continue;
    ctx.strokeStyle = color(1 - q); ctx.lineWidth = 3 + 4 * (1 - q);
    ctx.beginPath(); ctx.ellipse(x, y, R * q, R * q * flat, 0, 0, TAU); ctx.stroke();
  }
}
/** A jagged lightning bolt from (x0, y0) to (x1, y1). */
function bolt(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, seed: number, w: number, alpha: number) {
  const pts: [number, number][] = [[x0, y0]];
  for (let i = 1; i < 9; i++) { const s = i / 9; pts.push([x0 + (x1 - x0) * s + (rnd(seed + i) - 0.5) * w * 6, y0 + (y1 - y0) * s]); }
  pts.push([x1, y1]);
  for (const [lw, col] of [[w * 3, `hsla(205, 100%, 70%, ${alpha * 0.4})`], [w, `hsla(200, 100%, 96%, ${alpha})`]] as const) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "round";
    ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  }
}
/** A big kanji stamp with an outline. */
function kanji(ctx: CanvasRenderingContext2D, ch: string, x: number, y: number, size: number, fill: string, alpha: number, rot = 0) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `900 ${size}px ${JP}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(ch, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(ch, 0, 0);
  ctx.restore();
}
/** Glowing eyes (two ellipses) at a head position. */
function eyes(ctx: CanvasRenderingContext2D, x: number, y: number, S: number, a: number, t: number, hue = 0) {
  if (a <= 0) return;
  const blink = Math.sin(t * 3) > 0.96 ? 0.15 : 1;
  for (const sx of [-1, 1]) {
    const ex = x + sx * 4.5 * S;
    const g = ctx.createRadialGradient(ex, y, 0, ex, y, 9 * S);
    g.addColorStop(0, `hsla(${hue}, 100%, 70%, ${0.9 * a})`); g.addColorStop(1, `hsla(${hue}, 100%, 50%, 0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, y, 9 * S, 0, TAU); ctx.fill();
    ctx.fillStyle = `hsla(${hue + 40}, 100%, 92%, ${a})`;
    ctx.beginPath(); ctx.ellipse(ex, y, 2.6 * S, 1.1 * S * blink, sx * -0.15, 0, TAU); ctx.fill();
  }
}
/** Stroke a polyline, revealed 0 → 1 along its length. */
function revealPath(ctx: CanvasRenderingContext2D, pts: [number, number][], p: number) {
  if (p <= 0 || pts.length < 2) return;
  let total = 0; const seg: number[] = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let left = total * clamp01(p);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const d = seg[i - 1], u = Math.min(1, left / d);
    ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u);
    left -= d;
  }
  ctx.stroke();
}
/** Mouth / face point of the character for a given frame scale (scaled about the feet). */
const faceY = (cy: number, S: number, scale = 1) => cy + 13 * S - 41 * S * scale;

export const SCENES: Record<string, Scene> = {
  // ── Shinobi — Shadow Step: close-up on the mask, a kunai flicked at the camera, a puff of smoke,
  // and only two glowing eyes left behind.
  shinobi: {
    frame: ({ k, S }) => {
      const zoom = 1 + 1.6 * easeOut(span(k, 0, 0.26)) - 1.6 * easeOut(span(k, 0.26, 0.38));
      return { scale: zoom, dy: 25 * S * (zoom - 1), alpha: 1 - span(k, 0.5, 0.58) };
    },
    back: ({ ctx, W, H, k }) => {
      ctx.fillStyle = `rgba(8, 10, 22, ${0.55 * span(k, 0, 0.1)})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "hsla(210, 30%, 88%, 0.8)";
      ctx.beginPath(); ctx.arc(W * 0.78, H * 0.24, H * 0.07, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(8, 10, 22, 1)";
      ctx.beginPath(); ctx.arc(W * 0.78 + H * 0.025, H * 0.235, H * 0.065, 0, TAU); ctx.fill();
    },
    front: ({ ctx, W, H, k, cx, cy, S, t, prop, seed }) => {
      const fly = span(k, 0.33, 0.48);
      if (fly > 0 && fly < 1) {
        const x = cx + 14 * S + (W * 0.5 - cx - 14 * S) * easeIn(fly), y = cy - 22 * S + (H * 0.5 - cy + 22 * S) * easeIn(fly);
        prop("kunai1", x, y, 12 * S + easeIn(fly) * H * 1.4, fly * 9, 0.5, 0.5);
      }
      const puff = span(k, 0.48, 0.7);
      if (puff > 0) smoke(ctx, cx, cy - 18 * S, 30 * S, easeOut(puff), 1 - span(k, 0.78, 0.95), seed, 22);
      eyes(ctx, cx, cy - 26 * S, S, span(k, 0.56, 0.64) * (1 - span(k, 0.9, 0.98)), t, 0);
    },
  },

  // ── Ronin — Crimson Debt: the blade drawn across the palm; blood drips into three red seals.
  ronin: {
    frame: ({ k, S }) => ({ scale: 1 + 0.35 * easeOut(span(k, 0, 0.25)) - 0.35 * span(k, 0.4, 0.55), dy: 8 * S * (span(k, 0, 0.25) - span(k, 0.4, 0.55)) }),
    back: ({ ctx, W, H, k }) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(30, 2, 4, ${0.7 * span(k, 0, 0.15)})`); g.addColorStop(1, `rgba(80, 6, 8, ${0.6 * span(k, 0, 0.15)})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    },
    front: ({ ctx, k, cx, cy, S }) => {
      const hx = cx + 12 * S, hy = cy - 14 * S;   // the open palm
      const cut = span(k, 0.14, 0.24);
      if (cut > 0) {   // the blade line across the palm
        ctx.strokeStyle = `hsla(0, 90%, 55%, ${1 - span(k, 0.6, 0.8)})`; ctx.lineWidth = 2.2 * S; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(hx - 6 * S, hy - 2 * S); ctx.lineTo(hx - 6 * S + 12 * S * cut, hy + 2 * S * cut); ctx.stroke();
      }
      const seals = [[cx + 30 * S, cy + 9 * S], [cx + 50 * S, cy + 4 * S], [cx + 70 * S, cy + 11 * S]];
      seals.forEach(([sx, sy], i) => {
        const d = span(k, 0.24 + i * 0.08, 0.36 + i * 0.08);   // a drop falls…
        if (d > 0 && d < 1) {
          const x = hx + (sx - hx) * d, y = hy + (sy - hy) * d - Math.sin(d * Math.PI) * 18 * S;
          ctx.fillStyle = "hsl(0, 85%, 42%)"; ctx.beginPath(); ctx.ellipse(x, y, 1.8 * S, 2.6 * S, 0, 0, TAU); ctx.fill();
        }
        const st = span(k, 0.36 + i * 0.08, 0.42 + i * 0.08);   // …and stamps a debt seal
        if (st > 0) {
          const sc = 1 + (1 - easeOut(st)) * 0.8, r = 8 * S * sc;
          ctx.save(); ctx.globalAlpha *= 1 - span(k, 0.88, 1);
          ctx.fillStyle = "hsla(0, 80%, 40%, 0.9)"; ctx.strokeStyle = "hsl(0, 85%, 55%)"; ctx.lineWidth = 1.5 * S;
          ctx.beginPath(); ctx.rect(sx - r, sy - r, r * 2, r * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
          kanji(ctx, "債", sx, sy, 12 * S * sc, "hsl(40, 90%, 88%)", 1 - span(k, 0.88, 1));
        }
      });
    },
  },

  // ── Yamabushi — Mountain's Endurance: a conch shell blown as a mountain rises behind.
  yamabushi: {
    back: ({ ctx, W, H, k, cy, S, hue }) => {
      const rise = easeOut(span(k, 0.05, 0.5)), base = cy + 14 * S;
      for (const [layer, col, amp] of [[0, "hsla(150, 20%, 22%, 0.9)", 1], [1, "hsla(150, 22%, 14%, 0.95)", 0.7]] as const) {
        const lift = (1 - rise) * H * 0.35 + layer * 10 * S;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(0, base);
        const peaks = [[0.05, 0.3], [0.22, 0.75], [0.38, 0.45], [0.55, 0.95], [0.72, 0.5], [0.9, 0.7], [1.05, 0.35]];
        for (const [px, ph] of peaks) ctx.lineTo(W * px, base - H * 0.62 * ph * amp + lift);
        ctx.lineTo(W, base); ctx.closePath(); ctx.fill();
      }
      // snow caps catch the light on the tallest peak
      ctx.fillStyle = `hsla(${hue}, 40%, 92%, ${0.7 * rise})`;
      const lift = (1 - rise) * H * 0.35, tx = W * 0.55, ty = cy + 14 * S - H * 0.62 * 0.95 + lift;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - W * 0.03, ty + H * 0.06); ctx.lineTo(tx + W * 0.025, ty + H * 0.055); ctx.closePath(); ctx.fill();
    },
    front: ({ ctx, k, cx, cy, S, prop }) => {
      const up = easeOut(span(k, 0.08, 0.2));
      const mx = cx + 9 * S, my = faceY(cy, S) + 4 * S;
      prop("conch", mx + 6 * S, my + (1 - up) * 14 * S, 16 * S, -0.35, 0.25, 0.5, up);
      const blow = span(k, 0.22, 0.85);
      if (blow > 0) rings(ctx, mx + 16 * S, my - 2 * S, (blow * 2.2) % 1, 60 * S, (a) => `hsla(45, 80%, 85%, ${a * 0.6})`, 3, 0.8);
    },
  },

  // ── Arashi — Storm of Heaven: the bow drawn straight up, clouds roll in, lightning lights the archer.
  arashi: {
    frame: ({ k }) => ({ filter: k > 0.47 && k < 0.53 ? "brightness(2.2)" : undefined }),
    back: ({ ctx, W, H, k, seed, cx, cy, S }) => {
      const roll = easeOut(span(k, 0, 0.4));
      for (let i = 0; i < 9; i++) {   // heavy clouds sliding in from the top
        const x = W * (rnd(seed + i) * 1.1 - 0.05), y = -H * 0.15 + roll * H * (0.3 + rnd(seed + i * 2) * 0.12);   // below the letterbox
        ctx.fillStyle = `hsla(215, 18%, ${30 + i % 3 * 7}%, 0.95)`;
        ctx.beginPath(); ctx.ellipse(x, y, W * (0.16 + rnd(seed + i * 3) * 0.1), H * 0.16, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = `hsla(215, 25%, ${45 + i % 2 * 8}%, 0.5)`;   // lit rims
        ctx.beginPath(); ctx.ellipse(x, y + H * 0.06, W * (0.12 + rnd(seed + i * 3) * 0.08), H * 0.05, 0, 0, TAU); ctx.fill();
      }
      const strike = span(k, 0.44, 0.48) * (1 - span(k, 0.55, 0.62));
      if (strike > 0) bolt(ctx, cx + 20 * S, 0, cx + 6 * S, cy - 50 * S, seed, 3 * S, strike);
    },
    front: ({ ctx, W, H, k, seed }) => {
      const rain = span(k, 0.5, 0.6);
      if (rain <= 0) return;
      ctx.strokeStyle = `hsla(210, 40%, 80%, ${0.45 * rain})`; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 70; i++) {
        const x = rnd(seed + i) * W, y = ((rnd(seed + i * 9) + k * 3) % 1) * H;
        ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 16);
      }
      ctx.stroke();
    },
  },

  // ── Hatamoto — Shogun's Decree: the banner unfurls with the clan crest as war drums hit.
  hatamoto: {
    frame: ({ k, S }) => {   // each drum hit jolts the frame
      const hits = [0.12, 0.27, 0.42].reduce((a, h) => a + Math.max(0, 1 - Math.abs(k - h) / 0.03), 0);
      return { dy: -hits * 1.5 * S };
    },
    back: ({ ctx, k, cx, cy, S, t, hue }) => {
      const px = cx + 18 * S, top = cy - 78 * S, bot = cy + 12 * S;
      ctx.strokeStyle = "hsl(30, 40%, 22%)"; ctx.lineWidth = 2.5 * S;
      ctx.beginPath(); ctx.moveTo(px, bot); ctx.lineTo(px, top); ctx.lineTo(px + 26 * S, top); ctx.stroke();
      const un = easeOut(span(k, 0.08, 0.42)), h = 56 * S * un;
      if (h > 1) {   // the cloth drops from the crossbar, rippling
        ctx.fillStyle = `hsl(${hue}, 70%, 38%)`;
        ctx.beginPath(); ctx.moveTo(px + 1, top);
        ctx.lineTo(px + 25 * S, top);
        for (let i = 0; i <= 8; i++) { const yy = top + h * i / 8; ctx.lineTo(px + 25 * S + Math.sin(t * 6 + i) * 1.5 * S, yy); }
        ctx.lineTo(px + 1, top + h); ctx.closePath(); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.rect(px, top, 26 * S, h); ctx.clip();
        ctx.strokeStyle = "hsl(45, 90%, 62%)"; ctx.lineWidth = 1.6 * S;
        ctx.beginPath(); ctx.arc(px + 13 * S, top + 18 * S, 8 * S, 0, TAU); ctx.stroke();
        kanji(ctx, "令", px + 13 * S, top + 18 * S, 11 * S, "hsl(45, 90%, 70%)", 1);
        ctx.restore();
      }
    },
    front: ({ ctx, k, cx, cy, S, prop }) => {
      const dx = cx - 30 * S, dy = cy + 2 * S;
      let flash = 0;
      for (const h of [0.12, 0.27, 0.42]) {
        const p = span(k, h, h + 0.22);
        if (p > 0 && p < 1) rings(ctx, dx, dy, p, 45 * S, (a) => `hsla(30, 80%, 70%, ${a * 0.7})`, 1, 0.45);
        flash = Math.max(flash, 1 - Math.abs(k - h) / 0.04);
      }
      prop("taiko", dx, dy, 24 * S, 0, 0.5, 0.6);
      if (flash > 0) { ctx.fillStyle = `hsla(40, 100%, 90%, ${flash * 0.5})`; ctx.beginPath(); ctx.arc(dx, dy - 6 * S, 9 * S, 0, TAU); ctx.fill(); }
    },
  },

  // ── Kunoichi — Phantom Dance: a fan opens over half her face; three silhouettes step out in different
  // colours, and they (and she) glitch from moving so fast.
  kunoichi: {
    frame: ({ k, t, S }) => {
      const g = k > 0.25 && k < 0.75 && Math.sin(t * 37) > 0.55;
      return { dx: g ? (Math.sin(t * 91) * 3 * S) : 0, filter: g ? "contrast(1.4) saturate(1.6)" : undefined };
    },
    back: ({ ctx, W, H, k, seed }) => {   // falling petals
      for (let i = 0; i < 26; i++) {
        const x = (rnd(seed + i) * W * 0.7 + k * 60) % W, y = ((rnd(seed + i * 4) + k * 0.8) % 1) * H;
        ctx.fillStyle = `hsla(${330 + rnd(i) * 20}, 70%, 80%, 0.6)`;
        ctx.beginPath(); ctx.ellipse(x, y, 4, 2, k * 6 + i, 0, TAU); ctx.fill();
      }
    },
    front: ({ ctx, k, cx, cy, S, t, prop, drawCharacter, seed }) => {
      // three coloured copies step out to the sides and flicker between slices
      const out = easeOut(span(k, 0.22, 0.42)) * (1 - span(k, 0.78, 0.92));
      const tints = ["hue-rotate(280deg) saturate(2) brightness(1.2)", "hue-rotate(160deg) saturate(2) brightness(1.2)", "hue-rotate(40deg) saturate(2.4) brightness(1.3)"];
      const offs = [-30, 30, 58];
      if (out > 0) tints.forEach((tint, i) => {
        const dx = offs[i] * S * out;
        const top = cy - 40 * S, h = 56 * S;
        for (let b = 0; b < 4; b++) {   // glitch: horizontal slices jump sideways now and then
          const jump = Math.sin(t * 29 + i * 7 + b * 3 + seed) > 0.7 ? (rnd(Math.floor(t * 20) + b + i * 9) - 0.5) * 8 * S : 0;
          drawCharacter({ dx: dx + jump, alpha: 0.55 * out, filter: tint, clip: [top + h * b / 4, top + h * (b + 1) / 4] });
        }
      });
      // the fan opens over the lower half of her face
      const fo = easeOut(span(k, 0.04, 0.2)) * (1 - span(k, 0.85, 0.97));
      if (fo > 0) {
        ctx.save(); ctx.translate(cx + 7 * S, cy - 11 * S); ctx.scale(0.3 + 0.7 * fo, 1);
        prop("fan", 0, 0, 17 * S, 0.15, 0.5, 0.8, fo);
        ctx.restore();
      }
      // a colour-split echo of her that flickers on the glitch beats
      if (k > 0.25 && k < 0.75 && Math.sin(t * 37) > 0.55) {
        drawCharacter({ dx: -2.5 * S, alpha: 0.35, filter: "sepia(1) saturate(6) hue-rotate(-40deg)" });
        drawCharacter({ dx: 2.5 * S, alpha: 0.35, filter: "sepia(1) saturate(6) hue-rotate(150deg)" });
      }
    },
  },

  // ── Kagebushi — Shadow Consume: a pool of darkness spreads from the feet and swallows the body;
  // red eyes open in it.
  kagebushi: {
    back: ({ ctx, W, H, k }) => { ctx.fillStyle = `rgba(4, 2, 10, ${0.6 * span(k, 0, 0.2)})`; ctx.fillRect(0, 0, W, H); },
    front: ({ ctx, k, cx, cy, S, t }) => {
      const fy = cy + 13 * S;
      const pool = easeOut(span(k, 0.02, 0.3));
      if (pool > 0) {
        ctx.fillStyle = "rgba(6, 3, 14, 0.95)";
        ctx.beginPath(); ctx.ellipse(cx, fy, 40 * S * pool, 9 * S * pool, 0, 0, TAU); ctx.fill();
      }
      const swallow = easeIn(span(k, 0.28, 0.56));
      if (swallow > 0) {   // darkness climbs the body with grasping tendrils along its edge
        const top = fy - 52 * S * swallow;
        ctx.fillStyle = "rgba(6, 3, 14, 0.97)";
        ctx.beginPath(); ctx.moveTo(cx - 22 * S, fy);
        for (let i = 0; i <= 10; i++) {
          const x = cx - 22 * S + 44 * S * i / 10;
          ctx.lineTo(x, top + Math.sin(t * 7 + i * 1.7) * 3 * S - (i % 2) * 5 * S * swallow);
        }
        ctx.lineTo(cx + 22 * S, fy); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 5; i++) {   // tendrils licking upward
          const x = cx - 16 * S + i * 8 * S, len = (8 + 6 * Math.sin(t * 5 + i)) * S * swallow;
          ctx.strokeStyle = "rgba(6, 3, 14, 0.9)"; ctx.lineWidth = 2.5 * S; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(x, top + 2 * S); ctx.quadraticCurveTo(x + Math.sin(t * 4 + i) * 6 * S, top - len * 0.6, x + Math.sin(t * 3 + i) * 4 * S, top - len); ctx.stroke();
        }
      }
      eyes(ctx, cx + 1 * S, cy - 26 * S, S, span(k, 0.58, 0.66) * (1 - span(k, 0.92, 1)), t, 355);
    },
  },

  // ── Raijin — Heaven's Drum: a ring of taiko drums appears behind and is struck one by one.
  raijin: {
    back: ({ ctx, k, cx, cy, S, prop, seed }) => {
      const N = 6, appear = easeOut(span(k, 0, 0.18));
      for (let i = 0; i < N; i++) {
        const a = Math.PI * (1.05 + 0.9 * i / (N - 1)), x = cx + Math.cos(a) * 40 * S, y = cy - 26 * S + Math.sin(a) * 34 * S;
        const hit = 0.16 + i * 0.055, h = 1 - Math.abs(k - hit) / 0.035;
        prop("taiko", x, y, 18 * S * appear * (1 + Math.max(0, h) * 0.15), 0, 0.5, 0.5, appear);
        if (h > 0) {
          ctx.fillStyle = `hsla(200, 100%, 85%, ${h * 0.8})`; ctx.beginPath(); ctx.arc(x, y, 10 * S, 0, TAU); ctx.fill();
          bolt(ctx, x, y, cx + 2 * S, cy - 22 * S, seed + i * 13, 1.6 * S, h);
        }
      }
    },
    front: ({ ctx, k, cx, cy, S, seed, t }) => {
      const charge = span(k, 0.48, 0.6) * (1 - span(k, 0.9, 1));
      if (charge > 0) for (let i = 0; i < 3; i++) {
        const a = t * 9 + i * 2.1;
        bolt(ctx, cx + Math.cos(a) * 14 * S, cy - 20 * S + Math.sin(a) * 18 * S, cx + Math.cos(a + 1) * 16 * S, cy - 20 * S + Math.sin(a + 1) * 20 * S, seed + Math.floor(t * 20) + i, 1.2 * S, charge);
      }
    },
  },

  // ── Yuki-onna — Eternal Winter: she breathes frost across the screen; her kimono turns to ice.
  yukionna: {
    back: ({ ctx, W, H, k }) => { ctx.fillStyle = `hsla(205, 60%, 20%, ${0.5 * span(k, 0, 0.15)})`; ctx.fillRect(0, 0, W, H); },
    front: ({ ctx, W, k, cx, cy, S, seed, drawCharacter, prop }) => {
      const ice = easeOut(span(k, 0.38, 0.62));
      if (ice > 0) drawCharacter({ alpha: ice * 0.85, filter: "grayscale(1) sepia(1) hue-rotate(160deg) saturate(2.5) brightness(1.5)" });
      const breath = span(k, 0.12, 0.7);
      if (breath > 0) {   // a cone of frost rolling out of her mouth and across the screen
        const mx = cx + 8 * S, my = faceY(cy, S) + 5 * S;
        for (let i = 0; i < 90; i++) {
          const life = ((rnd(seed + i) + breath * 1.6) % 1), d = life * W * 0.75 * breath;
          const spread = (rnd(seed + i * 7) - 0.5) * d * 0.45;
          ctx.fillStyle = `hsla(195, 80%, ${85 + rnd(i) * 15}%, ${(1 - life) * 0.8 * (1 - span(k, 0.85, 1))})`;
          ctx.beginPath(); ctx.arc(mx + d, my + spread, (1 + life * 3) * S * 0.6, 0, TAU); ctx.fill();
        }
      }
      const shards = span(k, 0.45, 0.65) * (1 - span(k, 0.9, 1));
      if (shards > 0) for (let i = 0; i < 5; i++) prop("icecrystal", cx - 18 * S + i * 9 * S, cy + 12 * S, (8 + rnd(seed + i) * 6) * S * easeOut(shards), (rnd(i) - 0.5) * 0.6, 0.5, 1, shards);
    },
  },

  // ── Sohei — Prayer Wheel: a bronze prayer wheel spins while its sutra lights up, glyph by glyph.
  sohei: {
    back: ({ ctx, k, cx, cy, S, t, prop }) => {
      const wx = cx + 26 * S, wy = cy - 30 * S, appear = easeOut(span(k, 0, 0.18));
      prop("prayerwheel", wx, wy, 46 * S * appear, Math.sin(t * 2) * 0.08, 0.5, 0.5, appear);
      const SUTRA = "観自在菩薩行深般若波羅蜜多時";
      const lit = span(k, 0.15, 0.7) * SUTRA.length, spin = t * 1.8;
      for (let i = 0; i < SUTRA.length; i++) {   // the sutra circles the wheel; each glyph lights up in turn
        const a = spin + (i / SUTRA.length) * TAU, x = wx + Math.cos(a) * 30 * S, y = wy + Math.sin(a) * 30 * S * 0.9;
        const on = clamp01(lit - i);
        kanji(ctx, SUTRA[i], x, y, 7 * S, on > 0 ? `hsl(45, 100%, ${55 + on * 30}%)` : "hsl(30, 25%, 40%)", appear * (0.5 + 0.5 * on));
      }
    },
  },

  // ── Kappa — Tidal Surge: the kappa bows, the water in its head dish spills and becomes a river.
  kappa: {
    frame: ({ k }) => ({ rot: 0.7 * easeOut(span(k, 0.08, 0.28)) * (1 - easeOut(span(k, 0.5, 0.65))) }),
    front: ({ ctx, W, H, k, cx, cy, S, t }) => {
      const spill = span(k, 0.22, 0.5);
      const fy = cy + 13 * S;
      if (spill > 0 && k < 0.6) {   // a stream pouring off the bowed head down to the ground
        const hx = cx + 20 * S, hy = cy - 16 * S;
        ctx.strokeStyle = "hsla(195, 85%, 60%, 0.9)"; ctx.lineWidth = 4 * S; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + 8 * S, hy + 10 * S, hx + 9 * S, hy + (fy - hy) * Math.min(1, spill * 2)); ctx.stroke();
      }
      const river = easeOut(span(k, 0.35, 0.75));
      if (river > 0) {   // the river widens and rolls across the bottom of the screen
        const x0 = cx + 20 * S, x1 = x0 + (W - x0) * river, top = fy - 6 * S - 12 * S * river;
        const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, "hsla(190, 80%, 55%, 0.9)"); g.addColorStop(1, "hsla(210, 80%, 25%, 0.95)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(x0, H);
        for (let x = x0; x <= x1; x += 6 * S) ctx.lineTo(x, top + Math.sin(x * 0.05 + t * 6) * 3 * S);
        ctx.lineTo(x1, H); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "hsla(190, 90%, 92%, 0.8)"; ctx.lineWidth = 1.5 * S;   // foam line
        ctx.beginPath();
        for (let x = x0; x <= x1; x += 6 * S) { const y = top + Math.sin(x * 0.05 + t * 6) * 3 * S; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
      }
    },
  },

  // ── Kabuki — Grand Finale: the striped curtain pulls open, wooden clappers crack, a mie pose.
  kabuki: {
    frame: ({ k, S }) => {
      const mie = easeOut(span(k, 0.45, 0.6)) * (1 - span(k, 0.88, 1));
      return { scale: 1 + 0.6 * mie, dy: 25 * S * 0.6 * mie };
    },
    back: ({ ctx, W, H, k, cx, cy, S }) => {
      ctx.fillStyle = `rgba(10, 6, 4, ${0.6 * span(k, 0, 0.1)})`; ctx.fillRect(0, 0, W, H);
      const on = span(k, 0.3, 0.4);
      if (on > 0) {   // the spotlight
        const g = ctx.createRadialGradient(cx, cy - 10 * S, 0, cx, cy - 10 * S, 70 * S);
        g.addColorStop(0, `hsla(45, 100%, 85%, ${0.45 * on})`); g.addColorStop(1, "hsla(45, 100%, 60%, 0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy - 10 * S, 70 * S, 0, TAU); ctx.fill();
      }
    },
    front: ({ ctx, W, H, k, prop, cx, cy, S }) => {
      const open = easeIn(span(k, 0.04, 0.3));
      if (open < 1) {   // the jōshiki-maku: black, persimmon and green stripes, drawn off to the left
        const cols = ["#141210", "#b8532a", "#2e5a3a"], sw = W / 12;
        for (let i = 0; i < 13; i++) { ctx.fillStyle = cols[i % 3]; ctx.fillRect(i * sw - open * W * 1.05, 0, sw + 1, H); }
      }
      const clack = span(k, 0.3, 0.36);
      if (clack > 0 && k < 0.5) {
        prop("clappers", W * 0.3, H * 0.18, 30 * S, 0.2 - 0.2 * clack, 0.5, 0.5, 1 - span(k, 0.42, 0.5));
        ctx.strokeStyle = `hsla(45, 100%, 90%, ${1 - clack})`; ctx.lineWidth = 2 * S;
        for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(W * 0.3 + Math.cos(a) * 14 * S, H * 0.18 + Math.sin(a) * 14 * S); ctx.lineTo(W * 0.3 + Math.cos(a) * (14 + 16 * clack) * S, H * 0.18 + Math.sin(a) * (14 + 16 * clack) * S); ctx.stroke(); }
      }
      kanji(ctx, "見得", cx, cy - 58 * S, 16 * S, "hsl(0, 85%, 60%)", span(k, 0.55, 0.62) * (1 - span(k, 0.86, 0.95)));
    },
  },

  // ── Bakuto — Roll of Fate: the dice cup slams on a tatami mat; the dice tumble out showing the roll.
  bakuto: {
    back: ({ ctx, W, H, k, cy, S }) => {
      const a = span(k, 0, 0.12), top = cy - 2 * S;
      ctx.fillStyle = `hsla(55, 35%, 55%, ${0.9 * a})`; ctx.fillRect(0, top, W, H - top);
      ctx.strokeStyle = `hsla(55, 30%, 42%, ${0.6 * a})`; ctx.lineWidth = 1;
      ctx.beginPath(); for (let y = top + 3; y < H; y += 4) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
      ctx.fillStyle = `hsla(0, 0%, 8%, ${a})`; ctx.fillRect(0, top + 30 * S, W, 4 * S);   // the mat's black border
    },
    front: ({ ctx, k, cx, cy, S, prop, seed }) => {
      const px = cx + 32 * S, py = cy + 8 * S;
      const drop = easeIn(span(k, 0.12, 0.24)), lift = easeIn(span(k, 0.42, 0.55));
      if (lift < 1) prop("dicecup", px, py - (1 - drop) * 70 * S - lift * 90 * S, 22 * S, 0, 0.5, 1, 1);
      if (drop >= 1 && k < 0.3) rings(ctx, px, py, span(k, 0.24, 0.32), 30 * S, (a) => `hsla(40, 40%, 85%, ${a * 0.7})`, 1, 0.35);
      const roll = span(k, 0.44, 0.62);
      if (roll > 0) {
        const vals = [1 + Math.floor(rnd(seed) * 6), 1 + Math.floor(rnd(seed + 9) * 6)];
        vals.forEach((v, i) => {
          const x = px + (i ? 14 : -8) * S * easeOut(roll) + (i ? 6 : 0) * S, y = py - 5 * S - Math.abs(Math.sin(roll * 9 + i)) * 8 * S * (1 - roll);
          prop("die", x, y, 11 * S, (1 - roll) * 10 * (i ? -1 : 1), 0.5, 0.5);
          if (roll >= 1) kanji(ctx, String(v), x, y - 13 * S, 10 * S, "hsl(45, 100%, 70%)", span(k, 0.62, 0.68));
        });
      }
    },
  },

  // ── Rikishi — Dohyō Stomp: salt thrown in the air, then the high leg-raise stomp.
  rikishi: {
    frame: ({ k, S }) => {
      const raise = easeOut(span(k, 0.3, 0.44)), slam = easeIn(span(k, 0.44, 0.48));
      return { dy: -10 * S * raise * (1 - slam), rot: -0.22 * raise * (1 - slam) };
    },
    back: ({ ctx, k, cx, cy, S }) => {   // the dohyō: a straw-rope ring on clay
      const a = span(k, 0, 0.12), fy = cy + 13 * S;
      ctx.fillStyle = `hsla(30, 35%, 45%, ${0.85 * a})`; ctx.beginPath(); ctx.ellipse(cx, fy, 60 * S, 15 * S, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = `hsla(45, 50%, 70%, ${a})`; ctx.lineWidth = 3 * S; ctx.beginPath(); ctx.ellipse(cx, fy, 54 * S, 13 * S, 0, 0, TAU); ctx.stroke();
    },
    front: ({ ctx, k, cx, cy, S, seed }) => {
      const salt = span(k, 0.04, 0.34);
      if (salt > 0 && salt < 1) for (let i = 0; i < 40; i++) {   // a fistful of salt arcing up and falling
        const vx = (rnd(seed + i) - 0.3) * 50 * S, vy = -(40 + rnd(seed + i * 3) * 30) * S;
        const x = cx + 10 * S + vx * salt, y = cy - 20 * S + vy * salt + 120 * S * salt * salt;
        ctx.fillStyle = `hsla(0, 0%, 100%, ${1 - salt * 0.5})`; ctx.fillRect(x, y, 1.6 * S, 1.6 * S);
      }
      const hit = span(k, 0.48, 0.7);
      if (hit > 0) {   // cracks across the ring and a ring of dust
        const fy = cy + 13 * S;
        ctx.strokeStyle = `hsla(20, 30%, 15%, ${1 - span(k, 0.85, 1)})`; ctx.lineWidth = 1.6 * S;
        for (let i = 0; i < 7; i++) {
          const a = rnd(seed + i * 5) * TAU, len = (20 + rnd(seed + i) * 25) * S * easeOut(hit);
          ctx.beginPath(); ctx.moveTo(cx, fy);
          ctx.lineTo(cx + Math.cos(a) * len * 0.5 + 3 * S, fy + Math.sin(a) * len * 0.12); ctx.lineTo(cx + Math.cos(a) * len, fy + Math.sin(a) * len * 0.25); ctx.stroke();
        }
        smoke(ctx, cx, fy - 4 * S, 34 * S, easeOut(hit), 0.7 * (1 - hit), seed, 16, 75, 35, 25);
      }
    },
  },

  // ── Sumi-e Painter — Living Ink: brush strokes paint a tiger, it blinks, and leaps out.
  sumie: {
    back: ({ ctx, W, H, k, cx, cy, S, t }) => {
      const paper = span(k, 0, 0.1);
      ctx.fillStyle = `hsla(40, 35%, 88%, ${0.92 * paper})`;
      const px = cx + 18 * S, py = cy - 58 * S, pw = W * 0.3, ph = 72 * S;
      ctx.fillRect(px, py, pw, ph);
      // the tiger: a handful of brush strokes in a 100×60 box, painted one after another
      const leap = easeIn(span(k, 0.6, 0.85));
      const ox = px + pw * 0.12 + leap * W * 0.5, oy = py + ph * 0.2 - Math.sin(leap * Math.PI) * 30 * S, u = (pw * 0.75) / 100 * (1 + leap * 0.6);
      const P = (pts: number[][]) => pts.map(([x, y]) => [ox + x * u, oy + y * u] as [number, number]);
      const strokes = [
        P([[18, 32], [30, 24], [48, 20], [66, 21], [80, 26], [86, 30]]),                 // arched back
        P([[86, 30], [90, 22], [93, 16], [96, 21], [99, 16], [102, 23], [106, 30], [104, 38], [96, 42], [88, 40]]), // head, two ears, muzzle
        P([[20, 40], [34, 46], [52, 47], [70, 45], [84, 41]]),                            // belly
        P([[22, 41], [16, 52], [12, 60]]), P([[34, 46], [36, 60]]), P([[68, 45], [72, 54], [80, 60]]), P([[80, 42], [90, 52], [96, 58]]), // legs, mid-pounce
        P([[18, 32], [8, 28], [2, 18], [6, 10], [12, 12]]),                               // curled tail
        P([[36, 22], [40, 32], [38, 40]]), P([[48, 20], [52, 32], [50, 42]]), P([[60, 21], [64, 33], [62, 44]]), P([[72, 23], [75, 33], [73, 42]]), // stripes
      ];
      const paint = span(k, 0.08, 0.5) * strokes.length;
      ctx.strokeStyle = `rgba(14, 12, 10, ${0.95 * (1 - span(k, 0.88, 1))})`; ctx.lineCap = "round"; ctx.lineJoin = "round";
      strokes.forEach((s, i) => { ctx.lineWidth = (i >= 8 ? 2.4 : 3.6) * S * (1 + Math.sin(t * 9 + i) * 0.05); revealPath(ctx, s, paint - i); });
      const blink = span(k, 0.5, 0.56);
      if (blink > 0) { ctx.fillStyle = `hsla(50, 100%, 55%, ${blink})`; ctx.beginPath(); ctx.arc(ox + 99 * u, oy + 27 * u, 1.6 * S * (Math.sin(t * 12) > 0.9 ? 0.3 : 1), 0, TAU); ctx.fill(); }
      if (leap > 0) for (let i = 0; i < 6; i++) {   // ink splashes where it leaps from
        ctx.fillStyle = `rgba(14, 12, 10, ${0.6 * (1 - leap)})`;
        ctx.beginPath(); ctx.arc(px + pw * 0.4 + Math.cos(i) * 10 * S * leap * 3, py + ph * 0.6 + Math.sin(i * 2) * 6 * S * leap * 3, 2 * S, 0, TAU); ctx.fill();
      }
    },
    front: ({ k, cx, cy, S, prop }) => {
      const sweep = Math.sin(span(k, 0.08, 0.5) * Math.PI * 6) * 0.5;
      if (k < 0.55) prop("brush", cx + 14 * S, cy - 16 * S, 16 * S, -0.8 + sweep, 0.5, 0.9);
    },
  },

  // ── Onmyoji — Spirit Tempest: a five-point seal draws itself in light; paper talismans fly out.
  onmyoji: {
    back: ({ ctx, k, cx, cy, S, hue }) => {
      const R = 42 * S, x0 = cx, y0 = cy - 20 * S, draw = span(k, 0.04, 0.42);
      const star: [number, number][] = [0, 2, 4, 1, 3, 0].map(i => { const a = -Math.PI / 2 + i * TAU / 5; return [x0 + Math.cos(a) * R, y0 + Math.sin(a) * R]; });
      const circle: [number, number][] = Array.from({ length: 41 }, (_, i) => { const a = -Math.PI / 2 + i * TAU / 40; return [x0 + Math.cos(a) * R * 1.08, y0 + Math.sin(a) * R * 1.08]; });
      const fade = 1 - span(k, 0.85, 1);
      for (const [w, col] of [[7 * S, `hsla(${hue}, 100%, 65%, ${0.35 * fade})`], [2 * S, `hsla(${hue}, 100%, 92%, ${fade})`]] as const) {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
        revealPath(ctx, circle, draw * 1.6);
        revealPath(ctx, star, draw * 1.3 - 0.3);
      }
    },
    front: ({ k, cx, cy, S, prop, seed }) => {
      const fly = span(k, 0.42, 0.85);
      if (fly <= 0) return;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + rnd(seed + i) * 0.4, d = (10 + 70 * easeOut(fly)) * S;
        prop("talisman", cx + Math.cos(a) * d, cy - 20 * S + Math.sin(a) * d * 0.8, 13 * S, a + fly * 6, 0.5, 0.5, 1 - span(k, 0.85, 1));
      }
    },
  },
};

/** Build the prop helper once per frame. */
export function propDrawer(ctx: CanvasRenderingContext2D) {
  return (key: string, x: number, y: number, size: number, rot = 0, ax = 0.5, ay = 0.5, alpha = 1) => {
    if (alpha <= 0 || size <= 0) return;
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * alpha;
    drawProp(ctx, key, x, y, size, rot, ax, ay);
    ctx.globalAlpha = a;
  };
}

// ─── Unique ult cutscenes ───────────────────────────────────────────────────
// Each class can have its own short scene: art behind the character, art in front, and control over how
// the character itself is framed (zoom, offset, fade). Classes without a scene keep the shared motif.
// Timeline: k runs 0 → 1 over the cutscene; the shared strike flash lands at STRIKE (0.48).
import { drawProp } from "./sprites";

export interface SceneCtx {
  ctx: CanvasRenderingContext2D;
  W: number; H: number;
  /** 0 → 1 over the cutscene. */
  k: number;
  /** Seconds since the game started (for flicker / wobble). */
  t: number;
  /** Class accent hue. */
  hue: number;
  /** Where the character stands (feet-ish) and the scene's unit size. */
  cx: number; cy: number; S: number;
  /** Draw a prop from art/props, `size` px, pivot (ax, ay) in 0..1 of its box. */
  prop: (key: string, x: number, y: number, size: number, rot?: number, ax?: number, ay?: number, alpha?: number) => void;
  /** Draw the class character again (an extra copy), e.g. afterimages. */
  drawCharacter: (o: { dx?: number; dy?: number; scale?: number; alpha?: number; tint?: string }) => void;
}

export interface Scene {
  /** Behind the character (replaces the shared motif). */
  back?: (c: SceneCtx) => void;
  /** In front of the character. */
  front?: (c: SceneCtx) => void;
  /** How the main character is framed at k. Omitted fields keep the default. */
  frame?: (c: SceneCtx) => { dx?: number; dy?: number; scale?: number; alpha?: number };
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** 0 → 1 as k goes from a to b. */
export const span = (k: number, a: number, b: number) => clamp01((k - a) / (b - a));
export const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
export const easeIn = (v: number) => v * v * v;
const TAU = Math.PI * 2;

/** Soft smoke puffs (seeded so they don't shimmer). */
function smoke(ctx: CanvasRenderingContext2D, x: number, y: number, R: number, grow: number, alpha: number, seed = 1, n = 18, shade = 70) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2.399 + seed) % TAU, d = R * (0.25 + 0.75 * ((i * 0.618 + seed) % 1)) * grow;
    const r = R * (0.25 + 0.2 * ((i * 0.37) % 1)) * (0.6 + grow * 0.6);
    ctx.fillStyle = `hsla(220, 6%, ${shade - (i % 4) * 8}%, ${alpha * (0.55 + 0.4 * ((i * 0.29) % 1))})`;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r, 0, TAU); ctx.fill();
  }
}

export const SCENES: Record<string, Scene> = {
  // Shinobi — Shadow Step: close-up on the mask, a kunai flicked at the camera, a puff of smoke,
  // and only two glowing eyes left behind.
  shinobi: {
    frame: ({ k, S }) => {
      const zoom = 1 + 1.6 * easeOut(span(k, 0, 0.26)) - 1.6 * easeOut(span(k, 0.26, 0.38));   // push in on the mask, pull back for the throw
      // scale about the head (it sits ~33 units above the character's anchor), not the feet
      return { scale: zoom, dy: 33 * S * (zoom - 1) - 8 * S * (zoom - 1), alpha: 1 - span(k, 0.5, 0.58) };
    },
    back: ({ ctx, W, H, k }) => {
      // moonlit night: a thin crescent and drifting mist
      ctx.fillStyle = `rgba(8, 10, 22, ${0.55 * span(k, 0, 0.1)})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "hsla(210, 30%, 88%, 0.8)";
      ctx.beginPath(); ctx.arc(W * 0.78, H * 0.24, H * 0.07, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(8, 10, 22, 1)";
      ctx.beginPath(); ctx.arc(W * 0.78 + H * 0.025, H * 0.235, H * 0.065, 0, TAU); ctx.fill();
    },
    front: ({ ctx, W, H, k, cx, cy, S, t, prop }) => {
      // the kunai: leaves the hand at 0.33 and flies at the camera, filling the screen at the strike
      const fly = span(k, 0.33, 0.48);
      if (fly > 0 && fly < 1) {
        const x = cx + 14 * S + (W * 0.5 - cx - 14 * S) * easeIn(fly), y = cy - 22 * S + (H * 0.5 - cy + 22 * S) * easeIn(fly);
        prop("kunai1", x, y, 12 * S + easeIn(fly) * H * 1.4, fly * 9, 0.5, 0.5);
      }
      // the smoke puff where the shinobi stood
      const puff = span(k, 0.48, 0.7);
      if (puff > 0) smoke(ctx, cx, cy - 18 * S, 30 * S, easeOut(puff), 1 - span(k, 0.78, 0.95), 3, 22);
      // two glowing eyes hanging in the smoke
      const eyes = span(k, 0.56, 0.64) * (1 - span(k, 0.9, 0.98));
      if (eyes > 0) {
        const blink = Math.sin(t * 3) > 0.96 ? 0.15 : 1;
        for (const sx of [-1, 1]) {
          const ex = cx + sx * 4.5 * S, ey = cy - 26 * S;
          const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 9 * S);
          g.addColorStop(0, `hsla(0, 100%, 75%, ${0.9 * eyes})`); g.addColorStop(1, "hsla(0, 100%, 50%, 0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, 9 * S, 0, TAU); ctx.fill();
          ctx.fillStyle = `hsla(40, 100%, 95%, ${eyes})`;
          ctx.beginPath(); ctx.ellipse(ex, ey, 2.6 * S, 1.1 * S * blink, sx * -0.15, 0, TAU); ctx.fill();
        }
      }
    },
  },
};

/** Build the prop helper once per frame. */
export function propDrawer(ctx: CanvasRenderingContext2D) {
  return (key: string, x: number, y: number, size: number, rot = 0, ax = 0.5, ay = 0.5, alpha = 1) => {
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * alpha;
    drawProp(ctx, key, x, y, size, rot, ax, ay);
    ctx.globalAlpha = a;
  };
}

// ─── Pixel-art character sprites (v3.7) ──────────────────────────────────────
// Licensed CraftPix "Samurai" sheets, inlined by the build as
// window.__YUKEN_SPRITES (see scripts/sprites.mjs). Every sheet is a row of
// 128×128 frames facing right. If the art isn't present (public CI build) or
// the player turns it off, the game keeps drawing the original shapes.
//
// Characters are side-view, so we use the Nuclear Throne / Gungeon trick: the
// body flips left/right toward where you aim, while attack arcs, telegraphs
// and hitboxes stay exactly as they were.

import { buildSheets, ONI_LOOK, RAIJIN_LOOK } from "./pixelart";
import { fitHand } from "./handtracks";

export type CharId = "samurai" | "archer" | "commander" | "kitsune" | "karasu" | "ytengu" | "skwarrior" | "skspear" | "skarcher" | "oni" | "raijin"
  | "onryo" | "kappa" | "taiko" | "bomber" | "mirror" | "yukiwarashi" | "lantern" | "wisp" | "tsukumo" | "mimic" | "boar" | "nue"
  | "shogun" | "hawk" | "turret" | "inktiger" | "mukade_head" | "mukade_seg";
export type Anim = "Idle" | "Walk" | "Run" | "Attack_1" | "Attack_2" | "Attack_3" | "Hurt" | "Dead" | "Protection" | "Protect" | "Shot" | "Shot_1" | "RunUp" | "RunDown" | "IdleUp" | "IdleDown" | `Ult_${string}` | `Bare_${string}` | `W_${string}`;
/** Colour variants, made once with a canvas filter and cached. */
export type Variant = "base" | "crimson" | "shade" | "flash" | "gold" | "spirit";

const FILTERS: Record<Variant, string> = {
  base: "none",
  crimson: "sepia(1) saturate(3) hue-rotate(-38deg) brightness(.95)", // navy samurai → blood-red ronin
  shade: "grayscale(1) sepia(.6) hue-rotate(225deg) saturate(2.4) brightness(.8)", // violet shinobi
  flash: "brightness(0) invert(1)",                       // white hit silhouette
  gold: "sepia(1) saturate(2.2) hue-rotate(-12deg) brightness(1.05)",
  spirit: "grayscale(1) sepia(1) hue-rotate(170deg) saturate(2.6) brightness(1.08)",   // blue ink double
};

interface Sheet { img: HTMLImageElement | HTMLCanvasElement; frames: number; size: number; own?: { cx: number; feet: number }[]; }

/** PixelLab exports come as square grids (e.g. 3×3 = 9 frames, read left→right, top→bottom).
 *  Any square RunUp / RunDown sheet is treated as a grid. `SKIP` drops leading frames that
 *  are still side-on or just standing (default: RunUp 1, RunDown 0). */
const VIEW_ANIMS = new Set(["RunUp", "RunDown", "IdleUp", "IdleDown"]);
// Frame 1 of a PixelLab run is the standing pose, so it's dropped from every run sheet.
const SKIP: Record<string, number> = { "samurai/RunUp": 1, "samurai/RunDown": 1, "samurai/Run": 1, "commander/Run": 1, "commander/RunUp": 1, "commander/RunDown": 1 };
/** Trailing frames to drop, and sheets that don't loop cleanly (play 1→n→1 instead of snapping back). */
const DROP_END: Record<string, number> = {};
/** Hand-picked frames (grid order) when only some of an AI sheet are consistent with each other. */
const PICK: Record<string, number[]> = {};
const PINGPONG = new Set<string>();
/** Any square sheet bigger than one frame is a PixelLab grid (CraftPix sheets are long strips). */
function gridFor(key: string, img: HTMLImageElement): { cols: number; rows: number; skip: number; end: number; pingpong: boolean; pick?: number[] } | null {
  if (img.width !== img.height || img.width < 200) return null;
  const anim = key.split("/")[1];
  const cols = img.width % 3 === 0 && img.width / 3 >= 48 ? 3 : img.width % 4 === 0 ? 4 : 3;
  return { cols, rows: cols, skip: SKIP[key] ?? (anim === "RunUp" ? 1 : 0), end: DROP_END[key] ?? 0, pingpong: PINGPONG.has(key), pick: PICK[key] };
}
/** Sheets from a different tool: anchor each frame on its own body, not the idle pose's. */
const OWN_ANIMS = new Set(["Run", "Walk"]);   // PixelLab runs/walks are imported as plain strips too
/** Bodies whose attack/hurt/death sheets are CraftPix (consistent frames, shared anchor). */
const CRAFTPIX_BODIES = new Set(["samurai", "archer", "commander", "kitsune", "karasu", "ytengu", "skwarrior", "skspear", "skarcher"]);
const ownAnchored = (key: string, fromGrid: boolean) => {
  const [ch, anim] = key.split("/");
  return fromGrid || VIEW_ANIMS.has(anim) || OWN_ANIMS.has(anim) || anim.startsWith("Ult_") || anim.startsWith("Bare_") || anim.startsWith("W_") || anim === "RefEast" || (!CRAFTPIX_BODIES.has(ch) && anim !== "Idle");
};

function gridToStrip(img: HTMLImageElement, gd: { cols: number; rows: number; skip: number; end: number; pingpong: boolean; pick?: number[] }): HTMLCanvasElement {
  const cell = img.width / gd.cols;
  const idx: number[] = [];
  if (gd.pick) idx.push(...gd.pick);
  else for (let k = gd.skip; k < gd.cols * gd.rows - gd.end; k++) idx.push(k);
  if (gd.pingpong) for (let k = idx.length - 2; k > 0; k--) idx.push(idx[k]);
  const c = document.createElement("canvas");
  c.width = cell * idx.length; c.height = cell;
  const g = c.getContext("2d")!;
  idx.forEach((k, i) => {
    const col = k % gd.cols, row = Math.floor(k / gd.cols);
    g.drawImage(img, col * cell, row * cell, cell, cell, i * cell, 0, cell, cell);
  });
  return c;
}

/** Median x of opaque pixels between `a` and `b` (fractions of body height below the top).
 *  The median ignores thin things sticking out (banner poles, sheathed swords, flags). */
function bandMedianX(px: Uint8ClampedArray, size: number, top: number, feet: number, a: number, b: number): number | null {
  const xs: number[] = [];
  const h = feet - top;
  for (let y = top + Math.floor(h * a); y < Math.min(size, top + Math.floor(h * b)); y++)
    for (let x = 0; x < size; x++) if (px[(y * size + x) * 4 + 3] > 40) xs.push(x);
  if (!xs.length) return null;
  xs.sort((m, n) => m - n);
  return xs[xs.length >> 1];
}

/** Per frame anchors for AI-generated frames, which drift around their cells.
 *  Lock onto the head (stable) rather than the whole body (the sword and legs swing the
 *  centre of mass around and make the sprite shiver), then keep the body a fixed height. */
function ownAnchors(src: HTMLCanvasElement | HTMLImageElement, size: number, frames: number): { cx: number; feet: number }[] {
  const c = document.createElement("canvas");
  c.width = size; c.height = size;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const raw: { cx: number; top: number; feet: number }[] = [];
  for (let f = 0; f < frames; f++) {
    g.clearRect(0, 0, size, size);
    g.drawImage(src, f * size, 0, size, size, 0, 0, size, size);
    const px = g.getImageData(0, 0, size, size).data;
    const on = (x: number, y: number) => px[(y * size + x) * 4 + 3] > 40;
    let top = -1;
    for (let y = 0; y < size && top < 0; y++) for (let x = 0; x < size; x++) if (on(x, y)) { top = y; break; }
    if (top < 0) { raw.push({ cx: size / 2, top: 0, feet: size - 1 }); continue; }
    // head x first, to find the feet under the body (not the sword tip)
    let sx = 0, n = 0;
    for (let y = top; y < Math.min(size, top + 16); y++) for (let x = 0; x < size; x++) if (on(x, y)) { sx += x; n++; }
    const hx = n ? sx / n : size / 2;
    let feet = top;
    for (let y = size - 1; y > top; y--) { let hit = false; for (let x = Math.max(0, Math.floor(hx - 16)); x < Math.min(size, hx + 16); x++) if (on(x, y)) { hit = true; break; } if (hit) { feet = y; break; } }
    // then the hips/legs band, same as the idle anchor
    raw.push({ cx: bandMedianX(px, size, top, feet, 0.5, 0.85) ?? hx, top, feet });
  }
  const hs = raw.map(r => r.feet - r.top).sort((a, b) => a - b);
  const h = hs[Math.floor(hs.length / 2)];
  // Smooth x a little so frame-to-frame noise doesn't read as shaking.
  return raw.map((r, i) => {
    const prev = raw[(i - 1 + raw.length) % raw.length], next = raw[(i + 1) % raw.length];
    return { cx: (prev.cx + 2 * r.cx + next.cx) / 4, feet: r.top + h };
  });
}

interface Anchor { cx: number; top: number; feet: number; }

const sheets = new Map<string, Sheet>();
const variants = new Map<string, HTMLCanvasElement>();
const anchors = new Map<CharId, Anchor>();
let started = false;
let loaded = 0, total = 0;

function data(): Record<string, string> | null {
  const w = typeof window !== "undefined" ? (window as unknown as { __YUKEN_SPRITES?: Record<string, string> }) : null;
  return w?.__YUKEN_SPRITES ?? null;
}

/** True when sprite art shipped with this build at all. */
export function spritesAvailable(): boolean { return !!data(); }

export function loadSprites() {
  if (started) return;
  started = true;
  const d = data();
  if (!d || typeof Image === "undefined") return;
  // Hand-made bosses (src/pixelart.ts) are painted in code at start-up.
  try {
    for (const [id, look] of [["oni", ONI_LOOK], ["raijin", RAIJIN_LOOK]] as const) {
      if (d[`${id}/Idle`]) continue;   // real PixelLab art for this boss is in ./art — use that instead
      const sh = buildSheets(look);
      for (const [anim, c] of Object.entries(sh)) sheets.set(`${id}/${anim}`, { img: c, size: c.height, frames: Math.round(c.width / c.height) });
    }
  } catch { /* canvas unavailable: bosses keep their old art */ }
  for (const [key, url] of Object.entries(d)) {
    total++;
    const img = new Image();
    img.onload = () => {
      const gd = gridFor(key, img);
      const src = gd ? gridToStrip(img, gd) : img;
      const size = src.height;
      const sh: Sheet = { img: src, size, frames: Math.max(1, Math.round(src.width / size)) };
      if (ownAnchored(key, !!gd)) {
        sh.own = ownAnchors(src, size, sh.frames);
        if (/^(Ult_|Bare_(Swing|Thrust|Throw)|W_.*_Atk$)/.test(key.split("/")[1])) {   // effects (auras, slash rings) would drag per-frame anchors: hold one steady anchor
          const med = (v: number[]) => v.slice().sort((a, b) => a - b)[v.length >> 1];
          const cx = med(sh.own.map(o => o.cx)), feet = med(sh.own.map(o => o.feet));
          sh.own = sh.own.map(() => ({ cx, feet }));
        }
      }
      sheets.set(key, sh);
      loaded++;
    };
    img.src = url;
  }
}

export function spritesReady(): boolean { return total > 0 && loaded === total; }

/** Body anchor from the idle pose: horizontal centre of mass, head top and feet. */
function anchorOf(id: CharId): Anchor {
  const a = anchors.get(id);
  if (a) return a;
  const sh = sheets.get(`${id}/Idle`);
  const fallback = { cx: 64, top: 44, feet: 127 };
  if (!sh) return fallback;
  const c = document.createElement("canvas");
  c.width = sh.size; c.height = sh.size;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return fallback;
  g.drawImage(sh.img, 0, 0, sh.size, sh.size, 0, 0, sh.size, sh.size);
  const px = g.getImageData(0, 0, sh.size, sh.size).data;
  let n = 0, top = sh.size, feet = 0;
  for (let y = 0; y < sh.size; y++) for (let x = 0; x < sh.size; x++) {
    if (px[(y * sh.size + x) * 4 + 3] > 40) { n++; if (y < top) top = y; if (y > feet) feet = y; }
  }
  // Centre on the hips/legs (median, 50–85% down the body) so every sheet — CraftPix or
  // PixelLab — lines up the same way; banners, tails and swords don't pull it sideways.
  const hx = bandMedianX(px, sh.size, top, feet, 0.5, 0.85);
  const hn = hx === null ? 0 : 1;
  const out = n ? { cx: hn ? (hx as number) : sh.size / 2, top, feet } : fallback;
  anchors.set(id, out);
  return out;
}

function sheetFor(id: CharId, anim: Anim): Sheet | undefined {
  const g = (n: string) => sheets.get(`${id}/${n}`);
  return g(anim)
    ?? (anim === "Protection" ? g("Protect") : anim === "Protect" ? g("Protection") : undefined)
    ?? (anim === "Shot" ? g("Shot_1") : anim === "Shot_1" ? g("Shot") : undefined)
    ?? (anim === "Run" ? g("Walk") : undefined)
    ?? (anim.startsWith("Attack") || anim.startsWith("Shot") ? g("Attack_1") ?? g("Walk") : undefined)
    ?? g("Idle");
}

function imageFor(id: CharId, anim: Anim, v: Variant): { src: CanvasImageSource; sh: Sheet } | null {
  const sh = sheetFor(id, anim);
  if (!sh) return null;
  if (v === "base") return { src: sh.img, sh };
  const key = `${id}/${anim}/${v}`;
  let c = variants.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = sh.img.width; c.height = sh.img.height;
    const g = c.getContext("2d");
    if (!g) return { src: sh.img, sh };
    g.filter = FILTERS[v];
    g.drawImage(sh.img, 0, 0);
    variants.set(key, c);
  }
  return { src: c, sh };
}

/** Height of the drawn pixels in one frame of a sheet. */
function frameHeight(sh: Sheet, f = 0): number {
  const c = document.createElement("canvas");
  c.width = sh.size; c.height = sh.size;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(sh.img, f * sh.size, 0, sh.size, sh.size, 0, 0, sh.size, sh.size);
  const px = g.getImageData(0, 0, sh.size, sh.size).data;
  let top = -1, bot = -1;
  for (let y = 0; y < sh.size; y++) for (let x = 0; x < sh.size; x++) if (px[(y * sh.size + x) * 4 + 3] > 40) { if (top < 0) top = y; bot = y; break; }
  return top < 0 ? 0 : bot - top;
}

/** Views drawn by a different tool can come out bigger than the body's idle pose (e.g. the
 *  CraftPix samurai is 68px tall, PixelLab's front view of him 99px). Scale each movement
 *  view so its standing height matches the idle pose: front views against the standing
 *  front (IdleDown), back views against IdleUp, side walks/runs against the walk. */
const viewScale = new Map<string, number>();
function scaleFor(id: CharId, anim: Anim): number {
  const key = `${id}/${anim}`;
  const hit = viewScale.get(key);
  if (hit !== undefined) return hit;
  let f = 1;
  const idle = sheets.get(`${id}/Idle`);
  // weaponless body and per-weapon sets (W_<weapon>_<Anim>) share the weaponless references
  const bare = anim.startsWith("Bare_") ? anim.slice(5) : anim.startsWith("W_") ? anim.slice(anim.lastIndexOf("_") + 1) : null;
  const refKey = bare ? (bare === "RunDown" || bare === "IdleDown" ? "Bare_IdleDown" : bare === "RunUp" || bare === "IdleUp" ? "Bare_IdleUp" : "Bare_RefEast")
    : anim.startsWith("Ult_") ? (sheets.has(`${id}/RefEast`) ? "RefEast" : "Walk")
    : anim === "RunDown" || anim === "IdleDown" ? "IdleDown"
    : anim === "RunUp" || anim === "IdleUp" ? "IdleUp"
    : anim === "Run" || anim === "Walk" ? "Walk" : null;
  const ref = refKey ? sheets.get(`${id}/${refKey}`) : undefined;
  if (idle && ref) {
    const ih = frameHeight(idle);
    const hs: number[] = [];
    for (let i = 0; i < Math.min(ref.frames, 8); i++) hs.push(frameHeight(ref, i));
    hs.sort((a, b) => a - b);
    const rh = hs[hs.length >> 1];
    if (ih > 8 && rh > 8) f = Math.max(0.6, Math.min(1.25, ih / rh));
  }
  viewScale.set(key, f);
  return f;
}

export function frameCount(id: CharId, anim: Anim): number { return sheetFor(id, anim)?.frames ?? 1; }
/** True only if this character has its own sheet for the animation (no fallback). */
export function hasAnim(id: CharId, anim: Anim): boolean { return sheets.has(`${id}/${anim}`); }
/** True if this body has any art at all. */
export function hasBody(id: CharId): boolean { return sheets.has(`${id}/Idle`) || sheets.has(`${id}/Walk`); }

export interface DrawOpts {
  /** Frame index (wrapped for loops, clamped otherwise). */
  frame: number;
  loop?: boolean;
  /** Face left instead of right. */
  flip?: boolean;
  /** On-screen body height (head top to feet), in world px. */
  height: number;
  variant?: Variant;
  /** 0..1 white hit flash drawn over the body. */
  flash?: number;
  /** Elite glow: a coloured edge that traces the sprite's own silhouette. */
  outline?: { color: string; alpha: number; width?: number };
  /** Wardrobe dye: armour takes `body`, bright trim takes `trim` (shading kept). */
  dye?: { body: string; trim: string };
  /** Extra art drawn with the body (already flipped to face right): `behind` before it, `front` after.
   *  (hx, hy) is the top-centre of the head in local px, `head` the head's height in px. */
  layers?: { behind?: (hx: number, hy: number, head: number, ctx: CanvasRenderingContext2D) => void; front?: (hx: number, hy: number, head: number, ctx: CanvasRenderingContext2D) => void };
  /** A held weapon: `at` gives the hand point for frame f in sprite px (and the weapon angle, facing
   *  right; null = nothing in hand). `draw` paints the weapon with its grip at (x, y) in local px.
   *  Unless `behind`, the fist is redrawn over the grip so the hand wraps the handle. */
  held?: { at: (f: number) => [number, number, number] | null; draw: (ctx: CanvasRenderingContext2D, x: number, y: number, ang: number) => void; behind?: boolean };
}

// ── Wardrobe dyes ────────────────────────────────────────────────────────────
function parseHsl(c: string): [number, number, number] {
  const m = /hsla?\(\s*([\d.]+)[,\s]+([\d.]+)%[,\s]+([\d.]+)%/.exec(c);
  return m ? [Number(m[1]), Number(m[2]) / 100, Number(m[3]) / 100] : [0, 0, 0.5];
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const f = (n: number) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
const dyed = new Map<string, HTMLCanvasElement>();
/** Recolour a sheet: cloth/armour → body colour, bright saturated trim → trim colour. Skin, the
 *  ink outline, steel and near-whites are left alone, and each pixel keeps its light/dark shading. */
function dyedSheet(key: string, sh: Sheet, dye: { body: string; trim: string }): HTMLCanvasElement {
  const ck = `${key}|${dye.body}|${dye.trim}`;
  let c = dyed.get(ck);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = sh.img.width; c.height = sh.img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(sh.img, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  const [bh, bs, bl] = parseHsl(dye.body), [th, ts, tl] = parseHsl(dye.trim);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 40) continue;
    const [h, sat, l] = rgbToHsl(d[i], d[i + 1], d[i + 2]);
    if (l < 0.09) continue;                                                   // ink outline
    if (h >= 8 && h <= 42 && sat > 0.2 && sat < 0.85 && l > 0.42 && l < 0.9) continue;   // skin
    if (sat < 0.12 && l > 0.6) continue;                                      // steel / white
    const trim = sat > 0.45 && l > 0.42;
    const [nh, ns, nl0, ref] = trim ? [th, ts, tl, 0.55] : [bh, bs, bl, 0.25];
    const nl = Math.max(0.04, Math.min(0.96, nl0 * (l / ref)));
    const [r, gg, b] = hslToRgb(nh, Math.max(0.05, ns), nl);
    d[i] = r; d[i + 1] = gg; d[i + 2] = b;
  }
  g.putImageData(img, 0, 0);
  dyed.set(ck, c);
  return c;
}

// ── Head tracking (where hats and masks go) ──────────────────────────────────
const heads = new WeakMap<Sheet, Map<number, { hx: number; hy: number }>>();
/** Where to look for the head, in sheet px around the body's centre line (default -5..+12).
 *  The kitsune leans into her swings, so her head can sit well ahead of centre. */
export const HEAD_WIN: Partial<Record<string, [number, number]>> = { kitsune: [-3, 24] };
function headOf(sh: Sheet, f: number, bodyX: number, win: [number, number] = [-5, 12]): { hx: number; hy: number } {
  let m = heads.get(sh);
  if (!m) { m = new Map(); heads.set(sh, m); }
  const hit = m.get(f);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = sh.size; c.height = sh.size;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(sh.img, f * sh.size, 0, sh.size, sh.size, 0, 0, sh.size, sh.size);
  const px = g.getImageData(0, 0, sh.size, sh.size).data;
  const on = (x: number, y: number) => x >= 0 && x < sh.size && px[(y * sh.size + x) * 4 + 3] > 40;
  // The head is the highest part of the body just ahead of its centre line — a banner pole or
  // wings behind the back don't count.
  const x0 = Math.round(bodyX + win[0]), x1 = Math.round(bodyX + win[1]);
  let top = -1;
  for (let y = 0; y < sh.size && top < 0; y++) for (let x = x0; x <= x1; x++) if (on(x, y)) { top = y; break; }
  let sx = 0, n = 0;
  if (top >= 0) for (let y = top; y < Math.min(sh.size, top + 9); y++) for (let x = x0 - 4; x <= x1 + 4; x++) if (on(x, y)) { sx += x; n++; }
  const out = { hx: n ? sx / n : bodyX, hy: top < 0 ? 0 : top };
  m.set(f, out);
  return out;
}

/** Bodies whose attack-clip heads are taken from the samurai's (same skeleton poses, mapped with
 *  the hand fit), because their own head finder trips on ears and tails when they lean. */
const HEAD_FROM_SAMURAI = new Set(["kitsune"]);
function headFromSamurai(id: CharId, anim: Anim, f: number, sh: Sheet): { hx: number; hy: number } | null {
  if (!HEAD_FROM_SAMURAI.has(id) || !anim.startsWith("Bare_") || /Idle|Run|Ref/.test(anim)) return null;
  const ref = imageFor("samurai", anim, "base");
  if (!ref || ref.sh.frames !== sh.frames) return null;
  const rcx = ref.sh.own?.[f]?.cx ?? anchorOf("samurai").cx;
  const h = headOf(ref.sh, f, rcx);
  const r = 128 / ref.sh.size, [x, y] = fitHand(id, h.hx * r, h.hy * r);   // fit is measured in 128px frames
  return { hx: x * sh.size / 128, hy: y * sh.size / 128 };
}

/** A sheet recoloured to one flat colour (cached per colour), for outlines. */
const silhouettes = new Map<string, HTMLCanvasElement>();
function silhouette(id: CharId, anim: Anim, sh: Sheet, color: string): HTMLCanvasElement {
  const key = `${id}/${anim}/${color}`;
  let c = silhouettes.get(key);
  if (!c) {
    c = document.createElement("canvas");
    c.width = sh.img.width; c.height = sh.img.height;
    const g = c.getContext("2d")!;
    g.drawImage(sh.img, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    silhouettes.set(key, c);
  }
  return c;
}

/** Draw a character with its feet at (0, 0) of the current transform. */
export function drawChar(ctx: CanvasRenderingContext2D, id: CharId, anim: Anim, o: DrawOpts): boolean {
  const im0 = imageFor(id, anim, o.variant ?? "base");
  if (!im0) return false;
  const { sh } = im0;
  const im = o.dye ? { src: dyedSheet(`${id}/${anim}`, sh, o.dye) as CanvasImageSource, sh } : im0;
  const an = anchorOf(id);
  const n = sh.frames;
  let f = Math.floor(o.frame);
  f = o.loop === false ? Math.max(0, Math.min(n - 1, f)) : ((f % n) + n) % n;
  const k = (o.height / Math.max(8, an.feet - an.top)) * scaleFor(id, anim);
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  if (o.flip) ctx.scale(-1, 1);
  const own = sh.own?.[f];
  const ax = own?.cx ?? an.cx, af = own?.feet ?? an.feet;
  const dx = -ax * k, dy = -af * k, s = sh.size * k;
  if (o.outline && o.outline.alpha > 0) {
    const sil = silhouette(id, anim, sh, o.outline.color);
    const w = o.outline.width ?? 2, a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * o.outline.alpha;
    for (const [ox, oy] of [[-w, 0], [w, 0], [0, -w], [0, w], [-w, -w], [w, -w], [-w, w], [w, w]])
      ctx.drawImage(sil, f * sh.size, 0, sh.size, sh.size, dx + ox, dy + oy, s, s);
    ctx.globalAlpha = a0;
  }
  let head: { hx: number; hy: number } | null = null;
  if (o.layers) {
    const mapped = headFromSamurai(id, anim, f, sh);
    const hd = mapped ?? headOf(sh, f, ax, HEAD_WIN[id]);
    const hf = HEAD_FIX[id], fix = hf ? (mapped ? (hf.atk ?? hf.side) : /Up|Down/.test(anim) ? hf.vert : /Idle$/.test(anim) ? (hf.idle ?? hf.side) : hf.side) : null;   // some heads have ears/beaks that pull the finder off-centre
    const hu = o.height * 0.2;
    head = { hx: dx + hd.hx * k + (fix?.dx ?? 0) * hu, hy: dy + hd.hy * k + (fix?.dy ?? 0) * hu };
    if (!hf?.backOver) o.layers.behind?.(head.hx, head.hy, hu * (hf?.s ?? 1), ctx);
  }
  const hp = o.held?.at(f) ?? null;
  if (hp && o.held!.behind) o.held!.draw(ctx, dx + hp[0] * k, dy + hp[1] * k, hp[2]);
  ctx.drawImage(im.src, f * sh.size, 0, sh.size, sh.size, dx, dy, s, s);
  if (hp && !o.held!.behind) {
    o.held!.draw(ctx, dx + hp[0] * k, dy + hp[1] * k, hp[2]);
    const r = 3.5, sx = Math.round(hp[0] - r), sy = Math.round(hp[1] - r), w = Math.round(r * 2);   // the fist, back over the grip
    ctx.drawImage(im.src, f * sh.size + sx, sy, w, w, dx + sx * k, dy + sy * k, w * k, w * k);
  }
  if (head && HEAD_FIX[id]?.backOver) o.layers!.behind?.(head.hx, head.hy, o.height * 0.2 * (HEAD_FIX[id]?.s ?? 1), ctx);
  if (head) o.layers!.front?.(head.hx, head.hy, o.height * 0.2 * (HEAD_FIX[id]?.s ?? 1), ctx);
  if (o.flash && o.flash > 0) {
    const fl = imageFor(id, anim, "flash");
    if (fl) {
      const a = ctx.globalAlpha;
      ctx.globalAlpha = a * Math.min(1, o.flash);
      ctx.drawImage(fl.src, f * sh.size, 0, sh.size, sh.size, dx, dy, s, s);
      ctx.globalAlpha = a;
    }
  }
  ctx.restore();
  ctx.imageSmoothingEnabled = smooth;
  return true;
}

/** Draw one frame centred on (x, y), turned by `angle`, `size` px across. For top-down parts
 *  (mukade head / segments) whose art points up. */
export function drawPartRot(ctx: CanvasRenderingContext2D, id: CharId, anim: Anim, frame: number, x: number, y: number, angle: number, size: number, alpha = 1): boolean {
  const sh = sheetFor(id, anim);
  if (!sh) return false;
  const f = ((Math.floor(frame) % sh.frames) + sh.frames) % sh.frames;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.globalAlpha *= alpha;
  ctx.drawImage(sh.img, f * sh.size, 0, sh.size, sh.size, -size / 2, -size / 2, size, size);
  ctx.restore();
  ctx.imageSmoothingEnabled = smooth;
  return true;
}

/** Draw a weapon / item image (art/weapons/<key>.png, drawn lying flat, tip to the right)
 *  from x along the current +x axis, `length` px long. Returns false if there's no art. */
export function drawItem(ctx: CanvasRenderingContext2D, key: string, x: number, length: number, alpha = 1): boolean {
  const sh = sheets.get(`weapons/${key}`);
  if (!sh) return false;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * alpha;
  if (key.endsWith("_evo")) {   // evolved art is drawn diagonally (tip up-right): turn it onto the axis
    ctx.save(); ctx.translate(x + length / 2, 0); ctx.rotate(Math.PI / 4);
    ctx.drawImage(sh.img, 0, 0, sh.size, sh.size, -length / 2, -length / 2, length, length);
    ctx.restore();
  } else ctx.drawImage(sh.img, 0, 0, sh.size, sh.size, x, -length / 2, length, length);
  ctx.globalAlpha = a;
  ctx.imageSmoothingEnabled = smooth;
  return true;
}

/** Draw a cosmetic image (art/cosmetics/<id>.png) into a box. Returns false without art. */
export function drawCosmetic(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, w: number, h: number, alpha = 1): boolean {
  const sh = sheets.get(`cosmetics/${id}`);
  if (!sh) return false;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * alpha;
  ctx.drawImage(sh.img, 0, 0, sh.size, sh.size, x, y, w, h);
  ctx.globalAlpha = a;
  ctx.imageSmoothingEnabled = smooth;
  return true;
}
export const hasCosmetic = (id: string) => sheets.has(`cosmetics/${id}`);

/** Drawn-pixel bounds of a cosmetic image (cached). */
const cosBox = new Map<string, { x0: number; y0: number; x1: number; y1: number }>();
function boxOf(id: string, sh: Sheet) {
  let b = cosBox.get(id);
  if (b) return b;
  const c = document.createElement("canvas");
  c.width = sh.size; c.height = sh.size;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(sh.img, 0, 0, sh.size, sh.size, 0, 0, sh.size, sh.size);
  const px = g.getImageData(0, 0, sh.size, sh.size).data;
  let x0 = sh.size, y0 = sh.size, x1 = 0, y1 = 0;
  for (let y = 0; y < sh.size; y++) for (let x = 0; x < sh.size; x++) if (px[(y * sh.size + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  b = x1 >= x0 ? { x0, y0, x1: x1 + 1, y1: y1 + 1 } : { x0: 0, y0: 0, x1: sh.size, y1: sh.size };
  cosBox.set(id, b);
  return b;
}
/** A frame's own anchor (cx, feet) in sprite px, for hand tracks measured on another frame. */
export function frameAnchor(id: CharId, anim: Anim, f: number): { cx: number; feet: number } | null {
  const sh = sheets.get(`${id}/${anim}`);
  if (!sh) return null;
  const n = sh.frames, i = ((Math.floor(f) % n) + n) % n;
  const o = sh.own?.[i];
  if (o) return { cx: o.cx, feet: o.feet };
  const an = anchorOf(id);
  return { cx: an.cx, feet: an.feet };
}

/** Draw a prop (art/props/<key>.png) `size` px tall, rotated, with (ax, ay) as the pivot (0..1 of its box). */
export function drawProp(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, size: number, rot = 0, ax = 0.5, ay = 0.5): boolean {
  const sh = sheets.get(`props/${key}`);
  if (!sh) return false;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.drawImage(sh.img, 0, 0, sh.size, sh.size, -size * ax, -size * ay, size, size);
  ctx.restore();
  ctx.imageSmoothingEnabled = smooth;
  return true;
}

/** Per-body nudge of the detected head (head units; +x = forward). */
/** Per-body head fix for cosmetics: offsets in head units (+x = forward) for side views and for
 *  front/back views, and `s` = head size vs the samurai's (hats and masks scale with it).
 *  The kitsune's head finder lands on her ear tips, so side views pull down and forward onto her face. */
type HeadNudge = { dx: number; dy: number };
// backOver: back items (capes, scarves, banners) draw over the body, not behind it. The kitsune's
// tails fill her back, so anything drawn behind her is hidden; drawn over, a cape drapes across her back.
export const HEAD_FIX: Partial<Record<string, { side: HeadNudge; idle?: HeadNudge; vert: HeadNudge; atk?: HeadNudge; s: number; backOver?: boolean }>> = {
  kitsune: { side: { dx: 0.02, dy: 0.5 }, idle: { dx: 0.36, dy: 0.45 }, vert: { dx: 0, dy: 0.48 }, atk: { dx: -0.42, dy: 0.1 }, s: 0.85, backOver: true },
};

/** Draw a cosmetic `w` px wide so the chosen point of its drawn area lands on (ax, ay):
 *  "bottom" = bottom-centre, "center", or "topright" (where a cape meets the shoulders). */
export function drawCosmeticFit(ctx: CanvasRenderingContext2D, id: string, ax: number, ay: number, size: number, align: "bottom" | "center" | "topright", rot = 0, alpha = 1, byHeight = false): boolean {
  const sh = sheets.get(`cosmetics/${id}`);
  if (!sh) return false;
  const b = boxOf(id, sh);
  const k = byHeight ? size / (b.y1 - b.y0) : size / (b.x1 - b.x0);   // `size` is the width, or the height
  const w = (b.x1 - b.x0) * k, h = (b.y1 - b.y0) * k;
  const px = align === "topright" ? w : w / 2, py = align === "bottom" ? h : align === "center" ? h / 2 : 0;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(ax, ay); ctx.rotate(rot); ctx.globalAlpha *= alpha;
  ctx.drawImage(sh.img, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, -px, -py, w, h);
  ctx.restore();
  ctx.imageSmoothingEnabled = smooth;
  return true;
}

/** Which body each class wears. */
export function classChar(classId: string): CharId {
  switch (classId) {
    case "kitsune": return "kitsune";
    case "tengu": return "karasu";
    case "yamabushi": return "ytengu";
    case "tetsubo": case "berserker": case "sohei": case "rikishi":
    case "hatamoto": case "ashigaru": case "dokkaebi":
      return "commander";
    case "takajo": case "teppo":
      return "archer";
    default:
      return "samurai";
  }
}

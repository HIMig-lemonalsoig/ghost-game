// ─── Ult fight effects (round 3, from the players' ult form) ─────────────────
// What each ultimate looks like in the fight, drawn in world space on top of the older signature
// visuals in ultvfx.ts. Every effect reads the ult's own live timer, so it lasts exactly as long as
// the ult does (Lingering Power included) and never outlives it.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { drawProp } from "./sprites";

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const JP = `"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif`;

interface Mark { x: number; y: number; t: number }
interface Tendril { id: number; t: number }
interface Ring { x: number; y: number; t: number }
interface Puddle { x: number; y: number; t: number; life: number; r: number }
interface Shard { x: number; y: number; vx: number; vy: number; t: number; rot: number }
interface Coin { x: number; y: number; vy: number; t: number; rot: number }
interface Stomp { x: number; y: number; t: number; n: number; seed: number }

export interface UltFx {
  marks: Mark[]; tendrils: Tendril[]; rings: Ring[]; puddles: Puddle[]; shards: Shard[]; coins: Coin[]; stomps: Stomp[];
  frozen: Set<number>; kagePulse: number; kageKills: number; stoneHit: number; lastPrayerTick: number;
  dice: { d1: number; d2: number; kind: "low" | "mid" | "high"; t: number; life: number } | null;
  finaleMax: number;
}
export const uf = (g: any): UltFx => (g.uf ??= {
  marks: [], tendrils: [], rings: [], puddles: [], shards: [], coins: [], stomps: [],
  frozen: new Set<number>(), kagePulse: 0, kageKills: 0, stoneHit: 0, lastPrayerTick: 0, dice: null, finaleMax: 0,
});
export const resetUltFx = (g: any) => { g.uf = undefined; };

const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function updateUltFx(g: any, dt: number) {
  const s = uf(g);
  for (const a of [s.marks, s.tendrils, s.rings, s.puddles, s.coins, s.stomps] as { t: number }[][]) for (const q of a) q.t += dt;
  s.marks = s.marks.filter(m => m.t < 0.45);
  s.tendrils = s.tendrils.filter(q => q.t < 0.35);
  s.rings = s.rings.filter(r => r.t < 0.9);
  s.puddles = s.puddles.filter(q => q.t < q.life);
  s.stomps = s.stomps.filter(q => q.t < 1.1);
  s.kagePulse = Math.max(0, s.kagePulse - dt * 2.5);
  if (g.ultShadowConsumeTimer <= 0) s.kageKills = 0;
  s.stoneHit = Math.max(0, s.stoneHit - dt * 3);
  // Sohei: each prayer pulse sends a ring of written prayers outward.
  if (g.ultPrayerTimer > 0 && g.ultPrayerTick > s.lastPrayerTick + 0.2) s.rings.push({ x: g.player.pos.x, y: g.player.pos.y, t: 0 });
  s.lastPrayerTick = g.ultPrayerTimer > 0 ? g.ultPrayerTick : 0;
  // Yuki-onna: remember who is frozen; anyone who dies frozen shatters.
  for (const e of g.enemies) {
    if (e.state !== "dead" && e.chill !== undefined && e.chill < 0 && e.stunTimer > 0) s.frozen.add(e.id);
  }
  for (const id of [...s.frozen]) {
    const e = g.enemies.find((o: any) => o.id === id);
    if (!e) { s.frozen.delete(id); continue; }
    if (e.state === "dead") {
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + Math.random() * 0.4, v = 90 + Math.random() * 120; s.shards.push({ x: e.pos.x, y: e.pos.y - e.size * 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, rot: Math.random() * TAU }); }
      s.frozen.delete(id);
    } else if (!(e.chill < 0 && e.stunTimer > 0)) s.frozen.delete(id);
  }
  for (const q of s.shards) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; q.rot += dt * 9; }
  s.shards = s.shards.filter(q => q.t < 0.7);
  // Bakuto coins
  for (const c of s.coins) { c.y += c.vy * dt; c.vy += 600 * dt; c.rot += dt * 8; }
  s.coins = s.coins.filter(c => c.t < 1.4);
  if (s.dice) { s.dice.t += dt; if (s.dice.t > s.dice.life) s.dice = null; }
  if (g.ultFinaleTimer > s.finaleMax) s.finaleMax = g.ultFinaleTimer;
  if (g.ultFinaleTimer <= 0) s.finaleMax = 0;
}

/** Hooks called from the game. */
export const onCritFx = (g: any, e: any) => { if (g.ultFinaleTimer > 0) uf(g).marks.push({ x: e.pos.x, y: e.pos.y - e.size, t: 0 }); };
export const onHitFx = (g: any, e: any) => { if (g.ultShadowConsumeTimer > 0) { const s = uf(g); if (s.tendrils.length < 8) s.tendrils.push({ id: e.id, t: 0 }); } };
export const onShadowKillFx = (g: any) => { const s = uf(g); s.kagePulse = 1; s.kageKills++; };
export const onStoneHitFx = (g: any) => { uf(g).stoneHit = 1; };
export const onTideDropFx = (g: any, x: number, y: number) => { uf(g).puddles.push({ x, y, t: 0, life: 4, r: 26 + Math.random() * 12 }); };
export const onStompFx = (g: any, n: number) => { const p = g.player.pos; uf(g).stomps.push({ x: p.x, y: p.y, t: 0, n, seed: Math.random() * 100 }); };
export function onDiceFx(g: any, d1: number, d2: number) {
  const sum = d1 + d2, kind = sum <= 5 ? "low" : sum <= 8 ? "mid" : "high";
  const s = uf(g);
  s.dice = { d1, d2, kind, t: 0, life: kind === "mid" ? (g.nc?.fortuneT || 6) : 2.2 };
  if (kind === "high") { const p = g.player.pos; for (let i = 0; i < 26; i++) s.coins.push({ x: p.x + (Math.random() - 0.5) * 260, y: p.y - 160 - Math.random() * 160, vy: Math.random() * 80, t: Math.random() * -0.4, rot: Math.random() * TAU }); }
}

function crackle(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, jit: number, color: string, w: number) {
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  for (let i = 1; i < 5; i++) { const k = i / 5; ctx.lineTo(x0 + (x1 - x0) * k + (Math.random() - 0.5) * jit, y0 + (y1 - y0) * k + (Math.random() - 0.5) * jit); }
  ctx.lineTo(x1, y1); ctx.stroke();
}

/** Ground-level effects (under the bodies). */
export function drawUltFxUnder(g: any, ctx: Ctx) {
  const s = uf(g), t = g.elapsed as number;
  // Kappa: puddles left where the wave dropped its catch (they mark the slow).
  for (const q of s.puddles) {
    const a = Math.min(1, (q.life - q.t) / 0.8) * 0.55;
    ctx.fillStyle = `hsla(195, 70%, 45%, ${a})`;
    ctx.beginPath(); ctx.ellipse(q.x, q.y + 8, q.r, q.r * 0.45, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `hsla(190, 80%, 85%, ${a * 0.9})`; ctx.lineWidth = 1.5;
    const rr = (q.t * 0.8) % 1;
    ctx.beginPath(); ctx.ellipse(q.x, q.y + 8, q.r * rr, q.r * 0.45 * rr, 0, 0, TAU); ctx.stroke();
  }
  // Rikishi: cracks in the ground from each stomp.
  for (const q of s.stomps) {
    const a = Math.max(0, 1 - q.t / 1.1);
    ctx.strokeStyle = `hsla(20, 30%, 14%, ${0.8 * a})`; ctx.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const an = rnd(q.seed + i) * TAU, len = (60 + rnd(q.seed + i * 3) * 90) * Math.min(1, q.t * 6);
      ctx.beginPath(); ctx.moveTo(q.x, q.y + 10);
      ctx.lineTo(q.x + Math.cos(an) * len * 0.5 + 6, q.y + 10 + Math.sin(an) * len * 0.3);
      ctx.lineTo(q.x + Math.cos(an) * len, q.y + 10 + Math.sin(an) * len * 0.55); ctx.stroke();
    }
  }
  // Hatamoto: a golden dome over the banner, its edge rippling like cloth.
  if (g.ultBannerActive && g.ultBannerTimer > 0) {
    const b = g.ultBannerPos, R = 260, fade = Math.min(1, g.ultBannerTimer / 0.5);
    const grd = ctx.createRadialGradient(b.x, b.y, R * 0.2, b.x, b.y, R);
    grd.addColorStop(0, `hsla(45, 95%, 60%, ${0.04 * fade})`); grd.addColorStop(0.85, `hsla(45, 95%, 60%, ${0.14 * fade})`); grd.addColorStop(1, `hsla(45, 100%, 70%, ${0.28 * fade})`);
    ctx.fillStyle = grd;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) { const a = (i / 64) * TAU, r = R + Math.sin(a * 10 + t * 4) * 6 + Math.sin(a * 3 - t * 2) * 4; i ? ctx.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.75) : ctx.moveTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.75); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `hsla(45, 100%, 75%, ${0.75 * fade})`; ctx.lineWidth = 3; ctx.stroke();
    // the dome's top: a softer arc above the banner
    ctx.strokeStyle = `hsla(45, 100%, 80%, ${0.25 * fade})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(b.x, b.y, R, R * 0.75, 0, Math.PI, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(b.x, b.y - R * 0.15, R * 0.8, R * 0.95, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
}

/** Effects on top of the bodies. */
export function drawUltFxOver(g: any, ctx: Ctx) {
  const s = uf(g), t = g.elapsed as number, p = g.player?.pos;
  if (!p) return;

  // Ronin: a red debt tag hangs over each branded foe and counts down 3, 2, 1.
  if (g.roninDebt && g.roninDebt.t > 0) {
    const n = Math.max(1, Math.ceil(g.roninDebt.t / 0.5));
    for (const id of g.roninDebt.ids as number[]) {
      const e = g.enemies.find((o: any) => o.id === id && o.state !== "dead"); if (!e) continue;
      const x = e.pos.x, y = e.pos.y - e.size - 30, sway = Math.sin(t * 4 + id) * 0.18;
      ctx.strokeStyle = "hsla(0, 0%, 85%, 0.8)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(x + Math.sin(sway) * 14, y - 6); ctx.stroke();
      drawProp(ctx, "debttag", x + Math.sin(sway) * 14, y - 6, 26, sway, 0.5, 0.05);
      ctx.font = `900 16px ${JP}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.strokeText(String(n), x + 20, y - 12);
      ctx.fillStyle = "hsl(45, 100%, 75%)"; ctx.fillText(String(n), x + 20, y - 12);
    }
  }

  // Yamabushi: stone-skin cracks over the body glow gold, flaring when a hit is soaked up.
  if (g.ultMountainTimer > 0) {
    const glow = 0.45 + 0.25 * Math.sin(t * 5) + s.stoneHit * 0.6, fade = Math.min(1, g.ultMountainTimer / 0.3);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `hsla(45, 100%, ${60 + s.stoneHit * 25}%, ${Math.min(1, glow) * fade})`; ctx.lineWidth = 1.6 + s.stoneHit * 1.5; ctx.lineCap = "round";
    const cracks = [[[-8, -40], [-3, -30], [-6, -20]], [[6, -36], [2, -26], [7, -14], [3, -4]], [[-6, -12], [0, -6], [-4, 4]], [[8, -24], [12, -18]], [[-10, -28], [-14, -22]]];
    for (const c of cracks) { ctx.beginPath(); c.forEach(([x, y], i) => i ? ctx.lineTo(p.x + x, p.y + y) : ctx.moveTo(p.x + x, p.y + y)); ctx.stroke(); }
    ctx.restore();
  }

  // Arashi: arrows falling as streaks mixed with rain, each landing with a splash.
  if (g.ultArrowTimer > 0 && g.aimPoint) {
    const a = g.aimPoint(), fade = Math.min(1, g.ultArrowTimer / 0.3);
    ctx.save();
    ctx.strokeStyle = `hsla(210, 40%, 85%, ${0.35 * fade})`; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 40; i++) { const x = a.x + (rnd(i) - 0.5) * 320, y = a.y - 160 + ((rnd(i * 3) + t * 2.4) % 1) * 260; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 14); }
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const ph = (rnd(i * 7) + t * 3) % 1, x = a.x + (rnd(i * 11 + Math.floor(t * 3 + rnd(i * 7))) - 0.5) * 200, ty = a.y + (rnd(i * 13 + Math.floor(t * 3 + rnd(i * 7))) - 0.5) * 140;
      if (ph < 0.6) {   // an arrow streaking down
        const yy = ty - 220 * (1 - ph / 0.6);
        ctx.strokeStyle = `hsla(200, 90%, 85%, ${0.9 * fade})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 4, yy - 26); ctx.lineTo(x, yy); ctx.stroke();
      } else {   // the splash where it lands
        const k = (ph - 0.6) / 0.4;
        ctx.strokeStyle = `hsla(200, 80%, 85%, ${(1 - k) * fade})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(x, ty, 4 + 14 * k, (4 + 14 * k) * 0.4, 0, 0, TAU); ctx.stroke();
        for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x + sx * 8 * k, ty - 10 * k * (1 - k) * 4); ctx.stroke(); }
      }
    }
    ctx.restore();
  }

  // Kagebushi: shadow tendrils whip out at every foe you hit.
  for (const q of s.tendrils) {
    const e = g.enemies.find((o: any) => o.id === q.id); if (!e) continue;
    const k = q.t / 0.35, reach = Math.min(1, k * 3), a = 1 - k;
    const dx = e.pos.x - p.x, dy = e.pos.y - p.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = Math.sin(t * 20 + q.id) * 22;
    ctx.strokeStyle = `hsla(270, 70%, 8%, ${0.9 * a})`; ctx.lineWidth = 5 * (1 - k * 0.5); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + dx * 0.5 * reach + nx * w, p.y + dy * 0.5 * reach + ny * w, p.x + dx * reach, p.y + dy * reach); ctx.stroke();
    ctx.strokeStyle = `hsla(280, 90%, 60%, ${0.6 * a})`; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // Raijin: your weapon crackles with blue lightning for the whole drum-beat.
  if (g.ultThunderTimer > 0) {
    const fade = Math.min(1, g.ultThunderTimer / 0.3), f = g.player.facing;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const hx = p.x + Math.cos(f) * 10, hy = p.y - 14 + Math.sin(f) * 6;   // the weapon hand
    for (let i = 0; i < 3; i++) {
      const a = f + (Math.random() - 0.5) * 1.6, L = 18 + Math.random() * 26;
      crackle(ctx, hx, hy, hx + Math.cos(a) * L, hy + Math.sin(a) * L * 0.8, 9, `hsla(205, 100%, ${70 + Math.random() * 25}%, ${0.85 * fade})`, 1.6);
    }
    const gl = ctx.createRadialGradient(hx, hy, 0, hx, hy, 18);
    gl.addColorStop(0, `hsla(200, 100%, 80%, ${0.5 * fade})`); gl.addColorStop(1, "hsla(200, 100%, 60%, 0)");
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(hx, hy, 18, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // Yuki-onna: frozen foes sit inside an ice-crystal shell; the shell shatters when they die.
  for (const id of s.frozen) {
    const e = g.enemies.find((o: any) => o.id === id); if (!e || e.state === "dead") continue;
    const r = e.size * 1.25, x = e.pos.x, y = e.pos.y - e.size * 0.35;
    ctx.fillStyle = "hsla(195, 80%, 80%, 0.35)"; ctx.strokeStyle = "hsla(195, 100%, 92%, 0.85)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU - Math.PI / 2, rr = r * (i % 2 ? 0.85 : 1.15); i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 1.2) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 1.2); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "hsla(0, 0%, 100%, 0.7)"; ctx.beginPath(); ctx.moveTo(x - r * 0.4, y - r * 0.6); ctx.lineTo(x - r * 0.1, y - r * 0.1); ctx.stroke();
  }
  for (const q of s.shards) drawProp(ctx, "icecrystal", q.x, q.y, 12 * (1 - q.t / 0.7) + 4, q.rot, 0.5, 0.5);

  // Sohei: each pulse is a golden ring of written prayers pushing outward.
  const SUTRA = "南無阿弥陀仏南無阿弥陀仏南無阿弥陀仏";
  for (const r of s.rings) {
    const k = r.t / 0.9, R = 20 + 150 * (1 - Math.pow(1 - k, 2)), a = 1 - k;
    ctx.strokeStyle = `hsla(45, 100%, 65%, ${0.5 * a})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, TAU); ctx.stroke();
    ctx.font = `700 13px ${JP}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = 0; i < SUTRA.length; i++) {
      const an = (i / SUTRA.length) * TAU + r.t * 0.8;
      ctx.save(); ctx.translate(p.x + Math.cos(an) * R, p.y + Math.sin(an) * R); ctx.rotate(an + Math.PI / 2);
      ctx.fillStyle = `hsla(45, 100%, 75%, ${a})`; ctx.fillText(SUTRA[i], 0, 0); ctx.restore();
    }
  }

  // Kunoichi: a silk ribbon and a scatter of petals follow each afterimage.
  if (g.ultPhantomTimer > 0 && g.ultPhantomImages) {
    (g.ultPhantomImages as any[]).forEach((img, i) => {
      const tr = img.trail as { x: number; y: number; a: number }[];
      if (tr.length > 2) {
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        for (const [w, l, al] of [[7, 62, 0.35], [2.5, 85, 0.85]] as const) {
          ctx.strokeStyle = `hsla(${325 + i * 15}, 90%, ${l}%, ${al})`; ctx.lineWidth = w;
          ctx.beginPath();
          tr.forEach((q, k) => { const wav = Math.sin(k * 0.7 + t * 10) * 4; k ? ctx.lineTo(q.x + wav, q.y - 16 + wav) : ctx.moveTo(q.x, q.y - 16); });
          ctx.stroke();
        }
      }
      tr.forEach((q, k) => {
        if (k % 4) return;
        const dx = (rnd(k + i * 50) - 0.5) * 26, dy = (rnd(k * 3 + i) - 0.5) * 20 + (1 - q.a) * 14;
        ctx.fillStyle = `hsla(${335 + rnd(k) * 20}, 80%, 82%, ${q.a * 0.9})`;
        ctx.beginPath(); ctx.ellipse(q.x + dx, q.y - 10 + dy, 3.5, 2, t * 3 + k, 0, TAU); ctx.fill();
      });
    });
  }

  // Kabuki: crits flash a red-and-white kumadori mark on the foe.
  for (const m of s.marks) {
    const k = m.t / 0.45, a = 1 - k, sc = 1 + k * 0.5;
    ctx.save(); ctx.translate(m.x, m.y - 10); ctx.scale(sc, sc);
    ctx.fillStyle = `hsla(0, 0%, 97%, ${a})`; ctx.beginPath(); ctx.ellipse(0, 0, 13, 15, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `hsla(355, 90%, 48%, ${a})`; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (const sx of [-1, 1]) {   // the red sweeps of kumadori make-up
      ctx.beginPath(); ctx.moveTo(sx * 3, -2); ctx.quadraticCurveTo(sx * 10, -10, sx * 12, -16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx * 4, 4); ctx.quadraticCurveTo(sx * 10, 8, sx * 11, 13); ctx.stroke();
    }
    ctx.fillStyle = `hsla(0, 0%, 8%, ${a})`; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 4.5, -3, 2.4, 1.2, sx * 0.3, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  // Bakuto: the two dice float above you showing the roll for as long as it lasts.
  if (s.dice) {
    const d = s.dice, fade = Math.min(1, d.t / 0.2) * Math.min(1, (d.life - d.t) / 0.3);
    for (let i = 0; i < 2; i++) {
      const v = i ? d.d2 : d.d1, x = p.x + (i ? 13 : -13), y = p.y - 66 + Math.sin(t * 3 + i) * 3;
      ctx.save(); ctx.globalAlpha *= fade; ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + i) * 0.15);
      ctx.fillStyle = d.kind === "high" ? "hsl(45, 95%, 62%)" : "hsl(40, 30%, 94%)"; ctx.strokeStyle = "hsl(30, 30%, 20%)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-9, -9, 18, 18, 4); ctx.fill(); ctx.stroke();
      const pip = (px: number, py: number) => { ctx.fillStyle = v === 1 ? "hsl(355, 85%, 50%)" : "hsl(30, 30%, 15%)"; ctx.beginPath(); ctx.arc(px * 4.5, py * 4.5, v === 1 ? 2.8 : 1.6, 0, TAU); ctx.fill(); };
      const P: Record<number, number[][]> = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
      for (const [px, py] of P[v]) pip(px, py);
      if (d.kind === "low" && d.t > 0.3) {   // a low roll cracks the dice in two
        ctx.strokeStyle = "hsl(0, 0%, 10%)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-3, -9); ctx.lineTo(1, -2); ctx.lineTo(-2, 3); ctx.lineTo(2, 9); ctx.stroke();
      }
      ctx.restore();
    }
  }
  for (const c of s.coins) if (c.t > 0) { ctx.save(); ctx.globalAlpha *= Math.min(1, (1.4 - c.t) / 0.3); drawProp(ctx, "koban", c.x, c.y, 14, Math.sin(c.rot) * 0.6, 0.5, 0.5); ctx.restore(); }

  // Rikishi: the ring's straw rope glows, and a big count marks each stomp.
  const st = g.nc;
  if (st && st.stomps > 0) {
    const R = 270 * (g.areaMul ? g.areaMul() : 1), pulse = 0.5 + 0.5 * Math.sin(t * 8);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `hsla(45, 100%, 65%, ${0.25 + 0.3 * pulse})`; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  for (const q of s.stomps) {
    const k = q.t / 1.1, a = Math.max(0, 1 - k);
    ctx.strokeStyle = `hsla(30, 40%, 75%, ${0.6 * a})`; ctx.lineWidth = 6 * a;   // dust shockwave
    ctx.beginPath(); ctx.ellipse(q.x, q.y + 10, 40 + 240 * k, (40 + 240 * k) * 0.5, 0, 0, TAU); ctx.stroke();
    const sc = 1 + (1 - Math.min(1, q.t * 5)) * 0.8;
    ctx.font = `900 ${Math.round(46 * sc)}px ${JP}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 6; ctx.strokeStyle = `rgba(0,0,0,${0.85 * a})`; ctx.strokeText(String(q.n), q.x, q.y - 78);
    ctx.fillStyle = `hsla(40, 100%, 70%, ${a})`; ctx.fillText(String(q.n), q.x, q.y - 78);
  }

  // Sumi-e: the ink tiger wobbles like wet brush strokes and drips ink as it runs.
  if (st && st.pets) for (const q of st.pets) {
    if (q.kind !== "tiger") continue;
    ctx.save();
    for (let i = 0; i < 4; i++) {   // drips falling off it
      const ph = (t * 1.6 + i * 0.27 + q.hx) % 1, x = q.x + (rnd(i + Math.floor(t * 1.6 + i * 0.27)) - 0.5) * 36, y = q.y - 10 + ph * 26;
      ctx.fillStyle = `rgba(10, 8, 12, ${0.8 * (1 - ph)})`;
      ctx.beginPath(); ctx.ellipse(x, y, 1.8, 2.8 + ph * 2, 0, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = "rgba(10, 8, 12, 0.55)"; ctx.lineWidth = 3; ctx.lineCap = "round";   // wet brush outline, wobbling
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU, r = 22 + Math.sin(a * 4 + t * 9) * 3; i ? ctx.lineTo(q.x + Math.cos(a) * r * 1.3, q.y - 14 + Math.sin(a) * r * 0.7) : ctx.moveTo(q.x + Math.cos(a) * r * 1.3, q.y - 14 + Math.sin(a) * r * 0.7); }
    ctx.stroke();
    ctx.restore();
  }

  // Onmyoji: a ring of paper talismans orbits the vortex and burns away, one by one, as the 5s run down.
  if (g.ultSpiritTempestTimer > 0) {
    const full = g.ultSpiritTempestMax || 5, left = g.ultSpiritTempestTimer, N = 12;
    const R = (g.hasUltPerk && g.hasUltPerk("ultc_onmyoji") ? 380 : 280) * 0.55, alive = (left / full) * N;
    for (let i = 0; i < N; i++) {
      const burn = alive - i;   // >1 whole, 0..1 burning, <0 gone
      if (burn <= 0) continue;
      const a = (i / N) * TAU + t * 1.3, x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R * 0.8;
      const b = Math.min(1, burn);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2 + Math.sin(t * 4 + i) * 0.15);   // an ofuda: paper strip, red seal, ink
      ctx.fillStyle = "hsl(45, 45%, 92%)"; ctx.strokeStyle = "hsl(355, 70%, 45%)"; ctx.lineWidth = 1.5;
      ctx.fillRect(-6, -13, 12, 26 * Math.min(1, b + 0.25)); ctx.strokeRect(-6, -13, 12, 26 * Math.min(1, b + 0.25));
      ctx.fillStyle = "hsl(355, 75%, 45%)"; ctx.beginPath(); ctx.arc(0, -7, 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = "hsl(0, 0%, 10%)"; ctx.fillRect(-1, -2, 2, 10 * Math.min(1, b + 0.25));
      ctx.restore();
      if (b < 1) {   // the one burning now: a flame eating it from the bottom
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        const gr = ctx.createRadialGradient(x, y, 0, x, y, 14);
        gr.addColorStop(0, `hsla(30, 100%, 65%, ${1 - b})`); gr.addColorStop(1, "hsla(15, 100%, 50%, 0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
  }
}

/** Screen-edge effects (drawn in world space over the camera view). */
export function drawUltFxScreen(g: any, ctx: Ctx) {
  const s = uf(g);
  // Kagebushi: the edges of the screen darken while Shadow Consume runs, pulsing harder with each kill that feeds it.
  if (g.ultShadowConsumeTimer > 0) {
    const W = g.width, H = g.height, cx = g.cameraX + W / 2, cy = g.cameraY + H / 2;
    const fade = Math.min(1, g.ultShadowConsumeTimer / 0.4), depth = Math.min(0.85, 0.45 + s.kageKills * 0.04 + s.kagePulse * 0.25);
    const v = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.25, cx, cy, Math.max(W, H) * 0.7);
    v.addColorStop(0, "hsla(270, 60%, 4%, 0)"); v.addColorStop(1, `hsla(270, 60%, 4%, ${depth * fade})`);
    ctx.fillStyle = v; ctx.fillRect(g.cameraX - 50, g.cameraY - 50, W + 100, H + 100);
  }
}

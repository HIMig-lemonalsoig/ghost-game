import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  GhostGame, CLASSES, SECONDARIES, DASH_STRIKES, CLASS_WEAPON_OPTIONS,
  rollShopOffer, CONSUMABLES, loadRun, clearSavedRun, audio,
} from "./GhostGame";

function createGame() {
  const canvas = document.createElement("canvas");
  vi.spyOn(canvas, "getContext").mockReturnValue({} as CanvasRenderingContext2D);
  const game = new GhostGame(canvas);
  game.resize(1280, 1800, 1);
  return game;
}

describe("consolidated game systems", () => {
  beforeEach(() => {
    vi.spyOn(audio, "play").mockImplementation(() => {});
    clearSavedRun();
  });
  afterEach(() => vi.restoreAllMocks());

  it("starts every class with its selected weapon pair", () => {
    for (const cls of CLASSES) {
      const game = createGame();
      const [first, second] = CLASS_WEAPON_OPTIONS[cls.id];
      game.start(cls.id, first);
      game.equipWeapons([first, second]);
      expect(game.stats.classId).toBe(cls.id);
      expect(game.stats.secondaryIds).toEqual([first, second]);
      expect(SECONDARIES[first].id).toBe(first);
      expect(game.enemies.length).toBeGreaterThan(0);
    }
  });

  it("rolls unique shop offers for the equipped weapons", () => {
    const offer = rollShopOffer(6, ["katana", "yumi"]);
    expect(offer).toHaveLength(6);
    expect(new Set(offer.map(item => item.effect)).size).toBe(6);
    const weaponUpgrades = offer.filter(item => /^dmg_/.test(item.effect));
    for (const item of weaponUpgrades) {
      expect(item.effect).toMatch(/^dmg_(katana|yumi)_(common|rare|leg)$/);
    }
  });

  // 3.23 fairness: a MAXED tank build (full thorns, shrug-off, guard, defense, HP) that only
  // holds its shield and never swings must still die, and sooner on harder difficulties.
  it("a maxed block-only tank still dies, faster on harder difficulties", () => {
    const survived: Record<string, number> = {};
    for (const diff of ["easy", "normal", "death"] as const) {
      const game = createGame();
      game.difficulty = diff;
      game.start("sohei", "tate");
      game.equipWeapons(["tate", "katana"]);
      game.stats.secondaryActiveSlot = 0;
      const P = game.perks;
      Object.assign(P, { thorns: 1.5, shrugStacks: 6, blockRegen: P.blockRegen + 4, defense: 120, hpRegen: P.hpRegen + 2, guardDrainMul: 0.36, riposte: 3 });
      P.blockHpBase += 80; P.maxHpBonus += 150;
      game.player.maxHp = 100 + P.maxHpBonus; game.player.hp = game.player.maxHp;
      let t = 0;
      while (t < 1200 && game.stats.state !== "defeat" && game.stats.state !== "victory") {
        if (game.stats.state === "levelup") game.skipLevelUp();
        else if (game.stats.state === "shop") game.closeShop();
        else if (game.stats.state !== "playing") break;
        game.input.blockHeld = true;
        game.update(1 / 30);
        t += 1 / 30;
      }
      expect(game.stats.state, diff).toBe("defeat");
      survived[diff] = t;
    }
    expect(survived.easy).toBeGreaterThan(survived.normal);
    expect(survived.normal).toBeGreaterThan(survived.death);
  }, 120_000);

  // 3.24: attacking during / right after a dash does the active weapon's dash strike.
  it("every weapon has a working dash strike", () => {
    for (const id of Object.keys(SECONDARIES) as (keyof typeof SECONDARIES)[]) {
      expect(DASH_STRIKES[id], id).toBeTruthy();
      const game = createGame();
      game.start("samurai", "katana");
      game.equipWeapons(id === "katana" ? ["katana", "yumi"] : [id, "katana"]);
      game.stats.secondaryActiveSlot = 0;
      const p = game.player;
      // One foe right in the dash's path, the rest far away.
      game.enemies.forEach((e, i) => { e.pos.x = p.pos.x + (i === 0 ? 130 : 2000); e.pos.y = p.pos.y; e.state = "chase" as typeof e.state; });
      const target = game.enemies[0];
      const hp0 = target.hp;
      p.facing = 0;
      game.input.mouseAim = false;
      game.input.parryPressed = true; game.input.parry = true;
      game.update(1 / 60);
      game.input.parryPressed = false; game.input.parry = false;
      game.update(1 / 60);
      game.input.attackPressed = true;
      game.update(1 / 60);
      game.input.attackPressed = false;
      for (let i = 0; i < 60; i++) game.update(1 / 60);
      expect(game.run.dashStrikes, id).toBe(1);
      if (id !== "smoke_bomb") expect(target.hp < hp0 || target.state === "dead", `${id} hit`).toBe(true);
    }
  });

  it("saves and restores a run including weapons and consumables", () => {
    const game = createGame();
    game.start("samurai", "katana");
    game.equipWeapons(["katana", "tate"]);
    game.stats.mon = 123;
    game.stats.consumables[0] = CONSUMABLES.rice_ball.id;
    game.persistResumeSnapshot();
    const saved = loadRun();
    expect(saved).not.toBeNull();
    if (!saved) throw new Error("Run was not saved");
    const restored = createGame();
    restored.resumeFromSave(saved);
    expect(restored.stats.mon).toBe(123);
    expect(restored.stats.secondaryIds).toEqual(["katana", "tate"]);
    expect(restored.stats.consumables[0]).toBe("rice_ball");
  });
});
// ─── Patch notes ─────────────────────────────────────────────────────────────
// Newest first. Each line is tagged so the screen can colour it:
//   new    – a feature or content that wasn't there before
//   buff   – something got stronger / easier for the player
//   nerf   – something got weaker / harder for the player
//   change – reworked or rebalanced without a clear up/down
//   fix    – a bug fix
// Add a new entry at the top for every update (and bump the version).

export type NoteTag = "new" | "buff" | "nerf" | "change" | "fix";
export interface PatchNote { version: string; date: string; title: string; kanji: string; summary: string; lines: [NoteTag, string][]; }

export const PATCH_NOTES: PatchNote[] = [
  {
    version: "3.25", date: "2026-12-03", title: "Two Blades", kanji: "二",
    summary: "Local co-op: two players on one screen, no internet needed (works in the offline file too).",
    lines: [
      ["new", "Local co-op: pick \"2 players\" under Difficulty on the class screen. Player 1 plays as normal (WASD + mouse). Player 2 uses a controller (the second one if two are plugged in), or the arrow keys with . to attack and / to dash."],
      ["new", "Player 2 is a second samurai with a katana and a dash. With a controller, aim with the right stick; otherwise Player 2 swings at the nearest foe."],
      ["new", "The team shares levels, perks, shop items, coins and heals. XP orbs fly to whichever player is closer."],
      ["new", "Going down: if one player runs out of HP, they go down instead of dying. The other stands next to them for 3 seconds to revive them at 40% HP. If both go down, the run ends. Second Wind still saves Player 1 first."],
      ["new", "Each enemy chases whichever player is closer. The camera frames both players, and you can't drift further apart than the screen."],
      ["change", "With two players, enemies have 40% more HP."],
    ],
  },
  {
    version: "3.24", date: "2026-12-03", title: "Strike from the Dash", kanji: "閃",
    summary: "Attack during a dash, or right after it, to do a dash strike. Every weapon has its own.",
    lines: [
      ["new", "Dash strikes: press attack while dashing or up to 0.25s after the dash for a special move with your active weapon. One per dash. It uses that weapon's normal cooldown (and ammo for thrown and shot weapons)."],
      ["new", "Katana: Iaidō Cut slices every foe along your dash path. Ōdachi: Full Moon, a wide sweep all around you. Ono: Splitting Leap, a slam that staggers fast. Tate: Shield Charge knocks foes back, stuns them and gives brief invulnerability."],
      ["new", "Jutte: Disarm, a lunging jab that stuns. Twin Sai: Twin Fangs, two quick stabs. Tessen: Gale Fan hurls foes away. Flame Spear: Blazing Lunge, a long burning thrust."],
      ["new", "Yumi: Power Shot (piercing, 2× damage). Crossbow: Breaching Bolt (piercing, 1.8×). Kunai: a fan of five. Shuriken Wheel: three wheels. Blowgun: three poison darts. Kusarigama: Reaping Hook (1.5×)."],
      ["new", "Smoke Bomb: smoke where you started and where you land, blinding foes nearby. Tetsubishi: three caltrop bursts along your dash path."],
      ["new", "A thrown or shot weapon with no ammo uses the katana's dash strike instead."],
      ["new", "The pause screen shows your current dash strike."],
    ],
  },
  {
    version: "3.23", date: "2026-12-03", title: "Shield and Thorn", kanji: "盾",
    summary: "Blocking, thorns and stagger reworked so tank builds are strong but fair, and harder on harder difficulties. New defense perks and shop items.",
    lines: [
      ["change", "Blocking: holding block no longer makes you invulnerable. Your guard soaks a share of each hit (90% on Easy down to 55% on Death) until the guard pool runs out. A guard you aren't holding still soaks 60% of that."],
      ["new", "Shield parry: raise your block just before a hit lands to cancel it completely, stun the attacker and throw the hit back at them. The window is 0.30s on Easy down to 0.12s on Death, and you can parry again after 0.6s."],
      ["new", "Thorns now work for every build, not just the Sōhei: foes that hit you take a share of the hit back. Thorns still work while you block (at half strength), and when a shield absorbs a hit. Bosses take a capped amount per hit."],
      ["new", "Stagger: every enemy has a hidden poise bar. Heavy weapons empty it quickly; when it breaks the enemy is stunned for over a second (\"Stagger!\"). Bigger enemies and bosses have bigger bars, a boss's bar grows after each break, and harder difficulties have bigger bars."],
      ["change", "Hitstun: a normal hit now makes enemies flinch only briefly, so light weapons can't stun-lock. Long stuns come from staggers and parries."],
      ["new", "Defense perks: Iron Wall (+block HP and regen, lets any build block), Steady Guard (guard drains slower), Thorn Mail and Bramble Armor (thorns), Stone Ward (chance to shrug off a hit), Riposte (a parry slashes everything around you), Frozen Guard (foes you block or parry are slowed)."],
      ["new", "Shop: Bramble Charm (thorns), Stone Amulet (shrug-off chance), Lacquered Guard (block HP and regen)."],
      ["change", "Perfect Guard now also widens the shield-parry window."],
      ["nerf", "Damage reduction: everything that cuts the damage you take now stacks up to a cap per difficulty: 85% on Easy, 80% Medium, 75% Normal, 65% Hard, 55% Death."],
      ["nerf", "Healing is weaker on Hard (85%) and Death (70%). Easy, Medium and Normal are unchanged."],
      ["change", "Sōhei: their built-in thorns now use the new thorns stat (60%)."],
      ["new", "Pause screen: shows guard soak, parry window, guard drain, thorns, shrug-off chance, Riposte and your damage-reduction cap."],
    ],
  },
  {
    version: "3.22.5", date: "2026-12-03", title: "Dressed to Fit", kanji: "装",
    summary: "Cosmetics now fit the Kitsune properly.",
    lines: [
      ["fix", "Kitsune: hats, helmets and headbands sit on her head instead of floating above and behind it, and masks cover her face instead of the back of her head. Fixed for standing, running, walking, every attack, and the front and back views."],
      ["fix", "Kitsune: headgear is sized to her smaller head."],
      ["fix", "Kitsune: capes, scarves and banners now show. Her tails used to hide them completely; now they drape across her back, over the tails."],
    ],
  },
  {
    version: "3.22.4", date: "2026-11-29", title: "Choose Your Steel", kanji: "選",
    summary: "Buying a weapon in the shop now asks first and lets you pick which weapon it replaces. Multi-shot volleys no longer multiply damage.",
    lines: [
      ["new", "Shop: buying a weapon opens a confirm box. With an empty slot, press Buy (Enter). With both slots full, pick which weapon to replace (1 or 2), or Cancel (Esc). Nothing is charged until you choose."],
      ["nerf", "Volleys: extra shots now share the volley's damage instead of each hitting for full. An evolution's extra shot (Raiden Bow, Shadow Fan, Siege Repeater) adds 60% of a shot, and each +projectile perk or Full Quiver adds 40%. A 5-arrow Raiden Bow volley now deals 3x one arrow in total, down from 5x."],
      ["change", "Extra Kunai and Full Quiver now say that extra shots share the volley's damage."],
    ],
  },
  {
    version: "3.22.3", date: "2026-11-29", title: "Every Number", kanji: "数",
    summary: "The pause screen's Stats panel now shows every stat your build has, not just the basics.",
    lines: [
      ["new", "Pause screen: burn, poison, bleed and lightning chance now show next to chill chance, along with burn, poison and bleed damage, poison ramp, burn spread, and lightning damage and stun."],
      ["new", "Pause screen also shows class damage, bonus damage vs stunned or slowed foes, executioner, dash and deflect damage, ultimate power and charge, attack range and arc, knockback, projectile speed, reload speed, extra ammo, per-weapon damage, ability haste, dash cooldown, cooldown per kill, damage taken, block HP and regen, heal on kill, heal per wave, stealth-kill heal, invulnerability after a hit, Second Wind, coin gain and elite bounty."],
      ["change", "Each extra stat only appears once you have it, so a fresh run's list stays short. \"Weapon dmg\" is now called \"Secondary damage\"."],
    ],
  },
  {
    version: "3.22.2", date: "2026-11-29", title: "The Full Report", kanji: "録",
    summary: "The Balance report now records every finished run, wins included, with the full story of how it went.",
    lines: [
      ["new", "Balance report: each finished run now lists the class, difficulty, win or death (and what killed you), run time, level, damage dealt and taken, lowest HP, close calls (times you dropped to 20% HP or less), and how many ultimates you used."],
      ["new", "Balance report: each run also shows what did the most damage, the full damage-by-source split, what hurt you most, your weapons and evolutions, every perk you picked and every shop item you bought."],
      ["fix", "Winning a run now counts in the Balance report. Before, only deaths were recorded. A win that goes on into Endless stays one run."],
      ["change", "If the clipboard is blocked, Copy JSON shows the data in a box you can copy by hand."],
    ],
  },
  {
    version: "3.22.1", date: "2026-11-28", title: "Heavier Ultimates", kanji: "重",
    summary: "Ultimates can take a bigger bite out of bosses.",
    lines: [
      ["buff", "One ultimate can now take up to 15% of a boss's max HP (was 12%). Damage past the cap still shows \"Resists\"."],
    ],
  },
  {
    version: "3.22", date: "2026-11-28", title: "Part of the Warrior", kanji: "一体",
    summary: "On the Samurai body, nine weapons are now drawn into the character itself, the way the katana always was.",
    lines: [
      ["new", "Ōdachi, war axe, twin sai, flame spear, tate shield, kusarigama, yumi, war fan and jutte each have their own pixel-art stance, run and attack on the Samurai body: the weapon is part of the drawing, carried the whole time and used with its own motion (a two-handed chop, a double sai stab, a lunging spear thrust, a shield bash, a whirling chain throw, a full bow draw, a fan that snaps open as it sweeps)."],
      ["change", "Kunai, shuriken, smoke bombs, caltrops, the crossbow and the blowgun keep the hand-held version: they are too small to read when drawn into the body, so they stay in the fist where you can see them."],
      ["change", "The other bodies (Commander, Archer, Kitsune, Karasu, Tengu) still use the hand-held version for now."],
    ],
  },
  {
    version: "3.21", date: "2026-11-28", title: "In the Thick of It", kanji: "戦",
    summary: "Sixteen ultimates got a new in-fight look, picked by players, and every effect lasts exactly as long as its ult.",
    lines: [
      ["new", "Shinobi: you become a dark silhouette trailing faint afterimages. Ronin: a red debt tag hangs over each branded foe and counts down 3, 2, 1. Yamabushi: golden cracks glow across your stone skin, flaring with every hit it soaks up."],
      ["new", "Arashi: arrows streak down through the rain where you aim and splash where they land. Hatamoto: a golden dome covers the banner, its edge rippling like cloth. Kunoichi: silk ribbons and petals follow each afterimage."],
      ["new", "Kagebushi: shadow tendrils whip out at every foe you hit, and the screen edges darken, deeper with every kill that feeds it. Raijin: your weapon crackles with blue lightning for the whole 6 seconds."],
      ["new", "Yuki-onna: frozen foes sit inside an ice shell that shatters into shards when they die. Sohei: every prayer pulse is a golden ring of written prayers. Kappa: the wave has a foaming crest with fish leaping from it, and leaves puddles where it drops its catch."],
      ["new", "Kabuki: crits flash a red-and-white kumadori face on the foe, and the spotlight dims as the 5 seconds run out. Bakuto: the two dice float above you showing the roll; a jackpot rains gold koban, a low roll cracks the dice."],
      ["new", "Rikishi: the ring's rope glows, each stomp cracks the ground with a dust shockwave and a big 1, 2, 3 count. Sumi-e: the ink tiger wobbles like wet brush strokes and drips ink. Onmyoji: a ring of paper talismans orbits the vortex and burns away one by one as the 5 seconds count down."],
    ],
  },
  {
    version: "3.20", date: "2026-11-28", title: "Sixteen Stages", kanji: "舞台",
    summary: "Sixteen ultimates now have their own cutscene, built from the players' picks.",
    lines: [
      ["new", "Ronin: the blade is drawn across the palm and the blood drips into three red debt seals."],
      ["new", "Yamabushi: a conch shell is blown as a mountain range rises behind. Arashi: the bow points to the sky, storm clouds roll in and lightning lights the archer, then the rain starts."],
      ["new", "Hatamoto: the clan banner unfurls as war drums hit. Kunoichi: a fan hides half her face, and three coloured silhouettes step out, glitching from the speed."],
      ["new", "Kagebushi: darkness spreads from the feet and swallows the body until only red eyes are left. Raijin: a ring of taiko drums is struck one by one, each hit sparking lightning."],
      ["new", "Yuki-onna: she breathes frost across the screen as her kimono turns to ice. Sohei: a bronze prayer wheel spins while its sutra lights up, glyph by glyph."],
      ["new", "Kappa: a bow spills the water from its head dish into a river that rolls across the screen. Kabuki: the striped curtain pulls open, the clappers crack, and the camera pushes in on the mie pose."],
      ["new", "Bakuto: the dice cup slams down on a tatami mat and the dice tumble out showing the roll. Rikishi: salt is thrown into the ring, then the high stomp cracks the clay."],
      ["new", "Sumi-e Painter: a tiger is painted stroke by stroke, blinks, and leaps off the paper. Onmyoji: a five-point seal draws itself in light and paper talismans fly out."],
    ],
  },
  {
    version: "3.19.2", date: "2026-11-28", title: "Fitting Steel", kanji: "寸",
    summary: "Weapons are sized to the body that holds them, and the first one-of-a-kind ult cutscene.",
    lines: [
      ["fix", "Held weapons were too big for the pixel-art bodies (the ōdachi was as tall as the character). Every weapon is now sized against the body: the ōdachi is a long two-hander, the axe mid-length, fans, jutte and sai fit in one hand. Evolved art no longer draws a third longer than the base weapon."],
      ["new", "Ult cutscenes can now be one of a kind per class, with their own props, camera and timing."],
      ["new", "Shinobi — Shadow Step: the camera pushes in on the mask, a kunai is flicked straight at you, and a puff of smoke leaves only two glowing eyes under a crescent moon."],
    ],
  },
  {
    version: "3.19.1", date: "2026-11-28", title: "Every Hand", kanji: "手",
    summary: "All six pixel-art bodies now hold every weapon in their fist, with the same per-weapon motions as the Samurai.",
    lines: [
      ["new", "The Commander, Archer, Kitsune, Karasu and Tengu bodies hold the weapon you have equipped: grip in the fist, carried over the back from behind, and swung, thrust, thrown or aimed with a motion made for that weapon."],
      ["new", "Each body has its own chop, quick slash, rising cut, thrust, shield bash, knife flick, underhand toss, chain throw, bow draw, crossbow shot and blowgun puff."],
      ["change", "The Kitsune keeps her nine-tailed run when heading up the screen; her weapon is carried behind her."],
    ],
  },
  {
    version: "3.19", date: "2026-11-28", title: "In Hand", kanji: "握",
    summary: "The Samurai body now really holds every weapon, with a motion made for each one.",
    lines: [
      ["new", "Samurai-bodied classes hold the weapon in their fist: the grip sits exactly in the hand on every frame, and the fist is drawn over the handle. From behind, the weapon is carried over the back."],
      ["new", "A motion for each kind of weapon: a two-handed overhead chop for the ōdachi and war axe, quick slashes that alternate with rising cuts for the war fan and jutte, a lunging thrust for the flame spear and twin sai, and a shield bash."],
      ["new", "Kunai are held one or two at a time between the fingers (no more bundle of three), cocked behind the head and flicked; they leave the hand on release. Shuriken are flicked the same way, smoke bombs and caltrops are tossed underhand, and the kusarigama's weight whirls overhead before the throw."],
      ["new", "The bow is drawn to the cheek and loosed, the crossbow is raised to the shoulder and fired, and the blowgun goes to the mouth for each dart."],
      ["change", "Evolved weapons show their evolved art in the hand. The other bodies (Commander, Archer, Kitsune, Karasu, Tengu) get the same treatment next."],
    ],
  },
  {
    version: "3.18.2", date: "2026-11-28", title: "The Full Tempest", kanji: "霊",
    summary: "Spirit Tempest's vortex now lasts as long as the ult does.",
    lines: [
      ["fix", "Onmyoji: the Spirit Tempest swirl used to disappear about halfway through the 5s pull. It now spins for the whole ult (longer with Lingering Power) and covers the real pull radius, including the bigger one from its ult perk."],
      ["change", "The vortex is bolder: four spiral arms that read on any ground, a dashed edge showing how far it pulls, a ring that drains as the ult runs out, and spirit motes drifting into the centre."],
      ["fix", "The spirit orb left at the cast site now lasts as long as the ult, too."],
    ],
  },
  {
    version: "3.18.1", date: "2026-11-28", title: "Fitted Gear", kanji: "整",
    summary: "Hats sit on heads, capes are full-length, and the Dokkaebi horde really charges.",
    lines: [
      ["fix", "Hats and helmets now sit on the head instead of floating above it: each piece has its own fit (kasa and jingasa sit on the brow, the komusō basket covers the head instead of towering over it, kabuto rest down over the head)."],
      ["fix", "Capes and cloaks hang from the shoulders to the knees instead of stopping at the waist; scarves are a little larger."],
      ["fix", "Headgear lines up better on the Kitsune, whose ears used to pull hats forward."],
      ["change", "Cursed Horde: five horned goblin ghosts now rise behind the Dokkaebi in a V and charge straight across the arena, trampling and cursing everything in their path (it used to be homing orbs, much like Nine Tails)."],
    ],
  },
  {
    version: "3.18", date: "2026-11-28", title: "Steel in Hand", kanji: "握",
    summary: "Pixel-art characters now hold and use whatever weapon you have equipped.",
    lines: [
      ["new", "Every pixel-art body has a weaponless version. With anything but the katana in hand, your character puts the katana away and holds the real weapon instead."],
      ["new", "Melee weapons are swung from the shoulder along the real hit arc with a full-body slash; the flame spear and twin sai thrust with a lunge."],
      ["new", "Kunai, shuriken, smoke bombs, caltrops and the kusarigama sit in your hand, then get wound up behind the head and thrown with an overhand throw."],
      ["new", "Bows, the crossbow and the blowgun are raised to the shoulder and aimed where you point; the bow stands upright across the shot."],
      ["change", "Nine Tails on the pixel-art Kitsune no longer draws a second set of tails: her own tails catch foxfire, with a burning outline, a pulsing glow and rising embers."],
      ["fix", "The Kitsune's tails no longer melt into a single blob when running up the screen: the back view was redrawn with nine separate, swaying tails."],
    ],
  },
  {
    version: "3.17", date: "2026-11-27", title: "The Ghost's Wardrobe", kanji: "装",
    summary: "Cosmetics now work on pixel-art characters, and 34 new Tsushima-inspired pieces join the Wardrobe.",
    lines: [
      ["new", "Outfits dye your pixel-art character: armor plates take the outfit's colour and the cords and trim take its accent, while skin, steel and the outline stay untouched."],
      ["new", "Headgear and back pieces have pixel art and follow your head every frame: hats and helmets sit on top, masks cover the face (not from behind), and capes and banners stream behind you as you run."],
      ["new", "10 new outfits: Sakai Clan, Ronin, Iki Island, Sarugami, Ghost, Kensei, Gosaku's, Mongol Raider, Lord Shimura's and Tadayori's armor."],
      ["new", "8 new headgear: Ghost Mask, Dragon Kabuto, Mongol Helm, Komusō Basket, Jingasa, Hannya Mask, Sakai Clan Kabuto and Sarugami Helm."],
      ["new", "5 new sword kits, each with its own slash colour: Sakai Steel, Ghost Kit, Kensei Kit, Iki Tide and Sarugami Fang."],
      ["new", "11 new back pieces: Sakai Sashimono and Blossom Banner war banners, Straw Mino, Wolf Mantle, Ghost Cloak, Mongol War Cape, Shimura Cape, Bamboo Cape, Ember Scarf, Crane Cloak and Storm Cloak."],
      ["change", "The Sash slot is now called Back. The Wardrobe preview shows your pixel-art character wearing the look, and so does the ult cutscene."],
    ],
  },
  {
    version: "3.16", date: "2026-11-27", title: "Signature Moves", kanji: "奥",
    summary: "Every class's ultimate is now performed by your pixel-art character.",
    lines: [
      ["new", "The ult cutscene shows your own character, large, performing its signature move with a glow in your class colour: the Kensei's iaijutsu draw, the Tetsu-bo's earth-cracking slam, the Kitsune's foxfire spell, the Archer's charged shot and more."],
      ["new", "19 hand-checked ult moves across all six bodies: draw, crouch-dash, sky raise, whirlwind spin, guard, aimed release, lunge, spell, banner/blade plant and ground slam. Each class plays the move that matches its ultimate."],
      ["new", "In the fight, your character plays the same move for the ult's opening moment instead of the old drawn weapon pose."],
      ["change", "Frames that broke the look were cut (a smeared draw frame, a crouch that turned into someone else, a flickering cast, a ghosted slam)."],
    ],
  },
  {
    version: "3.15", date: "2026-11-27", title: "The Armoury", kanji: "武",
    summary: "Every weapon and every evolution has pixel art.",
    lines: [
      ["new", "All 16 weapons have pixel-art icons: katana, yumi, kunai, smoke bomb, caltrops, kusarigama, crossbow, war fan, jutte, ono, shuriken, flame spear, twin sai, ōdachi, blowgun and tate shield. They replace the kanji in the hotbar, the class weapon picker and the evolution list."],
      ["new", "All 16 evolutions have their own art: the jade Kusanagi, lightning Raiden Bow, phoenix-winged lance, crescent Moon Cleaver, castle-crest Fortress Wall and the rest. The icon changes the moment a weapon evolves."],
      ["new", "In a fight, pixel-art bodies swing the real weapon along the slash arc, and hold bows, crossbows and blowguns pointed where you aim (they kick back when they fire)."],
      ["change", "Hotbar icons dim and refill on cooldown just like the kanji did. Turning off Pixel-art characters brings the kanji back."],
    ],
  },
  {
    version: "3.14", date: "2026-11-27", title: "The Shogun Rises", kanji: "将",
    summary: "The final boss, your summons and the last old-style enemy get pixel art.",
    lines: [
      ["new", "The Shogun (final boss): a towering warlord in black and crimson lacquered armour, a horned kabuto with a gold crescent, a red oni mask and a flowing crimson cape. He stalks you, cleaves with a giant crimson crescent slash and falls to one knee before collapsing. His nameplate now reads The Shogun."],
      ["new", "Your copies are now copies of you: Kagemusha's Twin Shadows clone is a blue ink double of your character, Kunoichi's Phantom Dance afterimages are pink-outlined copies with fading trails, smoke decoys are dark doubles, and Teppō's ghost gunners are blue ink ranks of you."],
      ["new", "Pets: Takajō's hawk flaps beside you, Karakuri turrets are red-lacquered clockwork crossbows that wind and fire, and Sumi-e's Living Ink summons a striped spirit tiger. Ult summons glow gold."],
      ["new", "Mukade is now a chain of red armoured plates with a golden-mandibled head, each plate turning to follow its winding trail."],
      ["fix", "Phantom Dance no longer scrambled your own facing and running animation while the afterimages were on screen."],
    ],
  },
  {
    version: "3.13.2", date: "2026-11-27", title: "Clean Edges", kanji: "縁",
    summary: "Leftovers from the old circle bodies are gone.",
    lines: [
      ["change", "Elites now glow with an outline that traces their own pixel-art body in their affix colour (thicker with two affixes), instead of a circle around where the old body was. Their name tag sits above their head."],
      ["fix", "Assassins no longer show the faint circle and two blade sticks on top of their sprite; archers no longer draw a second little bow."],
      ["change", "Shield-bearers' blocking arc now lies on the ground at their feet, so it shows which side is guarded without cutting through the sprite."],
    ],
  },
  {
    version: "3.13.1", date: "2026-11-27", title: "Steady Hands", kanji: "定",
    summary: "Characters stay the same size facing any way, and the class rack behaves.",
    lines: [
      ["fix", "Characters no longer grow when they face the camera or walk away from it. The front, back and side views of each body are scaled to match (the samurai's front view was 45% too big, the commander's 31%, the kitsune's 29%)."],
      ["fix", "Class select: scrolling the page up or down never changes your class any more, so picking Kunoichi and scrolling down to Start keeps Kunoichi."],
      ["fix", "Class select: clicking or tapping a class picks it (clicks were landing on the class you already had). On touchscreens, a scroll is never mistaken for a tap."],
      ["change", "Class select: bigger, brighter ‹ › buttons. Browse with the buttons, the ← → keys, clicking, or dragging the rail sideways."],
    ],
  },
  {
    version: "3.13", date: "2026-11-27", title: "Night Parade", kanji: "百",
    summary: "Every yokai and boss now has real pixel art: a full night parade of a hundred demons.",
    lines: [
      ["new", "Oni Warlord: a hulking red oni with ivory horns, a wild mane and a studded iron kanabō. He walks, lifts the club overhead and smashes it down when his slam lands, and falls flat when beaten."],
      ["new", "Raijin, the Thunder General: a blue thunder god inside his ring of red war drums. Lightning crackles between his drumsticks and bursts when he strikes."],
      ["new", "Onryō drifts toward you hunched over with hair across her face; Mirror Monk raises a polished bronze mirror that flashes; Bomber is a straw-hatted ghost with a lit bomb; Kappa creeps with its shell and water dish (it spills when it dies); Taiko Drummer marches and beats the drum on its chest; Yuki-warashi toddles along with an ice ball."],
      ["new", "Creatures: a smouldering Boar Spirit, a blue hitodama Wisp, the one-eyed Lantern Ghost, the hopping Umbrella Spirit, a fanged gold Mimic on spider legs (it still looks like a real chest until it bites), and the Nue chimera with its snake tail. Yumi Snipers use the new archer in dark colours."],
      ["change", "Every warning is unchanged and drawn on top: the Onryō's casting ring, the Nue's summoning ring, the Lantern's blast radius, the Taiko's drumbeat pulse, and a gold arc under the Mirror Monk showing which side reflects shots."],
      ["change", "Mukade stays hand-drawn: its body is a chain that trails behind it. All new art was made with PixelLab and checked frame by frame (offline version only)."],
    ],
  },
  {
    version: "3.12", date: "2026-11-27", title: "All Sides", kanji: "全",
    summary: "The archer, kitsune and both tengu can now be seen from the front and the back.",
    lines: [
      ["new", "Archer (Takajō, Teppō, archer enemies): new run and walk, plus front and back views when moving up or down."],
      ["new", "Kitsune (Kitsune class and the Nine-Tailed Witch boss): glides toward you with all nine tails fanned, runs away showing her tails, and has a new side run and walk."],
      ["new", "Karasu tengu (Tengu class and assassins): sprints with its wings spread from every side, crow beak visible running at you."],
      ["new", "Yamabushi tengu (Yamabushi class and healer monks): red face and white mane from the front, wings from the back, new run and walk."],
      ["change", "Every frame was checked by hand; runs that changed outfit, lost a beak or barely moved were thrown out and remade. Skeletons keep the side view for now."],
      ["change", "Art made with PixelLab from the CraftPix characters (offline version only)."],
    ],
  },
  {
    version: "3.11.3", date: "2026-11-27", title: "Face the Camera", kanji: "面",
    summary: "The samurai and the commander now have real front views.",
    lines: [
      ["new", "Running down shows the samurai and the commander sprinting toward the camera, faces and armour front-on, replacing the old half-turned walk."],
      ["new", "Standing still while aiming straight down, they face the camera."],
      ["change", "With back views already in, both bodies now look right in all four directions. Red ronin and heavy/shield enemies get the new front views too."],
    ],
  },
  {
    version: "3.11.2", date: "2026-11-27", title: "Banner Bearer", kanji: "旗",
    summary: "The banner commander gets a back view, a new sprint and a new walk.",
    lines: [
      ["new", "Commander body (Tetsu-bo, Berserker, Sōhei, Rikishi, Hatamoto, Ashigaru, Dokkaebi, and heavy/shield enemies): running up shows him from behind with the banner on his back, and he faces away when you aim straight up."],
      ["new", "New sprint with the banner streaming behind him, and a new walk (made in PixelLab)."],
      ["fix", "Characters now line up on their hips and legs, so big banners, tails and swords no longer push the body off its ring."],
      ["change", "No front view for the commander yet. Running down still uses the side view with lean and dust."],
    ],
  },
  {
    version: "3.11.1", date: "2026-11-27", title: "Smoother Strides", kanji: "歩",
    summary: "New walk and sprint for the samurai, and no more shaking when you run down.",
    lines: [
      ["new", "The samurai has a new walk and a much faster-looking sprint (made in PixelLab), replacing the old run."],
      ["fix", "Running down no longer jitters: frames line up on the chest instead of the swinging sword, and the walk toward the camera now loops only its three matching frames (the others changed angle or arm pose), at a calmer pace."],
      ["fix", "Moving diagonally no longer flickers between the side view and the front/back view."],
      ["fix", "Melee weapons other than the katana (war fan, spear, sai, axes…) no longer hang across the pixel-art body spinning with your cursor. They only appear during a swing, so the swing arc still shows. Bows and guns still show, since they aim."],
      ["fix", "Every body now centres on its chest, so switching between idle, walk, run and attack doesn't nudge the character sideways."],
    ],
  },
  {
    version: "3.11", date: "2026-11-27", title: "Every Direction", kanji: "四",
    summary: "The samurai can now be seen from behind and from the front.",
    lines: [
      ["new", "Running up shows the samurai from behind, with the gold crest on his back plate; running down shows him walking toward the camera. Left and right still use the side view."],
      ["new", "Standing still while aiming straight up, the samurai turns to face away from you."],
      ["change", "The direction arrow at your feet hides while you run up, since the back view already shows the way you're going."],
      ["new", "Red ronin enemies use the same back and front views when they walk up or down."],
      ["change", "New poses made with PixelLab from the CraftPix samurai (offline version only). Other bodies keep the side view with lean and dust for now."],
    ],
  },
  {
    version: "3.10.2", date: "2026-11-27", title: "Feel the Run", kanji: "走",
    summary: "Running up and down now looks and feels like it, even though the art is side-on.",
    lines: [
      ["new", "Your character leans into the run: further forward when heading up, slightly back when heading down, with a little squash and stretch on each stride."],
      ["new", "Dust puffs kick up behind your feet while running, and more during a dash."],
      ["new", "While moving, a chevron in your class colour beside the ring at your feet points the way you're going."],
      ["change", "Enemies lean into their walk the same way."],
    ],
  },
  {
    version: "3.10.1", date: "2026-11-27", title: "Face Forward", kanji: "向",
    summary: "Pixel-art characters now face the way they're moving.",
    lines: [
      ["fix", "You no longer moonwalk: while running, your character faces the way you're going. When you attack, guard or stand still, they turn to face your cursor."],
      ["fix", "Enemies and bosses face the way they walk, and turn toward you when they stop or attack."],
      ["change", "Running straight up or down keeps the side you were last facing (the art is side-on)."],
    ],
  },
  {
    version: "3.10", date: "2026-11-27", title: "Oni and Thunder", kanji: "雷",
    summary: "The last two bosses get pixel-art bodies, hand-drawn for Yūken.",
    lines: [
      ["new", "Oni Warlord (wave 5): a hulking red oni with horns, a wild mane, a tiger-skin loincloth and a studded iron kanabō. He raises it overhead while the slam warning fills, then smashes it down."],
      ["new", "Raijin, the Thunder General (wave 20): a blue thunder god inside a ring of eight war drums with a drumstick. The drums light up while he charges a volley."],
      ["change", "Both are drawn in-game in the same pixel style as the other characters, so the offline file doesn't get any bigger. Their attacks and warnings are unchanged."],
    ],
  },
  {
    version: "3.9", date: "2026-11-27", title: "Rise of the Bones", kanji: "骸",
    summary: "The Gashadokuro is now a towering pixel-art skeleton, and skeletons join the enemy ranks.",
    lines: [
      ["new", "Gashadokuro (wave 15 boss) is now a giant skeleton warrior with a sword and shield. Its fist-slam warnings are unchanged."],
      ["new", "From wave 15 on, about a third of foot soldiers, archers and shield-bearers rise as skeletons: spearmen, bone archers and shield warriors. Looks only: same stats as before."],
      ["fix", "Health bars and boss nameplates now sit above pixel-art characters' heads instead of over their bodies."],
      ["change", "Art: CraftPix Skeleton pack (licensed, offline version only)."],
    ],
  },
  {
    version: "3.8", date: "2026-11-27", title: "Pixel Yokai", kanji: "妖",
    summary: "The first yokai get pixel-art bodies: the Kitsune boss and two kinds of tengu.",
    lines: [
      ["new", "The Nine-Tailed Witch (wave 10 boss) is now a full pixel-art kitsune with all nine tails. Her attack warnings are unchanged."],
      ["new", "Assassins are now Karasu tengu: crow-headed yokai with wings and a blade."],
      ["new", "Healer Monks are now Yamabushi tengu: red-faced mountain spirits. Their green healing ring still shows their range."],
      ["new", "Playing as Kitsune, Tengu or Yamabushi gives you the matching yokai body."],
      ["change", "Oni Warlord, Gashadokuro, Raijin and the other yokai keep their old look until we find art for them. Art: CraftPix Yokai pack (licensed, offline version only)."],
    ],
  },
  {
    version: "3.7", date: "2026-11-27", title: "Pixel Samurai", kanji: "絵",
    summary: "You and the human enemies are now animated pixel-art samurai instead of circles.",
    lines: [
      ["new", "Your character is a pixel-art samurai that idles, runs, swings through a 3-hit combo, raises a guard and flinches when hit. Heavy classes (Tetsu-bo, Berserker, Sōhei, Yamabushi, Rikishi, Hatamoto, Ashigaru, Dokkaebi) wear the banner commander; Takajō and Teppō use the archer."],
      ["new", "Enemies: foot soldiers are red ronin, assassins are violet shinobi, archers draw real bows, and heavies / shield-bearers are banner commanders. They walk, attack, flinch and play a death animation."],
      ["change", "Bodies face left or right toward where they're aiming. Swing arcs, attack warnings and hitboxes are exactly the same as before."],
      ["change", "A ring in your class colour sits under your feet so you stand out. Yokai, bosses and Wardrobe outfits keep their old look for now."],
      ["new", "Settings → Pixel-art characters switches back to the old look. Art: CraftPix Samurai pack (licensed)."],
    ],
  },
  {
    version: "3.6", date: "2026-11-27", title: "A Real Map", kanji: "図",
    summary: "The minimap now shows the actual arena, and you can make it bigger or smaller.",
    lines: [
      ["new", "The minimap is painted from the arena itself: ground colour, rocks, bamboo, pines, ice, embers, lanterns and flagstones all show as little map symbols, with the fence around the edge."],
      ["new", "Incoming boss and enemy attacks (slams, bombs, bolts) flash as red circles on the map."],
      ["change", "Enemies have dark outlines so they stand out on every biome, elites are bigger purple dots, and the boss shows a 鬼 marker."],
      ["change", "Chests, altars and items have clearer icons, your arrow is bigger, and the map shows a 北 north mark and the biome name."],
      ["new", "Minimap size slider (60%–200%) under the Minimap switch in Settings and in Accessibility. Arrows and the DPS meter move out of its way."],
    ],
  },
  {
    version: "3.5", date: "2026-11-27", title: "Tomoe Cursor", kanji: "巴",
    summary: "A big, easy-to-find aiming cursor in the shape of a tomoe clan crest, with a size slider.",
    lines: [
      ["new", "The thin crosshair is replaced by a gold Tomoe crest with a dark outline, so it stands out on grass, Blood Moon red and snow alike."],
      ["new", "It spins faster and gets a bright pulsing ring when your ultimate is ready, and kicks inward every time you attack."],
      ["change", "Turn it off under Settings → Big crest cursor to go back to the old crosshair. Menus still use the normal pointer."],
      ["new", "Cursor size slider (50%–200%) right under the toggle in Settings and in Accessibility, with a live spinning preview. Your size is saved."],
    ],
  },
  {
    version: "3.4", date: "2026-11-27", title: "Six New Classes", kanji: "六",
    summary: "Six new classes, each with its own signature, ultimate and unlock challenge.",
    lines: [
      ["new", "Teppō (gunner): every 4th shot is a matchlock blast (3× damage, pierces). Ult Three Ranks Fire: rolling volleys down a line. Unlock: reach wave 10 as Arashi."],
      ["new", "Takajō (falconer): a hawk dives on the nearest foe every 3s. Ult Sky Hunt: five hawks hunt for 6s. Unlock: 1,500 total kills."],
      ["new", "Karakuri-shi (tinkerer): sets down a wind-up turret every 12s. Ult Clockwork Battalion: three turrets for 8s. Unlock: open 25 chests."],
      ["new", "Bakuto (gambler): each wave starts with a lucky die (damage, crit, speed, defense, coins or ult charge). Ult Roll of Fate: 2d6, from thunder strikes to Fortune's Edge (guaranteed crits) to a jackpot blast with coins. Unlock: reach wave 18 with any class."],
      ["new", "Rikishi (sumo): dashing shoves foes aside and stuns them. Ult Dohyō Stomp: three huge stomps that pull foes in. Unlock: reach wave 10 as Tetsubō."],
      ["new", "Sumi-e Painter: every 5th hit paints an ink pool that slows foes. Ult Living Ink: a painted tiger hunts for 6s. Unlock: reach wave 10 as Onmyōji."],
      ["change", "All six ultimates are tuned to the same damage budget as the existing classes (measured 53–65, target 60), and each has its own ult perk card."],
    ],
  },
  {
    version: "3.3", date: "2026-11-27", title: "New Yokai", kanji: "妖",
    summary: "Eight new enemies, each with one clear job, fill out waves 11–19.",
    lines: [
      ["new", "Boar Spirit (wave 11): paws the ground, shows a red lane, then charges. Hits a wall and stuns itself."],
      ["new", "Mimic Chest (wave 12, rare): looks like a Spirit Chest and bites when you get close. Kill it and it drops a real one."],
      ["new", "Kappa Raider (wave 13): creeps up as a ripple and bursts out of the water when you're close."],
      ["new", "Taiko Drummer (wave 14): its drumbeats make nearby foes 35% faster. Kill it first."],
      ["new", "Tsukumogami (wave 16): a haunted one-eyed umbrella that splits into two little ones when killed."],
      ["new", "Yumi Sniper (wave 17): draws a long red aim line, locks on, then fires a very fast arrow."],
      ["new", "Mukade (wave 18): a giant centipede that leaves a poison trail."],
      ["new", "Yuki-warashi (wave 19): drops frost rings on you that slow you if you don't step out."],
      ["change", "New enemies take their share of spawns by weight: by wave 19, 20 enemy types appear instead of 11, and plain grunts stay at about 15%."],
      ["nerf", "Waves 12–20 are a little tougher: the average enemy has about 4–8% more HP (damage almost unchanged)."],
      ["new", "All eight are in the Bestiary with tips and lore, and each shows a one-time tip the first time you meet it."],
    ],
  },
  {
    version: "3.2", date: "2026-11-27", title: "Every Stat Has a Path", kanji: "道",
    summary: "Six stats that had no perks or items now have full lines, and builds come together faster.",
    lines: [
      ["new", "Area: Broad Sweep, Shockwave Stance, Heaven and Earth (+area and melee reach). Explosions, smoke, petals, Reaper's Toll and Aftershock all grow with area."],
      ["new", "Projectiles: Extra Kunai (+1 projectile), Piercing Shot (+1 pierce), Storm of Steel (+1 projectile, +1 pierce, faster shots). Only offered if you carry a thrown or shot weapon."],
      ["new", "Luck: Lucky Charm and Fortune's Favour. Luck makes rare and legendary cards and shop items more common and items drop more often."],
      ["new", "XP: Diligent Study and Scholar's Scroll. Pickup: Magnet Charm and Spirit Pull (bigger pickup radius for XP, ammo and items)."],
      ["new", "Frost (new element): Frostbite Edge (chill on hit, slows), Deep Freeze (3 hits on a chilled foe freeze it), Winter's Heart (frozen foes shatter on death and chill everything nearby)."],
      ["new", "Shop items: Wide Brush (area), Full Quiver (+1 projectile), Maneki-neko (luck), Scholar's Brush (XP), Lodestone (pickup), Frost Talisman (chill)."],
      ["change", "Family weighting: once you own a card from a family (crit, area, frost, fire, poison…), the rest of that family shows up 1.5× as often."],
      ["change", "New stats have diminishing returns like the others, and show in the pause screen once you have them."],
    ],
  },
  {
    version: "3.1", date: "2026-11-27", title: "The Crit Update", kanji: "会",
    summary: "Crit builds are real now: more crit chance, and a brand-new crit damage stat.",
    lines: [
      ["new", "New stat: Crit damage. Crits still start at ×3; crit damage perks and items add to it (never above ×5). Shown in the pause screen."],
      ["new", "Level-up perks: Steady Aim (+5% crit), Hawk's Eye (+10% crit, +5% more for 2s after a dash), Heaven's Eye (+15% crit; crits mark foes to take +10% damage for 3s)."],
      ["new", "Level-up perks: Deep Cut (+25% crit damage), Bone Splitter (+50% crit damage), Death Blossom (crits burst into petals that hit nearby foes for about 40% of the crit)."],
      ["new", "Shop items: Whetted Eye (+4% crit), Assassin's Ledger (+30% crit damage), Night Lantern (+15% crit, −10% max HP)."],
      ["change", "Crit damage cards and the Ledger only show up once you have at least 15% crit, so they're never wasted picks."],
    ],
  },
  {
    version: "3.0.2", date: "2026-11-27", title: "Spawn Table Fix", kanji: "群",
    summary: "Late waves had stopped spawning some enemy types entirely.",
    lines: [
      ["fix", "From wave 10 the enemy chances added up to over 100%, so the last types in the list were squeezed out: heavies vanished after wave ~13, assassins after ~16, and plain grunts after wave 10."],
      ["change", "Enemy types now share the spawns by weight, so every unlocked type keeps appearing, and plain grunts always make up about 15% of regular spawns."],
      ["nerf", "Late waves are slightly tougher: at wave 20 the average enemy has about 3% more HP and hits about 5% harder, because heavies and assassins are back."],
    ],
  },
  {
    version: "3.0.1", date: "2026-11-27", title: "The Split Returns", kanji: "斬",
    summary: "Back to the sword cut that splits the screen open.",
    lines: [
      ["change", "The intro's sword cut splits the screen in two again and the halves slide apart into the menu (the v2.9 ending). The ink-drop ending from v3.0 is retired."],
    ],
  },
  {
    version: "3.0", date: "2026-11-27", title: "A Drop of Ink", kanji: "墨",
    summary: "A new way into the game: the cut bleeds a single drop of ink.",
    lines: [
      ["new", "After the sword cut, a bead of ink swells on the slash, stretches and falls. It splashes with ripples and splatter."],
      ["new", "The ink floods the screen while the view dives into it, then a ragged hole with a wet crimson rim blooms open, revealing the menu."],
      ["change", "Replaces the screen-splitting transition from v2.9. The intro is about 6.4 s; Skip still works at any time."],
    ],
  },
  {
    version: "2.9", date: "2026-11-27", title: "Cut Into the World", kanji: "斬",
    summary: "The intro's sword cut now opens straight into the game.",
    lines: [
      ["new", "When the blade cuts through 幽剣, the whole intro screen splits along the slash and the two halves slide apart, revealing the menu behind it."],
      ["new", "A second spray of embers bursts from the tear, and the menu settles into place as it's uncovered."],
      ["change", "The tagline appears before the cut, and the intro is about a second shorter (about 5.7 s)."],
    ],
  },
  {
    version: "2.8", date: "2026-11-27", title: "Dusk at the Dojo", kanji: "暮",
    summary: "The main menu got colour: a living ukiyo-e sunset.",
    lines: [
      ["new", "Animated dusk sky behind the menu: deep indigo overhead, burning vermilion at the horizon."],
      ["new", "A huge setting sun, four layers of ink-wash mountains and a pine forest that shift with your mouse for depth."],
      ["new", "Sakura petals drift across the screen."],
      ["change", "Menu panels, garments and buttons switched from brown-black to indigo glass with vermilion and gold, so the scene shows through."],
      ["change", "Removed the old floating embers from the menu."],
    ],
  },
  {
    version: "2.7", date: "2026-11-26", title: "The Garment Rack", kanji: "衣",
    summary: "Class select is now a rack of hanging garments.",
    lines: [
      ["new", "Classes hang like garments on a bamboo rail. The chosen one steps forward into a spotlight in its colour, with a light running around its edge."],
      ["new", "Switching class slides the rack and the garments swing on their hooks, then settle."],
      ["new", "Pick a class by clicking, dragging or swiping the rail, the mouse wheel, the ‹ › buttons or the arrow keys."],
      ["change", "The class details sit under the rack in two columns and fade in when you switch."],
    ],
  },
  {
    version: "2.6", date: "2026-11-26", title: "Find Your Way", kanji: "道",
    summary: "A minimap and arrows that point to the important stuff.",
    lines: [
      ["new", "Minimap in the top-right corner: the whole arena, your view, enemies, elites (purple), the boss (pulsing red), altars, Spirit Chests and items."],
      ["new", "Edge arrows point to off-screen altars 祭, Spirit Chests 宝, items 品 and the boss 鬼, with the distance in metres."],
      ["new", "Settings: Minimap and Arrows switches (both on by default)."],
      ["change", "The DPS meter moves below the minimap when both are on."],
    ],
  },
  {
    version: "2.5", date: "2026-11-26", title: "Dodge Pass", kanji: "避",
    summary: "Every boss attack can now be dodged up close.",
    lines: [
      ["buff", "Boss ground slam: hits once inside the drawn circle, which shrank from 260 px to 150 px. Warning is 0.75 s (0.6 s in the last phase)."],
      ["buff", "Boss orb volleys: 7 / 9 / 11 orbs (was 9 / 12 / 15). They leave the boss's edge slowly and speed up, so you can step between them."],
      ["buff", "Nine-Tailed Witch foxfire fan: 4 / 5 / 6 fireballs (was 5 / 7 / 9), wider gaps, slow start."],
      ["new", "Boss charges (Thunder General, Oni last phase) show a red danger lane for 0.4 s before each dash."],
      ["fix", "Thunder General's triple charge had no warning at all."],
    ],
  },
  {
    version: "2.4", date: "2026-11-26", title: "Lacquer & Gold Leaf", kanji: "漆",
    summary: "A full visual pass on menus and the HUD.",
    lines: [
      ["new", "Lacquered panels with gold corner brackets and ornament dividers on every screen."],
      ["new", "Main buttons shimmer and glow where your mouse is. The selected class card has a light running around its border."],
      ["new", "Ultimate charge shows as a ring of ticks around the ult orb; a light circles it when it's ready."],
      ["change", "Cleaner main-menu toolbar, framed hotbar and nameplate, ornate wave title, restyled pause menu and switches."],
      ["change", "Legendary shop and level-up cards get a travelling gold border."],
    ],
  },
  {
    version: "2.3", date: "2026-11-26", title: "Iai Draw", kanji: "居",
    summary: "A brand-new opening.",
    lines: [
      ["new", "New intro: ember smoke, ink soaking into a paper moon, 幽剣 drawn with a brush and filled with crimson ink, then a sword slash that splits the title."],
      ["change", "Skip with the Skip button, a click or any key. Reduced-motion settings skip it automatically."],
    ],
  },
  {
    version: "2.2", date: "2026-11-26", title: "Wardrobe", kanji: "装",
    summary: "Change how you look, and clones that fight like people.",
    lines: [
      ["new", "Wardrobe on the main menu: 32 outfits, headgear, sword kits and sashes. Looks only, no stats."],
      ["new", "Flowers 花: a cosmetic currency from every run (2 per wave, 5 per boss, 1 per 40 kills). Saves got up to 400 for past runs."],
      ["new", "16 cosmetics are earned from challenges (bosses, waves, stealth kills, chests…), with a pop-up when you earn one."],
      ["new", "Sword kits change the colour of your slash. Sashes, capes and headband tails flutter behind you."],
      ["change", "Kagemusha's clones fight like a real swordsman: they pick targets, wind up, lunge, circle and sidestep attacks. Same damage."],
      ["change", "Kagebushi's echo clone has a proper silhouette and a visible sword swing."],
      ["new", "Guide: Wardrobe & Flowers tab and a Fighting Bosses section."],
    ],
  },
  {
    version: "2.1", date: "2026-11-26", title: "Ultimate Showcase", kanji: "極",
    summary: "Ult tier list: better looks for weak-looking ults, power evened out.",
    lines: [
      ["new", "New ult effects: Kabuki spotlight, Raijin drum ring, Kitsune nine tails, Tengu whirlwind, Berserker flames, Yamabushi stone mandala, Shinobi afterimages, Kagebushi void tendrils, Kagemusha ink clone, Ashigaru palisade with banners, Samurai golden Iai path."],
      ["change", "Enemy vision cones fade while an ult runs (they used to cover the effect in a red blob)."],
      ["nerf", "Berserker Blood Rage: bonus per hit 9.7 → 4.1 (148 → 71 grunts' worth)."],
      ["nerf", "Kabuki Grand Finale: 9.3 → 4.1 (143 → 73)."],
      ["nerf", "Yamabushi Mountain's Endurance: 15 → 7 (133 → 67)."],
      ["nerf", "Hatamoto Shogun's Decree: 7 → 3.8 (111 → 68)."],
      ["nerf", "Kagebushi Shadow Consume: 8.2 → 4.8 (111 → 72)."],
      ["buff", "Tetsubo Earthbreaker: damage ×1.62 → ×2.6 (32 → 61)."],
      ["buff", "Ashigaru Spear Wall: ×0.38 → ×1.3 (18 → 48)."],
      ["buff", "Tengu Divine Wind: bonus per hit 1 → 3.4 (17 → 44)."],
      ["buff", "Kunoichi Phantom Dance: ×0.09 → ×0.13 (35 → 45)."],
      ["change", "Every class's ult now measures 44–73 grunts' worth (target 60)."],
    ],
  },
  {
    version: "2.0.2", date: "2026-11-26", title: "Economy Patch", kanji: "文",
    summary: "Omens were printing money.",
    lines: [
      ["nerf", "Blood Moon: ×2 coins → +30% coins per kill (+40% enemies unchanged)."],
      ["nerf", "Iron Tide: +60% coins → +35%."],
      ["nerf", "Skipping a level-up card: 15 × wave coins → 10 × wave."],
    ],
  },
  {
    version: "2.0.1", date: "2026-11-26", title: "Melee Bosses", kanji: "隙",
    summary: "Bosses can be fought up close.",
    lines: [
      ["buff", "Boss slam wind-up 0.2 s → 0.6 s, with a danger circle that fills in."],
      ["buff", "Boss orb volleys always wind up at least 0.6 s, with energy gathering on the boss."],
      ["new", "After every attack the boss is winded for about 1 s and shows 隙 opening: your chance to hit it."],
      ["buff", "Nine-Tailed Witch: shows where she'll teleport with foxfire, lands closer, is dazed after, teleports less and never twice in a row, backs away slower."],
    ],
  },
  {
    version: "2.0", date: "2026-11-26", title: "The Balance Pass", kanji: "衡",
    summary: "Phase 7: ults, shop, coins and pacing rebuilt from research and bot playtests.",
    lines: [
      ["change", "Ults scale with your build instead of the wave number."],
      ["nerf", "One ult can take at most 12% of a boss's HP (used to delete bosses)."],
      ["change", "Ults charge Hades-style from damage dealt and taken, not kills. Late waves give 3–4 ults instead of 7–12."],
      ["nerf", "Shop: legendaries from wave 4 at 2% rising to 8% (was ~24% of slots), with bad-luck protection."],
      ["nerf", "Legendary item strength: e.g. damage +75% → +28%. Legendary prices rise faster."],
      ["nerf", "Coins: drop chance falls after wave 5, prices rise faster after wave 8, Endless income tapers."],
      ["change", "Level-up cards about 60 / 33 / 5 common / rare / legendary. Ability cards guaranteed while a slot is empty."],
      ["buff", "First boss (wave 5) has 75% HP and damage. Early elites have 75% HP. The wave after a boss is a breather."],
      ["new", "Damage breakdown by source in the run recap, and a Balance report in dev mode."],
      ["change", "Compact ult banner, class-coloured auras on power-up ults, no more white blobs, warnings stay visible during ults."],
      ["fix", "Kunoichi's poison did 0 damage."],
      ["change", "Kunoichi's ult is steered with WASD instead of the mouse."],
    ],
  },
  {
    version: "1.9", date: "2026-11-20", title: "Yūken", kanji: "幽",
    summary: "The game got its name, and a lot of new systems.",
    lines: [
      ["new", "Renamed to Yūken (幽剣, 'ghost blade')."],
      ["new", "Level-up reroll, banish and skip (skip pays coins)."],
      ["new", "End-of-run recap, run history and a bestiary with lore."],
      ["new", "Unlocks and the Shrine of Ancestors (Spirit Embers buy small permanent blessings)."],
      ["new", "Shop lock: keep up to 2 items for next wave."],
      ["new", "Daily run: the same seed and class for everyone each day."],
      ["new", "Omens (pick a modifier for the next wave) and arena altars (stand in one to trade)."],
      ["new", "Controller support, accessibility options, DPS meter, pickup radius and phone vibration."],
      ["change", "Soft caps on every stat: stacking the same stat gives a little less each time."],
      ["nerf", "Ultimates charge more slowly."],
      ["new", "New sound effects and composed music."],
    ],
  },
];

export const LATEST_PATCH = PATCH_NOTES[0].version;

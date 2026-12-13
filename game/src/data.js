// EMBERLINE TACTICS — all content tables.
// Risk mechanic: a hero below half HP is EMBERED: +50% damage, +15 hit,
// but every Embered kill scars them (permadeath-lite: 3 scars = retired).
export const TERRAIN = {
  ".": { name: "Ashfield", cost: 1, def: 0, avoid: 0, color: "#3a3f4a", glyph: "" },
  F: { name: "Charwood", cost: 2, def: 2, avoid: 15, color: "#23402e", glyph: "♣" },
  H: { name: "Cinder Hill", cost: 2, def: 1, avoid: 10, color: "#5c4a33", glyph: "▲" },
  R: { name: "River", cost: 3, def: -1, avoid: -10, color: "#1d4e6b", glyph: "~" },
  W: { name: "Basalt Wall", cost: 99, def: 0, avoid: 0, color: "#17181d", glyph: "▦" },
  L: { name: "Lava Vent", cost: 2, def: 0, avoid: 0, color: "#7a2d12", glyph: "♨", burn: 4 },
  S: { name: "Shrine", cost: 1, def: 1, avoid: 5, color: "#4d4365", glyph: "✦", heal: 6 },
};
// 8 hero classes: move / range / 3 abilities each = 24 abilities.
export const CLASSES = [
  { id: "warden", name: "Warden", icon: "🛡", hp: 42, atk: 11, def: 7, spd: 5, move: 4, range: [1, 1],
    abilities: [
      { name: "Shield Slam", kind: "damage", power: 6, range: [1, 1], status: "stun", text: "6 dmg + Stun" },
      { name: "Bulwark", kind: "buff", stat: "def", amount: 4, range: [0, 1], text: "+4 DEF to ally" },
      { name: "Oathbound", kind: "heal", power: 10, range: [0, 0], text: "Heal self 10" } ] },
  { id: "lancer", name: "Lancer", icon: "♞", hp: 36, atk: 12, def: 5, spd: 8, move: 6, range: [1, 1],
    abilities: [
      { name: "Charge", kind: "damage", power: 9, range: [1, 1], text: "9 dmg, +4 if moved 4+" },
      { name: "Skewer", kind: "damage", power: 7, range: [1, 2], status: "bleed", text: "7 dmg + Bleed" },
      { name: "Vault", kind: "move", power: 3, range: [0, 0], text: "Move again 3" } ] },
  { id: "archer", name: "Ash Archer", icon: "🏹", hp: 32, atk: 12, def: 3, spd: 9, move: 5, range: [2, 3],
    abilities: [
      { name: "Ember Arrow", kind: "damage", power: 8, range: [2, 4], status: "burn", text: "8 dmg + Burn" },
      { name: "Pinning Shot", kind: "damage", power: 6, range: [2, 3], status: "slow", text: "6 dmg + Slow" },
      { name: "Volley", kind: "aoe", power: 6, range: [2, 3], text: "6 dmg to target + neighbours" } ] },
  { id: "pyro", name: "Pyromancer", icon: "🔥", hp: 31, atk: 14, def: 2, spd: 6, move: 4, range: [1, 2],
    abilities: [
      { name: "Cinder Nova", kind: "aoe", power: 9, range: [1, 2], status: "burn", text: "9 dmg AoE + Burn" },
      { name: "Flame Lash", kind: "damage", power: 10, range: [1, 2], text: "10 dmg" },
      { name: "Kindle", kind: "buff", stat: "atk", amount: 4, range: [0, 2], text: "+4 ATK to ally" } ] },
  { id: "frost", name: "Frostcaller", icon: "❄", hp: 32, atk: 11, def: 3, spd: 7, move: 4, range: [1, 3],
    abilities: [
      { name: "Ice Shard", kind: "damage", power: 8, range: [1, 3], status: "slow", text: "8 dmg + Slow" },
      { name: "Deep Freeze", kind: "damage", power: 5, range: [1, 3], status: "stun", text: "5 dmg + Stun" },
      { name: "Rime Ward", kind: "buff", stat: "def", amount: 3, range: [0, 2], text: "+3 DEF to ally" } ] },
  { id: "cleric", name: "Dawn Cleric", icon: "✚", hp: 34, atk: 8, def: 4, spd: 6, move: 4, range: [1, 2],
    abilities: [
      { name: "Mend", kind: "heal", power: 14, range: [0, 3], text: "Heal ally 14" },
      { name: "Smite", kind: "damage", power: 9, range: [1, 2], text: "9 holy dmg" },
      { name: "Cleanse", kind: "cleanse", power: 6, range: [0, 3], text: "Remove status + heal 6" } ] },
  { id: "rogue", name: "Night Rogue", icon: "🗡", hp: 33, atk: 13, def: 3, spd: 11, move: 6, range: [1, 1],
    abilities: [
      { name: "Backstab", kind: "damage", power: 11, range: [1, 1], text: "11 dmg, crits from behind" },
      { name: "Poisoned Edge", kind: "damage", power: 6, range: [1, 1], status: "poison", text: "6 dmg + Poison" },
      { name: "Smoke Step", kind: "move", power: 4, range: [0, 0], text: "Move again 4" } ] },
  { id: "bard", name: "War Bard", icon: "♪", hp: 34, atk: 9, def: 4, spd: 8, move: 5, range: [1, 2],
    abilities: [
      { name: "Rally", kind: "buff", stat: "atk", amount: 3, range: [0, 3], text: "+3 ATK to ally" },
      { name: "Dirge", kind: "damage", power: 7, range: [1, 2], status: "slow", text: "7 dmg + Slow" },
      { name: "Second Wind", kind: "heal", power: 9, range: [0, 3], text: "Heal ally 9" } ] },
];
export const HEROES = [
  { name: "Mara", cls: "warden" }, { name: "Tobin", cls: "lancer" },
  { name: "Sera", cls: "archer" }, { name: "Ignis", cls: "pyro" },
  { name: "Noor", cls: "cleric" }, { name: "Vex", cls: "rogue" },
];
// 14 enemy kinds, each with a named special the AI uses.
export const ENEMIES = [
  { id: "husk", name: "Ash Husk", icon: "☠", hp: 20, atk: 7, def: 2, spd: 4, move: 4, range: [1, 1], special: "Grave Grasp" },
  { id: "hound", name: "Cinder Hound", icon: "🐺", hp: 18, atk: 9, def: 1, spd: 10, move: 6, range: [1, 1], special: "Maul" },
  { id: "cultist", name: "Ember Cultist", icon: "🕯", hp: 19, atk: 10, def: 2, spd: 6, move: 4, range: [1, 2], special: "Hex Bolt" },
  { id: "brute", name: "Basalt Brute", icon: "◆", hp: 38, atk: 11, def: 7, spd: 3, move: 3, range: [1, 1], special: "Quake" },
  { id: "stinger", name: "Glass Stinger", icon: "✧", hp: 16, atk: 10, def: 1, spd: 11, move: 6, range: [1, 1], special: "Venom Jab" },
  { id: "wraith", name: "Smoke Wraith", icon: "◐", hp: 21, atk: 10, def: 3, spd: 9, move: 5, range: [1, 2], special: "Chill Touch" },
  { id: "sniper", name: "Ridge Sniper", icon: "◎", hp: 18, atk: 11, def: 2, spd: 7, move: 4, range: [3, 4], special: "Long Shot" },
  { id: "shaman", name: "Bog Shaman", icon: "♆", hp: 22, atk: 8, def: 3, spd: 5, move: 4, range: [1, 3], special: "Mire Curse" },
  { id: "knight", name: "Fallen Knight", icon: "♜", hp: 34, atk: 10, def: 8, spd: 5, move: 4, range: [1, 1], special: "Oathbreaker" },
  { id: "imp", name: "Spark Imp", icon: "✺", hp: 15, atk: 9, def: 1, spd: 10, move: 5, range: [1, 2], special: "Spark Bomb" },
  { id: "golem", name: "Kiln Golem", icon: "⬢", hp: 44, atk: 12, def: 9, spd: 2, move: 3, range: [1, 1], special: "Furnace Slam" },
  { id: "witch", name: "Thorn Witch", icon: "♣", hp: 20, atk: 11, def: 2, spd: 8, move: 4, range: [1, 3], special: "Thorn Hex" },
  { id: "reaver", name: "Dusk Reaver", icon: "☾", hp: 27, atk: 12, def: 4, spd: 9, move: 6, range: [1, 1], special: "Reap" },
  { id: "tyrant", name: "EMBER TYRANT", icon: "♛", hp: 72, atk: 14, def: 8, spd: 6, move: 4, range: [1, 2], special: "Worldfire", boss: true },
];
export const STATUS = {
  burn: { name: "Burn", icon: "🔥", tick: 4, turns: 2 },
  poison: { name: "Poison", icon: "☣", tick: 3, turns: 3 },
  bleed: { name: "Bleed", icon: "🩸", tick: 3, turns: 2 },
  slow: { name: "Slow", icon: "🐌", move: -2, turns: 2 },
  stun: { name: "Stun", icon: "💫", turns: 1 },
};
// 6 campaign chapters: 12x8 maps, objectives rout / seize / survive / boss.
export const CHAPTERS = [
  { name: "Ch.1 Ashfall Ford", objective: "rout", goal: "Rout the enemy force",
    map: ["....FF......", ".F....RR..H.", "....F.RR....", "..H...RR.F..",
          ".....FRR....", ".F......H.F.", "....FF......", "..H....F..S."],
    foes: [["husk", 9, 1], ["husk", 10, 3], ["hound", 9, 5], ["cultist", 11, 2], ["imp", 10, 6]] },
  { name: "Ch.2 Charwood Ambush", objective: "rout", goal: "Rout the ambush",
    map: ["FF..F....F..", "F.FF..HH..F.", "..F..FFFF...", ".F..F....F..",
          "...FF..W.F..", ".F...F.W..F.", "..F.F....F..", "S.F...FF..F."],
    foes: [["stinger", 8, 1], ["witch", 10, 2], ["hound", 7, 4], ["cultist", 11, 5], ["husk", 9, 6], ["imp", 10, 0]] },
  { name: "Ch.3 The Drowned Shrine", objective: "seize", goal: "Seize the shrine (✦) — any hero ends a turn on it", seize: [11, 3],
    map: ["..RR....FF..", ".RRR..F.....", "..RR....HH..", ".RRR.......S",
          "..RR..WW....", ".RRR..WW.F..", "..RR........", "...R...FF.H."],
    foes: [["shaman", 9, 1], ["wraith", 10, 3], ["brute", 9, 5], ["sniper", 11, 0], ["hound", 8, 6], ["cultist", 10, 7]] },
  { name: "Ch.4 Basalt Causeway", objective: "survive", goal: "Survive 6 rounds", rounds: 6,
    map: ["WW..LL..WW..", "W...LL...W..", "...HLLH.....", "..F.LL.F..H.",
          "....LL......", ".H..LL..F...", "....LL...W..", "WW..LL..WW.S"],
    foes: [["knight", 10, 2], ["golem", 9, 4], ["sniper", 11, 1], ["reaver", 10, 6], ["imp", 8, 3], ["imp", 8, 5], ["witch", 11, 7]] },
  { name: "Ch.5 Court of Cinders", objective: "rout", goal: "Rout the Tyrant's court",
    map: ["..W....W....", ".F.W..W..F..", "...FFFF.....", ".H..SS..H...",
          "....FFFF....", ".F.W....W.F.", "..W..LL..W..", "....LL....S."],
    foes: [["knight", 9, 1], ["reaver", 10, 3], ["witch", 11, 2], ["golem", 9, 5], ["wraith", 10, 6], ["shaman", 11, 5], ["stinger", 8, 4]] },
  { name: "Ch.6 The Ember Throne", objective: "boss", goal: "Defeat the EMBER TYRANT ♛",
    map: ["LL..W..W..LL", "L...F..F...L", "..H..SS..H..", ".F...WW...F.",
          "....LLLL....", ".H..LSSL..H.", "..F......F..", "S....FF....S"],
    foes: [["tyrant", 9, 3], ["knight", 8, 2], ["knight", 8, 5], ["cultist", 11, 1], ["cultist", 11, 6], ["reaver", 10, 4], ["imp", 7, 3]] },
];
export const START = [[1, 1], [1, 3], [0, 2], [0, 5], [1, 6], [2, 4]];
export const SCORE_FORMULA = "Score = kills×100 + chapters×500 + heroes standing×50 − rounds×10";

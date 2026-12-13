// EMBERLINE TACTICS — engine: initiative turn order, BFS movement with
// terrain costs, hit/damage forecast, status ticks, enemy AI, campaign.
import { TERRAIN, CLASSES, HEROES, ENEMIES, STATUS, CHAPTERS, START } from "./data.js";

let seed = 7;
export function setSeed(s) { seed = s >>> 0 || 1; }
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const key = (x, y) => x + "," + y;

export function newCampaign() {
  return { chapter: 0, kills: 0, rounds: 0, scars: {}, retired: [], cleared: 0 };
}
function makeUnit(kind, spec, x, y, camp) {
  const base = kind === "hero"
    ? CLASSES.find((c) => c.id === spec.cls)
    : ENEMIES.find((e) => e.id === spec);
  const scar = kind === "hero" ? (camp.scars[spec.name] || 0) : 0;
  const maxhp = base.hp - scar * 2;
  return { id: (kind === "hero" ? spec.name : base.id + "@" + x + "," + y),
    name: kind === "hero" ? spec.name : base.name, kind, cls: base,
    icon: base.icon, x, y, hp: maxhp, maxhp, atk: base.atk, def: base.def,
    spd: base.spd, move: base.move, range: base.range, boss: !!base.boss,
    status: {}, buffs: [], acted: false, moved: 0, scars: scar, alive: true };
}
export function startChapter(camp, idx) {
  const ch = CHAPTERS[idx];
  const heroes = HEROES.filter((h) => !camp.retired.includes(h.name))
    .map((h, i) => makeUnit("hero", h, START[i][0], START[i][1], camp));
  const foes = ch.foes.map(([id, x, y]) => makeUnit("foe", id, x, y, camp));
  const st = { camp, idx, ch, units: [...heroes, ...foes], round: 1,
    queue: [], turn: null, phase: "play", log: [], selected: null,
    cursor: { x: 1, y: 1 }, threat: false, mode: "move", ability: null,
    message: ch.goal };
  log(st, "⚔ " + ch.name + " — " + ch.goal);
  nextRound(st);
  return st;
}
export function log(st, msg) { st.log.unshift(msg); st.log = st.log.slice(0, 9); }
export const alive = (st, kind) => st.units.filter((u) => u.alive && (!kind || u.kind === kind));
export const unitAt = (st, x, y) => st.units.find((u) => u.alive && u.x === x && u.y === y);
export const terrainAt = (st, x, y) => TERRAIN[st.ch.map[y][x]];
export const embered = (u) => u.kind === "hero" && u.hp > 0 && u.hp * 2 <= u.maxhp;
export function effMove(u) { return Math.max(1, u.move + (u.status.slow ? STATUS.slow.move : 0)); }
export function effAtk(u) { return u.atk + u.buffs.filter((b) => b.stat === "atk").reduce((s, b) => s + b.amount, 0); }
export function effDef(u) { return u.def + u.buffs.filter((b) => b.stat === "def").reduce((s, b) => s + b.amount, 0); }

// Initiative queue: fastest first, heroes win ties. Ribbon reads this.
export function nextRound(st) {
  st.queue = alive(st).sort((a, b) => b.spd - a.spd || (a.kind === "hero" ? -1 : 1));
  st.queue.forEach((u) => { u.acted = false; u.moved = 0; });
  advance(st);
}
export function advance(st) {
  if (checkEnd(st)) return;
  st.turn = st.queue.find((u) => u.alive && !u.acted) || null;
  if (!st.turn) {
    st.round++; st.camp.rounds++;
    alive(st).forEach((u) => tickStatus(st, u));
    if (st.ch.objective === "survive" && st.round > st.ch.rounds) return winChapter(st);
    log(st, "— Round " + st.round + " —");
    return nextRound(st);
  }
  const u = st.turn;
  st.selected = u; st.mode = "move"; st.ability = null;
  st.cursor = { x: u.x, y: u.y };
  if (u.status.stun) {
    log(st, "💫 " + u.name + " is stunned and loses the turn.");
    delete u.status.stun; u.acted = true; return advance(st);
  }
  const t = terrainAt(st, u.x, u.y);
  if (t.burn) hurt(st, u, t.burn, "lava vent");
  if (t.heal && u.alive) { u.hp = Math.min(u.maxhp, u.hp + t.heal); log(st, "✦ Shrine mends " + u.name + " +" + t.heal); }
  if (u.kind === "foe" && u.alive) { enemyAct(st, u); }
}
function tickStatus(st, u) {
  for (const [name, left] of Object.entries(u.status)) {
    const s = STATUS[name];
    if (s.tick) hurt(st, u, s.tick, s.name.toLowerCase());
    if (left <= 1) delete u.status[name]; else u.status[name] = left - 1;
  }
  u.buffs = u.buffs.filter((b) => --b.turns > 0);
}
export function hurt(st, u, dmg, why) {
  if (!u.alive) return;
  u.hp -= dmg;
  if (u.hp <= 0) {
    u.hp = 0; u.alive = false;
    log(st, "☠ " + u.name + " falls (" + why + ").");
    if (u.kind === "foe") st.camp.kills++;
    if (u.kind === "hero") scarHero(st, u);
  }
}
function scarHero(st, u) {
  st.camp.scars[u.name] = (st.camp.scars[u.name] || 0) + 1;
  if (st.camp.scars[u.name] >= 3) {
    st.camp.retired.push(u.name);
    log(st, "🕯 " + u.name + " bears 3 scars and retires from the line.");
  } else log(st, "🩹 " + u.name + " is scarred (" + st.camp.scars[u.name] + "/3) — permadeath-lite.");
}
// BFS over terrain costs; occupied tiles block, allies can be passed.
export function moveTiles(st, u) {
  const budget = effMove(u), seen = new Map([[key(u.x, u.y), 0]]), q = [[u.x, u.y]];
  while (q.length) {
    const [x, y] = q.shift(), c = seen.get(key(x, y));
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx > 11 || ny > 7) continue;
      const t = terrainAt(st, nx, ny), occ = unitAt(st, nx, ny);
      if (t.cost > 90 || (occ && occ.kind !== u.kind)) continue;
      const nc = c + t.cost;
      if (nc <= budget && (seen.get(key(nx, ny)) ?? 99) > nc) {
        seen.set(key(nx, ny), nc); q.push([nx, ny]);
      }
    }
  }
  for (const k of [...seen.keys()]) {
    const [x, y] = k.split(",").map(Number), occ = unitAt(st, x, y);
    if (occ && occ !== u) seen.delete(k);
  }
  return seen;
}
export function threatTiles(st) {
  const out = new Set();
  for (const f of alive(st, "foe")) {
    for (const k of moveTiles(st, f).keys()) {
      const [x, y] = k.split(",").map(Number);
      for (let dx = -f.range[1]; dx <= f.range[1]; dx++)
        for (let dy = -f.range[1]; dy <= f.range[1]; dy++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d >= f.range[0] && d <= f.range[1] && x + dx >= 0 && x + dx < 12 && y + dy >= 0 && y + dy < 8)
            out.add(key(x + dx, y + dy));
        }
    }
  }
  return out;
}
// Forecast shown before any attack: hit%, damage, crit, counter.
export function forecast(st, att, def, power = 0) {
  const t = terrainAt(st, def.x, def.y);
  const emb = embered(att);
  let dmg = Math.max(1, effAtk(att) + power - effDef(def) - t.def);
  if (emb) dmg = Math.round(dmg * 1.5);
  const hit = Math.max(35, Math.min(100, 85 + (att.spd - def.spd) * 2 - t.avoid + (emb ? 15 : 0)));
  const crit = att.cls.id === "rogue" ? 25 : 10;
  const canCounter = def.alive && dist(att, def) >= def.range[0] && dist(att, def) <= def.range[1];
  const counter = canCounter ? Math.max(1, Math.ceil((effAtk(def) - effDef(att)) / 2)) : 0;
  return { hit, dmg, crit, counter, ember: emb, kills: dmg >= def.hp };
}
export function strike(st, att, def, power = 0, status = null, label = "attacks") {
  const f = forecast(st, att, def, power);
  if (rnd() * 100 > f.hit) { log(st, "💨 " + att.name + " " + label + " " + def.name + " — MISS (" + f.hit + "%)."); return; }
  let dmg = f.dmg;
  const crit = rnd() * 100 < f.crit;
  if (crit) dmg = Math.round(dmg * 1.5);
  log(st, (f.ember ? "🔥 EMBERED " : "⚔ ") + att.name + " " + label + " " + def.name +
    " for " + dmg + (crit ? " CRIT!" : "") + ".");
  hurt(st, def, dmg, att.name);
  if (status && def.alive) { def.status[status] = STATUS[status].turns; log(st, STATUS[status].icon + " " + def.name + ": " + STATUS[status].name + "."); }
  if (!def.alive && f.ember && att.kind === "hero") {
    log(st, "🩹 Embered kill — the fire scars " + att.name + ".");
    scarHero(st, att);
  }
  if (def.alive && f.counter && power === 0) {
    log(st, "↩ " + def.name + " counters for " + f.counter + ".");
    hurt(st, att, f.counter, def.name + "'s counter");
  }
}
export function useAbility(st, u, ab, target) {
  if (ab.kind === "damage") strike(st, u, target, ab.power - 6, ab.status, "uses " + ab.name + " on");
  else if (ab.kind === "aoe") {
    for (const v of alive(st).filter((v) => v.kind !== u.kind && dist(v, target) <= 1))
      strike(st, u, v, ab.power - 6, ab.status, "blasts with " + ab.name);
  } else if (ab.kind === "heal") {
    target.hp = Math.min(target.maxhp, target.hp + ab.power);
    log(st, "✚ " + u.name + " " + ab.name + ": " + target.name + " +" + ab.power + " HP.");
  } else if (ab.kind === "buff") {
    target.buffs.push({ stat: ab.stat, amount: ab.amount, turns: 2 });
    log(st, "♪ " + u.name + " " + ab.name + ": " + target.name + " +" + ab.amount + " " + ab.stat.toUpperCase() + ".");
  } else if (ab.kind === "cleanse") {
    target.status = {}; target.hp = Math.min(target.maxhp, target.hp + ab.power);
    log(st, "✦ " + u.name + " cleanses " + target.name + " (+" + ab.power + " HP).");
  } else if (ab.kind === "move") {
    u.move += ab.power; log(st, "💨 " + u.name + " " + ab.name + ": move again.");
    st.mode = "move"; return; // does not end the turn
  }
  endTurn(st, u);
}
export function endTurn(st, u) {
  u.acted = true;
  if (st.ch.objective === "seize" && u.kind === "hero" &&
      u.x === st.ch.seize[0] && u.y === st.ch.seize[1]) return winChapter(st);
  advance(st);
}
function enemyAct(st, f) {
  const heroes = alive(st, "hero");
  if (!heroes.length) return checkEnd(st);
  const tiles = moveTiles(st, f);
  let best = null;
  for (const k of tiles.keys()) {
    const [x, y] = k.split(",").map(Number);
    for (const h of heroes) {
      const d = Math.abs(x - h.x) + Math.abs(y - h.y);
      const inRange = d >= f.range[0] && d <= f.range[1];
      const score = (inRange ? 1000 : 0) - d * 10 - h.hp + (embered(h) ? 25 : 0);
      if (!best || score > best.score) best = { x, y, h, inRange, score };
    }
  }
  if (best) { f.moved = Math.abs(best.x - f.x) + Math.abs(best.y - f.y); f.x = best.x; f.y = best.y; }
  const target = heroes.filter((h) => dist(f, h) >= f.range[0] && dist(f, h) <= f.range[1])
    .sort((a, b) => a.hp - b.hp)[0];
  if (target) {
    const special = rnd() < 0.35;
    strike(st, f, target, special ? 3 : 0, special && f.cls.id === "stinger" ? "poison" : null,
      special ? "unleashes " + f.cls.special + " on" : "attacks");
  } else log(st, f.icon + " " + f.name + " advances.");
  f.acted = true;
  advance(st);
}
export function score(st) {
  return st.camp.kills * 100 + st.camp.cleared * 500 +
    alive(st, "hero").length * 50 - st.camp.rounds * 10;
}
function winChapter(st) {
  st.phase = "won"; st.camp.cleared = Math.max(st.camp.cleared, st.idx + 1);
  log(st, "🏆 Chapter cleared! Score " + score(st) + ".");
}
export function checkEnd(st) {
  if (st.phase !== "play") return true;
  if (!alive(st, "hero").length) { st.phase = "lost"; log(st, "☠ The Emberline is broken."); return true; }
  const foes = alive(st, "foe");
  if (st.ch.objective === "boss" && !foes.some((f) => f.boss)) { winChapter(st); return true; }
  if ((st.ch.objective === "rout") && !foes.length) { winChapter(st); return true; }
  return false;
}

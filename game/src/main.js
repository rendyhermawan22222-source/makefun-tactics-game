// EMBERLINE TACTICS — input (mouse + keyboard), sound, screenshot presets.
// ?shot=battle|chapters|boss|victory renders a deterministic mid-game state.
import { newCampaign, startChapter, moveTiles, forecast, strike, useAbility,
  endTurn, unitAt, dist, key, setSeed, log } from "./engine.js";
import { render } from "./render.js";

const params = new URLSearchParams(location.search);
setSeed(Number(params.get("seed") || 7));
let camp = newCampaign();
let st = startChapter(camp, 0);
const ui = { screen: "title", hover: null, forecast: null, rangeTiles: new Set() };
let muted = false, audio = null;
function beep(freq, ms = 90) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = "triangle";
    g.gain.setValueAtTime(0.06, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + ms / 1000);
  } catch (e) { /* sound is optional */ }
}
function draw() { render(st, ui); bindButtons(); }
function bindButtons() {
  const start = document.getElementById("startbtn");
  if (start) start.onclick = () => advanceScreen();
  document.querySelectorAll("[data-ability]").forEach((b) => {
    b.onclick = () => chooseAbility(Number(b.dataset.ability));
  });
}
function advanceScreen() {
  beep(660);
  if (ui.screen) { ui.screen = null; draw(); return; }
  if (st.phase === "won") {
    st = st.idx >= 5 ? (camp = newCampaign(), startChapter(camp, 0)) : startChapter(camp, st.idx + 1);
  } else if (st.phase === "lost") st = startChapter(camp, st.idx);
  ui.hover = null; ui.forecast = null; draw();
}
function rangeTilesFor(u, range) {
  const out = new Set();
  for (let x = 0; x < 12; x++) for (let y = 0; y < 8; y++) {
    const d = Math.abs(x - u.x) + Math.abs(y - u.y);
    if (d >= range[0] && d <= range[1]) out.add(key(x, y));
  }
  return out;
}
function chooseAbility(i) {
  const u = st.turn;
  if (!u || u.kind !== "hero") return;
  const ab = u.cls.abilities[i];
  if (ab.range[1] === 0) { useAbility(st, u, ab, u); ui.rangeTiles.clear(); draw(); return; }
  st.mode = "ability"; st.ability = ab;
  ui.rangeTiles = rangeTilesFor(u, ab.range);
  log(st, "✦ " + u.name + ": " + ab.name + " — pick a target in the red range.");
  beep(520); draw();
}
function clickTile(x, y) {
  if (ui.screen || st.phase !== "play") return;
  st.cursor = { x, y };
  const u = st.turn, target = unitAt(st, x, y);
  ui.hover = target || ui.hover;
  if (!u || u.kind !== "hero") { draw(); return; }
  if (st.mode === "move") {
    const moves = moveTiles(st, u);
    if (target && target.kind === "foe" && dist(u, target) >= u.range[0] && dist(u, target) <= u.range[1]) {
      ui.forecast = forecast(st, u, target); ui.hover = target; st.mode = "confirm";
    } else if (moves.has(key(x, y)) && !target) {
      u.moved = moves.get(key(x, y)); u.x = x; u.y = y; st.mode = "act";
      ui.rangeTiles = rangeTilesFor(u, u.range);
      log(st, "➡ " + u.name + " moves (cost " + u.moved + "). Attack, ability, or Space to wait.");
      beep(440);
    }
  } else if (st.mode === "act" || st.mode === "confirm") {
    if (target && target.kind === "foe" && dist(u, target) >= u.range[0] && dist(u, target) <= u.range[1]) {
      if (st.mode === "confirm" && ui.hover === target) {
        strike(st, u, target); ui.forecast = null; ui.rangeTiles.clear(); beep(220, 140);
        endTurn(st, u);
      } else { ui.forecast = forecast(st, u, target); ui.hover = target; st.mode = "confirm"; }
    }
  } else if (st.mode === "ability") {
    const ab = st.ability;
    const wantFoe = ab.kind === "damage" || ab.kind === "aoe";
    if (target && dist(u, target) >= ab.range[0] && dist(u, target) <= ab.range[1] &&
        (wantFoe ? target.kind === "foe" : target.kind === "hero")) {
      ui.rangeTiles.clear(); beep(760, 130); useAbility(st, u, ab, target);
    }
  }
  draw();
}
document.getElementById("grid").addEventListener("click", (e) => {
  const t = e.target.closest(".tile");
  if (t) clickTile(Number(t.dataset.x), Number(t.dataset.y));
});
document.getElementById("grid").addEventListener("mouseover", (e) => {
  const t = e.target.closest(".tile");
  if (!t) return;
  const u = unitAt(st, Number(t.dataset.x), Number(t.dataset.y));
  if (u && u !== ui.hover) { ui.hover = u; draw(); }
});
document.getElementById("threatbtn").onclick = () => { st.threat = !st.threat; draw(); };
document.getElementById("waitbtn").onclick = () => {
  if (st.turn && st.turn.kind === "hero" && st.phase === "play" && !ui.screen) {
    log(st, "⏸ " + st.turn.name + " waits."); ui.rangeTiles.clear(); ui.forecast = null;
    endTurn(st, st.turn); draw();
  }
};
document.getElementById("mapbtn").onclick = () => { ui.screen = "chapters"; draw(); };
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "enter" && (ui.screen || st.phase !== "play")) return advanceScreen();
  if (k === "enter") return clickTile(st.cursor.x, st.cursor.y);
  if (k === "m") { muted = !muted; return; }
  if (k === "t") { st.threat = !st.threat; return draw(); }
  if (k === "escape") { st.mode = st.turn && st.turn.moved ? "act" : "move"; ui.forecast = null; ui.rangeTiles.clear(); return draw(); }
  if (k === " ") { e.preventDefault(); document.getElementById("waitbtn").click(); return; }
  if (["1", "2", "3"].includes(k)) return chooseAbility(Number(k) - 1);
  const moves = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  if (moves[k]) {
    st.cursor.x = Math.max(0, Math.min(11, st.cursor.x + moves[k][0]));
    st.cursor.y = Math.max(0, Math.min(7, st.cursor.y + moves[k][1]));
    ui.hover = unitAt(st, st.cursor.x, st.cursor.y) || ui.hover;
    draw();
  }
});
// Deterministic screenshot presets: real states reached through the engine.
function preset(name) {
  ui.screen = null;
  if (name === "battle") {
    camp.cleared = 2; camp.kills = 11;
    st = startChapter(camp, 2);
    const mara = st.units.find((u) => u.name === "Mara");
    const vex = st.units.find((u) => u.name === "Vex");
    const sera = st.units.find((u) => u.name === "Sera");
    mara.x = 6; mara.y = 3; mara.hp = 13; // EMBERED
    vex.x = 7; vex.y = 5; vex.hp = 19; vex.status.poison = 2;
    sera.x = 5; sera.y = 2;
    st.round = 3; st.threat = true;
    st.queue.sort((a, b) => (a === mara ? -1 : b === mara ? 1 : b.spd - a.spd));
    st.turn = mara; mara.acted = false; st.mode = "move";
    const wraith = st.units.find((u) => u.cls.id === "wraith");
    wraith.x = 7; wraith.y = 3; wraith.hp = 15;
    ui.hover = wraith; ui.forecast = forecast(st, mara, wraith);
    log(st, "🔥 Mara is EMBERED at 13/42 HP: +50% damage — an Embered kill will scar her.");
    log(st, "⚔ Sera's Ember Arrow burned the Smoke Wraith.");
  } else if (name === "chapters") {
    camp.cleared = 2; camp.kills = 17; camp.scars = { Mara: 1, Vex: 2 };
    st = startChapter(camp, 2); ui.screen = "chapters";
  } else if (name === "boss") {
    camp.cleared = 5; camp.kills = 34; camp.scars = { Mara: 2, Tobin: 1 };
    st = startChapter(camp, 5);
    const tyrant = st.units.find((u) => u.boss);
    tyrant.hp = 41; tyrant.status.burn = 2;
    const ignis = st.units.find((u) => u.name === "Ignis");
    ignis.x = 7; ignis.y = 4; ignis.hp = 9; // EMBERED
    const mara = st.units.find((u) => u.name === "Mara");
    mara.x = 7; mara.y = 3; mara.hp = 28;
    st.round = 4; st.threat = true;
    st.turn = ignis; st.mode = "ability"; st.ability = ignis.cls.abilities[0];
    ui.rangeTiles = rangeTilesFor(ignis, st.ability.range);
    ui.hover = tyrant; ui.forecast = forecast(st, ignis, tyrant, 3);
    log(st, "♛ EMBER TYRANT at 41/72 HP — Worldfire incoming. Ignis is EMBERED.");
  } else if (name === "victory") {
    camp.cleared = 6; camp.kills = 41; camp.rounds = 31; camp.scars = { Mara: 2, Vex: 1, Tobin: 1 };
    st = startChapter(camp, 5);
    st.units.filter((u) => u.kind === "foe").forEach((u) => { u.alive = false; u.hp = 0; });
    st.phase = "won"; st.round = 6;
    log(st, "🏆 The Ember Tyrant falls. The line holds — scarred, standing.");
  }
  draw();
}
const shot = params.get("shot");
if (shot) preset(shot); else draw();

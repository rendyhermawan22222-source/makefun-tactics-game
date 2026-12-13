// EMBERLINE TACTICS — rendering: grid, initiative ribbon, forecast panel,
// roster, chapter map and end screens. Pure DOM, no network, no assets.
import { TERRAIN, CLASSES, ENEMIES, CHAPTERS, STATUS, SCORE_FORMULA } from "./data.js";
import { alive, unitAt, terrainAt, embered, effMove, effAtk, effDef, moveTiles, threatTiles, forecast, score, key, dist } from "./engine.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function hpBar(u) {
  const pct = Math.max(0, Math.round((u.hp / u.maxhp) * 100));
  const col = embered(u) ? "#ff7a1a" : pct > 50 ? "#57d977" : pct > 25 ? "#e8c33a" : "#e84a3a";
  return `<div class="hpbar"><i style="width:${pct}%;background:${col}"></i></div>`;
}
function unitCard(u, st) {
  const sts = Object.keys(u.status).map((s) => STATUS[s].icon + STATUS[s].name).join(" ");
  const buffs = u.buffs.map((b) => `+${b.amount}${b.stat.toUpperCase()}`).join(" ");
  return `<div class="card ${u.kind} ${embered(u) ? "ember" : ""}">
    <div class="cardhead"><span class="bigicon">${u.icon}</span>
      <b>${esc(u.name)}</b><span class="cls">${esc(u.cls.name)}</span>
      ${embered(u) ? '<span class="tag embertag">🔥 EMBERED +50% DMG</span>' : ""}
      ${u.boss ? '<span class="tag bosstag">♛ BOSS</span>' : ""}</div>
    ${hpBar(u)}
    <div class="stats">HP ${u.hp}/${u.maxhp} · ATK ${effAtk(u)} · DEF ${effDef(u)} ·
      SPD ${u.spd} · MOV ${effMove(u)} · RNG ${u.range[0]}-${u.range[1]}
      ${u.kind === "hero" ? `· scars ${u.scars}/3` : `· ${esc(u.cls.special)}`}</div>
    ${sts || buffs ? `<div class="statusline">${sts} ${buffs}</div>` : ""}
    ${u.kind === "hero" ? `<div class="abilities">${u.cls.abilities.map((a, i) =>
      `<button data-ability="${i}" ${st.turn === u && st.mode !== "ability" ? "" : "disabled"}>
        ${i + 1}. ${esc(a.name)} <small>${esc(a.text)} · rng ${a.range[0]}-${a.range[1]}</small></button>`).join("")}</div>` : ""}
  </div>`;
}
export function render(st, ui) {
  $("chapter").textContent = st.ch.name;
  $("goal").textContent = "🎯 " + st.ch.goal;
  $("round").textContent = "Round " + st.round + (st.ch.objective === "survive" ? "/" + st.ch.rounds : "");
  $("score").innerHTML = "Score <b>" + score(st) + "</b><br><small>" + SCORE_FORMULA + "</small>";
  $("counts").textContent = `Heroes ${alive(st, "hero").length}/6 · Foes ${alive(st, "foe").length} · Kills ${st.camp.kills}`;
  // Initiative ribbon: the turn order, current highlighted.
  $("ribbon").innerHTML = "<span class='ribbonlabel'>TURN ORDER →</span>" + st.queue
    .filter((u) => u.alive).map((u) =>
      `<span class="chip ${u.kind} ${u === st.turn ? "now" : ""} ${u.acted ? "done" : ""}"
        title="${esc(u.name)} SPD ${u.spd}">${u.icon} ${esc(u.name.split(" ")[0])} ${u.hp}♥</span>`).join("");
  // Grid with move / attack / threat overlays.
  const moves = st.turn && st.turn.kind === "hero" && st.mode === "move" ? moveTiles(st, st.turn) : new Map();
  const threat = st.threat ? threatTiles(st) : new Set();
  const range = ui.rangeTiles || new Set();
  let cells = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) {
    const t = terrainAt(st, x, y), u = unitAt(st, x, y);
    const cls = ["tile",
      moves.has(key(x, y)) ? "move" : "",
      range.has(key(x, y)) ? "range" : "",
      threat.has(key(x, y)) ? "threat" : "",
      st.cursor.x === x && st.cursor.y === y ? "cursor" : "",
      u === st.turn ? "active" : "",
      st.ch.seize && st.ch.seize[0] === x && st.ch.seize[1] === y ? "seize" : ""].join(" ");
    cells += `<div class="${cls}" data-x="${x}" data-y="${y}" style="background:${t.color}"
      title="${t.name}: move cost ${t.cost > 90 ? "∞" : t.cost}, DEF +${t.def}, avoid ${t.avoid}">
      <span class="glyph">${t.glyph}</span>
      ${u ? `<span class="unit ${u.kind} ${embered(u) ? "ember" : ""}">${u.icon}</span>
        <span class="uname">${esc(u.name.split(" ")[0])}</span>${hpBar(u)}
        <span class="uhp">${u.hp}/${u.maxhp}${embered(u) ? " 🔥" : ""}${Object.keys(u.status).map((s) => STATUS[s].icon).join("")}</span>` : ""}
      ${moves.has(key(x, y)) && !u ? `<span class="cost">${moves.get(key(x, y))}</span>` : ""}
    </div>`;
  }
  $("grid").innerHTML = cells;
  // Side panels.
  const focus = ui.hover || st.turn;
  $("focus").innerHTML = focus ? unitCard(focus, st) : "";
  $("forecast").innerHTML = ui.forecast ? forecastHtml(st, ui) :
    `<div class="hint">${st.turn && st.turn.kind === "hero"
      ? `▶ <b>${esc(st.turn.name)}</b> to act: click a blue tile to move, then click a foe in range to attack, press 1-3 for an ability, Space to wait. <b>T</b> = threat range. Wounded heroes (≤½ HP) are 🔥 EMBERED: +50% damage, +15 hit — but Embered kills scar them.`
      : "Enemy is acting…"}</div>`;
  $("log").innerHTML = st.log.map((l) => `<div>${esc(l)}</div>`).join("");
  $("roster").innerHTML = alive(st).map((u) =>
    `<div class="rrow ${u.kind} ${u === st.turn ? "now" : ""}">${u.icon} ${esc(u.name)}
      <span>${u.hp}/${u.maxhp}♥ MOV${effMove(u)} RNG${u.range[0]}-${u.range[1]}</span></div>`).join("");
  $("overlay").innerHTML = overlayHtml(st, ui);
  $("overlay").style.display = $("overlay").innerHTML ? "flex" : "none";
}
function forecastHtml(st, ui) {
  const f = ui.forecast, a = st.turn, d = ui.hover;
  return `<div class="forecast"><b>⚔ FORECAST</b> ${esc(a.name)} → ${esc(d.name)}
    <div class="fgrid"><span>Hit</span><b>${f.hit}%</b><span>Damage</span>
    <b>${f.dmg}${f.ember ? " 🔥×1.5" : ""}${f.kills ? " ☠ KILLS" : ""}</b>
    <span>Crit</span><b>${f.crit}%</b><span>Counter</span><b>${f.counter || "—"}</b></div>
    <small>Terrain ${terrainAt(st, d.x, d.y).name}: DEF +${terrainAt(st, d.x, d.y).def}, avoid ${terrainAt(st, d.x, d.y).avoid}. Click to strike, Esc to cancel.</small></div>`;
}
function overlayHtml(st, ui) {
  if (ui.screen === "title") return `<div class="panel"><h1>🔥 EMBERLINE TACTICS</h1>
    <p class="tagline">Wounded heroes hit harder: below half HP a hero is <b>EMBERED</b> —
    +50% damage, +15 hit — but every Embered kill <b>scars</b> them, and 3 scars retire them forever.</p>
    <p><b>8 classes · 24 abilities · 14 enemy kinds · 6 chapters · 7 terrains · boss + permadeath-lite</b></p>
    <div class="cols"><div><h3>8 Classes</h3>${CLASSES.map((c) => `${c.icon} ${c.name} MOV${c.move} RNG${c.range[0]}-${c.range[1]}`).join("<br>")}</div>
    <div><h3>14 Foes</h3>${ENEMIES.map((e) => `${e.icon} ${e.name}`).join("<br>")}</div>
    <div><h3>6 Chapters</h3>${CHAPTERS.map((c) => `${c.name}<br><small>${c.goal}</small>`).join("<br>")}</div></div>
    <button id="startbtn">▶ Start Chapter 1 (Enter)</button>
    <p><small>Mouse + keyboard: arrows/WASD cursor · Enter select · 1-3 abilities · T threat · Space wait · M mute</small></p></div>`;
  if (ui.screen === "chapters") return `<div class="panel"><h1>🗺 Campaign — 6 Chapters</h1>
    ${CHAPTERS.map((c, i) => `<div class="chrow ${i < st.camp.cleared ? "cleared" : ""} ${i === st.idx ? "current" : ""}">
      <b>${c.name}</b> — ${c.goal} <span>${i < st.camp.cleared ? "🏆 cleared" : i === st.idx ? "▶ current" : "🔒"}</span>
      <small>${c.foes.length} foes: ${[...new Set(c.foes.map((f) => f[0]))].join(", ")}</small></div>`).join("")}
    <p>Scars: ${Object.entries(st.camp.scars).map(([n, s]) => n + " " + s + "/3").join(" · ") || "none yet"}
    ${st.camp.retired.length ? "· Retired: " + st.camp.retired.join(", ") : ""}</p>
    <button id="startbtn">▶ Continue (Enter)</button></div>`;
  if (st.phase === "won") return `<div class="panel"><h1>🏆 ${st.idx >= 5 ? "THE EMBER THRONE FALLS!" : "CHAPTER CLEARED!"}</h1>
    <p>${st.ch.name} — ${st.ch.goal} ✔</p>
    <p class="bigscore">Score ${score(st)}</p><p><small>${SCORE_FORMULA}</small></p>
    <p>Kills ${st.camp.kills} · Heroes standing ${alive(st, "hero").length} ·
    Scars ${Object.values(st.camp.scars).reduce((a, b) => a + b, 0)}</p>
    <button id="startbtn">${st.idx >= 5 ? "↻ New campaign" : "▶ Next chapter"} (Enter)</button></div>`;
  if (st.phase === "lost") return `<div class="panel"><h1>☠ THE EMBERLINE IS BROKEN</h1>
    <p>${st.ch.name} ends in round ${st.round}. The fallen keep their scars.</p>
    <p class="bigscore">Score ${score(st)}</p><p><small>${SCORE_FORMULA}</small></p>
    <button id="startbtn">↻ Retry chapter (Enter)</button></div>`;
  return "";
}

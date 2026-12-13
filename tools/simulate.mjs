// Headless balance check: auto-play every chapter with a greedy hero policy
// through the real engine and report wins, rounds and scars. node tools/simulate.mjs
import { newCampaign, startChapter, moveTiles, strike, endTurn, alive, dist, setSeed } from "../game/src/engine.js";

for (let seed = 1; seed <= 5; seed++) {
  setSeed(seed * 101);
  const camp = newCampaign();
  const results = [];
  for (let ch = 0; ch < 6; ch++) {
    const st = startChapter(camp, ch);
    let guard = 0;
    while (st.phase === "play" && guard++ < 400) {
      const u = st.turn;
      if (!u) break;
      if (u.kind !== "hero") { u.acted = true; continue; }
      const foes = alive(st, "foe");
      if (!foes.length) break;
      const tiles = [...moveTiles(st, u).keys()].map((k) => k.split(",").map(Number));
      let best = null;
      for (const [x, y] of tiles) for (const f of foes) {
        const d = Math.abs(x - f.x) + Math.abs(y - f.y);
        const inRange = d >= u.range[0] && d <= u.range[1];
        const score = (inRange ? 1000 : 0) - d * 10 - f.hp;
        if (!best || score > best.score) best = { x, y, f, inRange, score };
      }
      if (best) { u.x = best.x; u.y = best.y; }
      const target = foes.filter((f) => dist(u, f) >= u.range[0] && dist(u, f) <= u.range[1])
        .sort((a, b) => a.hp - b.hp)[0];
      if (target) strike(st, u, target);
      if (st.phase === "play" && st.turn === u) endTurn(st, u);
    }
    results.push(`ch${ch + 1}:${st.phase}@r${st.round}`);
    if (st.phase !== "won") break;
  }
  console.log("seed", seed, results.join(" "), "kills", camp.kills, "scars", JSON.stringify(camp.scars));
}

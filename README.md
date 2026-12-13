# makefun-tactics-game

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/rendyhermawan22222-source/makefun-tactics-game/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/rendyhermawan22222-source/makefun-tactics-game/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**EMBERLINE TACTICS: wounded heroes hit harder (+50% EMBERED, but Embered kills scar them; 3 scars retire a hero) — 8 classes, 24 abilities, 14 enemy kinds, 6 chapters, 7 terrains, boss + permadeath-lite.**

A complete turn-based tactics campaign in the browser: initiative turn-order
ribbon, BFS movement over terrain costs, attack forecast (hit% / damage /
crit / counter) before you commit, threat-range overlay, status effects
(burn, poison, bleed, slow, stun), rout / seize / survive / boss objectives,
and a final fight against the Ember Tyrant. The twist is the Emberline:
a hero at or below half HP deals +50% damage with +15 hit, so playing hurt
is powerful — but every Embered kill scars that hero, scars permanently
lower max HP, and three scars retire them from the campaign.

Score = kills×100 + chapters×500 + heroes standing×50 − rounds×10.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Mouse + keyboard: click tiles to move/attack, arrows/WASD move the cursor,
Enter selects, 1–3 use abilities, T toggles threat range, Space waits,
M mutes. No network requests; all art is CSS/emoji.

Hand-in program (writes `game/`, `screenshots/` and `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Balance check (auto-plays the campaign through the real engine):

```sh
node tools/simulate.mjs
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>

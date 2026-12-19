# Overgrown 🌼

A cozy pixel-art tactics roguelike. Lead a band of meadow critters against the
Bramble — every friend moves in a pattern you might just recognize, but nobody
here has ever heard of chess.

**Play it: [thistledown.connorrowe.dev](https://thistledown.connorrowe.dev)** — built
for a phone, works anywhere.

| | | |
|---|---|---|
| ![Title](shots/title.png) | ![Meadow Edge](shots/fight.png) | ![The Bramble Heart](shots/boss.png) |

## How it plays

Select a friend, then choose a glowing square. You can also drag a friend
or use the arrow keys and Enter. Escape clears a selection or opens the Journey
menu. The curved arrow undoes a move and the double arrow opens the replay.

Land on a bramble to catch it. A red arrow means a friend is in danger. Block
the attacker, move out of reach or catch it first. Keep the Keeper safe.

After the first clearing, choose a flower path. Gold sunbells grant a bonus
step, blue windbells push brambles away and picking all three pink moonflowers
wins the clearing. Bosses need to be cornered. Between fights you recruit
friends, pick trinkets and brew upgrades at the campfire.

Sister project to [Cozy Sprites](https://github.com/conro1108/cozy_sprites):
same 16×16 aesthetic universe, same dry/warm tone. Where Cozy Sprites is a
check-in-every-few-hours game, this is a sit-down-for-40-minutes game.

## Current state

The full run is playable: **4 regions × 4 clearings**, a boss per region,
camps before bosses, region-shaped recruit pools — and two optional deep
regions past the Bramble Heart for whoever wants more. A trail map shows the
path; a journal remembers every creature met across runs. Difficulty comes from
independent axes rather than just bigger enemy counts — enemy acts-per-turn,
AI dials (foresight, caution, bloodlust), telegraph degradation (full → fickle
→ shrouded), and an anti-stall spread clock. Progression items: trinkets,
camp treats, and per-kind movement upgrades. Mobile UX, coach bubbles, and
sound are in.

See `DESIGN.md` for the vision and `PLAN.md` for the build log.

## Run it

```bash
npm install
npm run dev      # dev server
npm test         # unit tests (Vitest)
npm run build    # typecheck + production build
```

`src/game/` is pure and DOM-free (that's where the tests live); `src/render/`
draws; `src/ui/` wires. Deploys as a static site (Vercel, Vite preset).

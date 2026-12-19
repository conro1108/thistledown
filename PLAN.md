# Overgrown — Implementation Plan

Living doc: check things off, reorder freely. DESIGN.md holds the vision; this holds the
build order. Rule: thin vertical slice first, then features by priority. Don't overspec
ahead of what's built.

## Approach

- Vite + vanilla TypeScript, canvas renderer, Vitest colocated tests.
- `src/game/` is pure and DOM-free (all logic tested there); `src/render/` draws;
  `src/ui/` wires. Deploy: static `dist/` via `npm run build`, Vercel Vite preset.

## Done

**Woodland redesign** — full-window valley and glade paintings, original pixel
lettering, new critters, animated landings and petals. The first fight opens
directly. The Field Guide combines the journal with movement notes. Remaining
ordinary fights offer flower paths, and the Journey menu exposes retry, sound
and return to title. Undo rebuilds the prior decision from the seed. Existing
v7 logs without a path replay with their original empty terrain.


**Core loop** — engine (movement + threats for all kinds), fight loop (telegraph →
player move → resolve → re-telegraph, win/lose), canvas renderer, input + HUD.

**The run** — recruit between fights, Shaken (captured friends sit out one fight),
run win/lose, promotion (a sprout reaching the far edge evolves for the run).

**The ladder** — **6 regions × 4 clearings** (Meadow → Thicket →
Tanglewood → Deep Bramble → Rotwood → Worldroot), a boss per region (Heart Sapling,
Gloom Hollow, Thorned Heart, Bramble Heart, Rotting Heart, Worldheart). **The run
is the first 16**: felling the Bramble Heart is a crossroads — home for tea (a
win) or press on into the two deep regions. 24 straight was a marathon almost
nobody finished. Each clearing
is a template: authored `core` enemies (the lesson) + a points `budget` rolled per run
from a region pool on a dedicated RNG stream, so play choices never shift the ladder.
Camps before bosses; region-shaped recruit pools; roster cap 6.

**Difficulty axes** (independent, not just enemy count):
- Acts-per-turn 1 → 4 across regions.
- AI dials (`AiDials`): foresight (recapture math + preemption), caution, bloodlust,
  temperature. Region 1 stays naive on purpose — punishing the greedy bramble is the lesson.
  AI plays the whole side's best move; one-ply scorer with exchange awareness, not a search.
- Telegraph degradation: full → fickle (two arrows, better one resolves) →
  shrouded/veiled (committed but unshown; tap-to-inspect reach is the read).
- Spread clock (anti-stall): past `after` turns a far-edge square is marked, then a
  thistle sprouts; standing on the mark smothers it. Killed the promotion-farm.
- Board size.

**Progression items** — every one happens *on the board*, and no two share a
mechanic (the first set was six flavours of "also a one-step move" plus four
invisible passives; it got reworked). Camps: Warm mash heals shaken; Honeycake
blossoms a Sprout on the spot. **Trinkets**, region-gated: Dandelion Cloak (a caught
friend drifts home), Bramble Ward (the Keeper shrugs one catch off), Second Breakfast
(a mid-lunge catch earns a second step), Forked Twig (threaten two at once — both
freeze), Acorn Whistle (Keeper swaps with a neighbour — castling's shape), Thorn Pin
(a creature in a slider's lane with something dearer behind can't move — the real
pin), Glowworm Jar (shrouded creatures show arrows), Morning Dew (never shaken). Free
pick after clearing 1, one at each camp. **Movement upgrades** — temporary, keyed by
kind: Long Stride (Sprout doubles from its home row — the real rule), Rootgrip, Long
Legs (Hopper's stretched L), Sidestep/Underbrush (Slink), Cornering (Rumble turns one
corner mid-charge). Gated behind region + owning that kind.

**Shared choice-scene UI** — recruits/camp/trinkets/honeycake/promotion all use one
card-picker: tap a card to choose. The Field Guide explains movement during fights.

**Mobile UX** — split engine (`playerMove` / `resolveEnemyTurn`) so enemy moves are a
watchable beat; full `100dvh` flex layout with cozy sky backdrop; roster is real
`<button>`s with selection/disabled states; persistent goal line + 3-swatch legend;
tap-to-inspect any piece's threat squares. Stalemate guard (`playerHasMove()` auto-waits, loudly).

**Save** — `session.ts` decision-log state machine (seed + log in localStorage, replayed
to reconstruct — never raw board state). Title screen “Continue” resumes mid-fight.
Key bumped whenever an engine change breaks replay; unreplayable logs are discarded.

**PWA** — `manifest.webmanifest`, hand-rolled pixel icons (`scripts/make-icons.mjs`,
from-scratch PNG encoder), iOS meta. `public/sw.js` network-first + cache fallback;
bump `CACHE` to invalidate. Confirmed installing/launching standalone on iPhone.

**Sound** — `audio.ts`, a tiny WebAudio chiptune synth (no assets). Pure
`soundForEvent` maps every FightEvent to a note figure (captures *pop*, a
shaken friend *oofs*, tempo/rescue *sparkle*, a twist *alarms*); move-clicks,
piece-pick blips, win/lose jingles. Deduped per drain, gentle master gain,
persisted mute toggle in the HUD, iOS-safe unlock on first gesture.

**Per-region look** — `render/themes.ts` gives all six regions their own palette,
driving the backdrop (woodland tint and motes), the board grass, and the overlay/card chrome (CSS vars
set on `<html>` per region). The Meadow glows golden and the Worldroot is a cold indigo.

**The trail & the journal** — the clearing intro is a map (`ui/trail.ts`): one
row per region, cleared clearings bloom, the Keeper stands on the current one,
campfire and Heart marked; the faces waiting in the clearing sit under it, with
a `new:` tag for a creature never met. The journal (localStorage, never reset)
keeps creatures met, deepest clearing, runs and wins — the Field Guide shows it as a
strip of faces filling in, and a lost run ends on a recap (how far, who was new)
rather than nothing. Daily seed on the title (`Daily Run`).

## P2 — Open

- [x] **Woodland art pass** — see ART.md for the background sources.
- [ ] **Balance pass on the 24-fight ladder** — dial curve, budgets, spread timings,
      and dual-boss difficulty are all first guesses. Playtest and tune.

## P3 — Later

Events, node-map branching, meta unlocks, ascension, persistent
battle log, Capacitor/native wrapper (not started).

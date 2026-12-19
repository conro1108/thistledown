// Run flow: which screen the session's stage calls for, and every card on the
// path — title, clearing intro, aftermath/recruit, trinket, campfire, promotion.
import { isMuted } from '../audio';
import { movesFor } from '../game/board';
import { DEEP_FIGHTS, FIGHTS_PER_REGION, isBossIndex, REGION_NAMES, regionOf, themeRegion } from '../game/ladder';
import type { PromotionKind } from '../game/fight';
import { KIND_INFO, ROSTER_CAP, TEMP_LIFESPAN, TRINKETS, UPGRADES } from '../game/run';
import { movesThisClearing, newSession, retryFight, totalMoves, undoMove } from '../game/session';
import { iconHTML, type IconName } from '../render/icons';
import { TILE } from '../render/scene';
import { themeFor } from '../render/themes';
import { canvas, hintEl, historyBar, app, menuBtn, undoBtn, overlayEl, soundBtn } from './dom';
import { cap, listKinds, plural, refreshHud, restingHint } from './hud';
import { applyRegionTheme, rainPetals, showChoiceScene, showOverlay, showTitle, type Choice, type SceneOption } from './overlay';
import { sizeCanvas } from './render';
import { MOVE_TAG, OBJECTIVE, S, TRINKET_ICONS, UPGRADE_ICONS } from './state';
import type { Kind, Path } from '../game/types';
import {
  deepestIsThisRun,
  doEntry,
  loadJournal,
  loadSave,
  loadScores,
  metThisRun,
  noteFight,
  noteRunStart,
  noteRunWon,
  persist,
  recordClearing,
  recordRun,
} from './storage';
import { castHere, face, journalStrip, metRow, trailEl, whereLabel } from './trail';
import { beginEnemyTurn, cancelBeat, drainEvents, proceedAfterPlayerAction, scheduleBeat } from './turn';

// ---------- run flow ----------

export function title() {
  cancelBeat();
  S.history = S.drag = S.fight = S.sess = S.run = null;
  S.devDirty = false;
  app.classList.add('home');
  applyRegionTheme(themeFor(0));
  const saved = loadSave();
  const choices: Choice[] = [];
  if (saved) choices.push({
    icon: 'play', primary: true, label: 'Continue',
    fn: () => { S.sess = saved; stageUi(); },
  });

  const start = (daily: boolean) => {
    const begin = () => startRun(daily ? dailySeed() : undefined);
    if (!saved && !daily) return begin();
    showOverlay(daily ? 'Daily Run' : 'New Journey',
      (daily ? 'The same trail for everyone today. A new one grows at midnight.' : '') +
      (saved ? `<span class="objective">Starting over replaces your saved journey at ${whereLabel(saved.run.fightIndex)}.</span>` : ''),
      [{ label: daily ? 'Start daily run' : 'Start again', primary: true, fn: begin }, { label: 'Back', fn: title }]);
  };
  choices.push(
    { icon: saved ? 'sprout' : 'play', label: 'New Journey', primary: !saved, fn: () => start(false) },
    { icon: 'sun', label: 'Daily Run', fn: () => start(true) },
    { icon: 'book', label: 'Field Guide', fn: () => guide(title) },
  );
  showTitle(choices);
}

function guide(back: () => void) {
  const journal = loadJournal();
  const best = loadScores().run;
  const again = () => guide(back);
  const inspect = (kind: Kind) => showOverlay(KIND_INFO[kind].title, KIND_INFO[kind].blurb,
    [{ label: 'Field Guide', fn: again }], [face(kind)]);
  const friends = document.createElement('div');
  friends.className = 'friends';
  for (const kind of ['keeper','sprout','hopper','slink','rumble','duchess'] as const) {
    const btn = document.createElement('button');
    btn.append(face(kind), kind === 'keeper' ? 'Keeper' : KIND_INFO[kind].title);
    btn.onclick = () => inspect(kind);
    friends.append(btn);
  }
  const strip = journalStrip(journal, inspect);
  showOverlay('Field Guide',
    `Move one friend per turn. Tap or drag to a lit square. Land on a bramble to catch it. Keep the Keeper safe!
    <span class="guide-line">Purple arrows show planned moves. Red arrows warn of attacks. Block a path or catch the attacker first.</span>
    <span class="guide-line">${iconHTML('sunbell')} Sunbells give a bonus step without a catch.
    <br>${iconHTML('windbell')} Windbells push adjacent brambles back one square and cancel their moves, even if blocked.
    <br>${iconHTML('blossom')} Pick three moonflowers or catch every bramble to win.</span>
    <span class="guide-line">Reach the far edge with a Sprout to help it grow. Surround a Heart so it has nowhere safe to go.</span>
    ${best == null ? '' : `<span class="objective">Best journey · ${plural(best, 'move')}</span>`}`,
    [{ label: 'Back', fn: back }], strip ? [friends, strip] : [friends]);
}

export function journeyMenu() {
  if (!S.run || !S.sess || S.sess.stage !== 'fight' || S.phase !== 'player' || S.history) return;
  const run = S.run;
  const daily = run.seed === dailySeed() ? 'Daily Run · ' : '';
  showOverlay('Journey', daily + whereLabel(run.fightIndex), [
    { label: 'Resume', primary: true, fn: () => canvas.focus() },
    { label: 'Field Guide', fn: () => guide(journeyMenu) },
    { label: isMuted() ? 'Turn sound on' : 'Mute sound', fn: () => { soundBtn.click(); journeyMenu(); } },
    { label: 'Retry clearing', fn: () => showOverlay('Retry clearing?', 'Return to your first move in this clearing.', [
      { label: 'Retry', primary: true, fn: retryClearing }, { label: 'Back', fn: journeyMenu },
    ]) },
    { label: 'Main menu', fn: title },
  ], [trailEl(run)]);
}

menuBtn.onclick = journeyMenu;
undoBtn.onclick = () => {
  if (!S.sess || S.history || S.devDirty || S.phase !== 'player') return;
  S.sess = undoMove(S.sess);
  persist();
  stageUi();
};

/** The same meadow for everyone today — a small hash of the local date. */
function dailySeed(): number {
  const d = new Date();
  const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0) % 2147483647;
}

function startRun(seed = Date.now() % 2147483647) {
  S.devDirty = false;
  S.sess = newSession(seed);
  persist();
  stageUi();
}

/** Rewind to the top of the clearing that just went wrong and try it again. */
function retryClearing() {
  if (!S.sess) return;
  S.sess = retryFight(S.sess);
  persist();
  stageUi();
}

/** Show whatever screen the session's stage calls for. */

export function stageUi() {
  if (!S.sess) return;
  app.classList.remove('home');
  overlayEl.classList.add('hidden');
  S.run = S.sess.run;
  S.fight = S.sess.fight;
  applyRegionTheme(themeFor(themeRegion(S.run.fightIndex, S.run.deep)));
  switch (S.sess.stage) {
    case 'intro':
      fightIntro();
      break;
    case 'fight':
    case 'promotion':
      enterFight(true);
      break;
    case 'post':
      endOfFightUi();
      break;
    case 'found':
      trinketFound();
      break;
    case 'camp':
      campStop();
      break;
    case 'crossroads':
      crossroadsUi();
      break;
    case 'over':
      endOfRunUi();
      break;
  }
}

/**
 * The clearing's edge: the trail (where you are, what's ahead), the faces
 * waiting in this clearing, then the one line of lesson. The map is the
 * picture; the text is the caption.
 */
function fightIntro() {
  if (!S.run) return;
  const run = S.run;
  const spec = run.fights[run.fightIndex];
  const begin = (path?: Path) => {
    if (S.sess && S.sess.log.length === 0) noteRunStart();
    noteFight(run, spec);
    doEntry({ t: 'begin', path });
    enterFight(false);
  };
  if (run.fightIndex === 0) return begin('sun');
  const boss = isBossIndex(run.fightIndex);
  const paths: Choice[] = boss ? [
    { label: 'Enter clearing', primary: true, fn: () => begin() },
  ] : [
    run.fightIndex % FIGHTS_PER_REGION === 2
      ? { icon: 'windbell', label: 'Windbell path', sub: 'Catch every bramble. Blue flowers push nearby brambles back and stop their moves.', fn: () => begin('wind') }
      : { icon: 'sunbell', label: 'Sunbell path', sub: 'Catch every bramble. The golden flower grants a bonus step.', fn: () => begin('sun') },
    { icon: 'blossom', label: 'Moonflower path', sub: 'Pick three pink flowers or catch every bramble.', fn: () => begin('bloom') },
  ];
  showOverlay(spec.name, spec.intro + (boss ? `<span class="objective">${spec.objective ?? OBJECTIVE}</span>` : ''),
    paths, [trailEl(run), castHere(spec, loadJournal())]);
}

/** Set up the board UI for the session's current fight (fresh or resumed). */
function enterFight(resume: boolean) {
  if (!S.sess || !S.sess.fight) return;
  S.fight = S.sess.fight;
  S.companionPieceId = new Map(S.sess.lineup.map((compIdx, j) => [compIdx, 2 + j]));
  S.phase = 'player';
  S.drag = null;
  S.cursor = null;
  S.selected = null;
  S.inspect = null;
  S.fx = [];
  S.tweens = [];
  cancelBeat(); // a beat left over from the last clearing must never fire into this one
  S.frozenTelegraphs = null;
  S.blockedNote = null;
  S.savedBy = null;
  S.tempoKind = null;
  S.tacticNote = null;
  S.history = null;
  historyBar.classList.add('hidden');
  canvas.width = S.fight.w * TILE;
  canvas.height = S.fight.h * TILE;
  document.querySelector('#board-wrap')!.classList.remove('idle');
  sizeCanvas();
  hintEl.innerHTML = S.fight.freeMoveActive ? 'Bonus step! Move any friend to an empty square.' : restingHint();
  refreshHud();
  if (resume && S.sess.stage === 'promotion') {
    promotionChoice();
    return;
  }
  if (resume && S.sess.resolveDue) {
    beginEnemyTurn();
    return;
  }
  maybeAutoWait();
}

/**
 * Stalemate guard: if nobody can move, say so loudly and let the bramble
 * take its turn rather than soft-locking the fight.
 */
export function maybeAutoWait() {
  if (!S.sess || !S.fight || S.fight.status !== 'playing' || S.phase !== 'player') return;
  if (S.sess.resolveDue || S.sess.stage !== 'fight') return;
  if (S.fight.pieces.some((p) => p.side === 'friend' && movesFor(S.fight!, p).length > 0)) return;
  hintEl.innerHTML = 'Everyone is hemmed in — nowhere to step! Hold tight…';
  scheduleBeat(900, beginEnemyTurn); // tappable-through, like the rest of the beat
}

/** The fight just ended in the session — show the aftermath. */
export function endOfFightUi() {
  if (!S.sess || !S.run) return;
  if (S.sess.stage === 'over') {
    endOfRunUi();
    return;
  }
  if (S.sess.stage === 'crossroads') {
    crossroadsUi();
    return;
  }
  // stage 'post': clearing won, maybe a recruit is watching
  const noteLine = clearingNote();
  const result = S.fight?.path === 'bloom' && !S.fight.flowers.length ? 'Moonflowers gathered!' : 'Clearing won!';

  if (!S.sess.recruitOffers) {
    const why =
      S.run.companions.length >= ROSTER_CAP
        ? 'Camp is full of friends already.'
        : 'The grass is quiet — no one new is watching this time.';
    showOverlay(result, `${why}${noteLine}`, [
      {
        label: 'Onward',
        fn: () => {
          doEntry({ t: 'skip' });
          stageUi();
        },
      },
    ]);
    return;
  }

  showChoiceScene(
    result,
    `Someone shy is watching from the tall grass…${noteLine}`,
    [
      ...S.sess.recruitOffers.map((kind) => ({
        kind,
        label: KIND_INFO[kind].title,
        detail: KIND_INFO[kind].blurb,
        caption: MOVE_TAG[kind] ?? '',
        fn: () => {
          doEntry({ t: 'recruit', kind });
          stageUi();
        },
      })),
      {
        icon: 'leaf' as IconName,
        label: 'Travel light',
        detail: 'No new friends this time — a smaller band moves quicker through the grass.',
        caption: 'Smaller band, quicker going',
        fn: () => {
          doEntry({ t: 'skip' });
          stageUi();
        },
      },
    ],
    'row',
  );
}

/** The quiet line under a won clearing: the fewest-moves record, then who's sitting out. */
function clearingNote(): string {
  if (!S.sess || !S.run) return '';
  const shaken = S.run.companions.filter((c) => c.shaken).map((c) => c.kind);
  const shakenNote = shaken.length
    ? `${cap(listKinds(shaken))} ${shaken.length > 1 ? 'sit' : 'sits'} the next one out.`
    : '';
  const moves = movesThisClearing(S.sess);
  const rec = recordClearing(S.fight?.name ?? 'this clearing', moves);
  const movesNote = rec.improved
    ? `Cleared in ${plural(moves, 'move')} — a new best! ${iconHTML('sparkle')}`
    : rec.best !== undefined
      ? `Cleared in ${plural(moves, 'move')} (best ${rec.best}).`
      : `Cleared in ${plural(moves, 'move')}.`;
  const note = [movesNote, shakenNote].filter(Boolean).join(' ');
  return note ? `<span class="scene-note">${note}</span>` : '';
}

/** A lost run still leaves something behind: how far, and who you met. */
function endOfRunUi() {
  if (!S.run || !S.sess) return;
  const run = S.run;
  if (run.status === 'lost') {
    const journal = loadJournal();
    const i = run.fightIndex;
    const record = deepestIsThisRun(journal) && journal.deepest === i;
    const fresh = metThisRun(journal);
    const daily = run.seed === dailySeed() ? 'Today’s meadow · ' : '';
    const where = `${daily}${whereLabel(i)} — ${REGION_NAMES[regionOf(i)]}.`;
    const above = [trailEl(run, { still: true })];
    if (fresh.length) above.push(metRow(fresh));
    showOverlay(
      'The lantern goes out',
      `The brambles got the Keeper in ${S.fight?.name ?? 'the meadow'}.` +
        (record ? `<span class="objective">${iconHTML('trophy')} Your deepest yet — ${where}</span>` : `<span class="scene-note">${where}</span>`),
      [
        {
          label: 'Retry this clearing',
          sub: 'Back to the start of this fight — same friends, same meadow.',
          primary: true,
          fn: retryClearing,
        },
        { label: 'Main menu', fn: title },
      ],
      above,
    );
    return;
  }
  const friends = run.companions.filter((c) => !c.shaken).length;
  const moves = totalMoves(S.sess);
  const rec = recordRun(moves, !!run.deep);
  noteRunWon(!!run.deep);
  const runNote = rec.improved
    ? ` And in just ${plural(moves, 'move')} — a new record! ${iconHTML('trophy')}`
    : rec.best !== undefined
      ? ` You did it in ${plural(moves, 'move')} (best ${rec.best}).`
      : ` You did it in ${plural(moves, 'move')}.`;
  const story = run.deep
    ? 'The Worldheart bursts into a thousand flowers, and light reaches the bottom of the wood for the first time in an age. ' +
      `Nobody has ever gone this deep. ${run.fightIndex} clearings taken back, and ${friends + 1} of you walking home for tea.`
    : 'Somewhere behind you, someone puts a kettle on. ' +
      `${run.fightIndex} clearings taken back, and ${friends + 1} of you walking home for tea.`;
  showOverlay(
    `The meadow is quiet ${iconHTML('daisy', 'p2')}`,
    story + runNote,
    [{ label: 'Main menu', fn: title }],
    [trailEl(run, { still: true })],
  );
  rainPetals();
}

/**
 * The Bramble Heart just fell. That's the run — unless the player wants the
 * deep path. Both are a choice, neither is a nag: most people should walk
 * home with a win here, and the ones who want more know where it is.
 */
function crossroadsUi() {
  if (!S.run) return;
  showOverlay(
    `The Bramble Heart bursts into flowers ${iconHTML('bloom', 'p2')}`,
    'Every clearing in the meadow is yours. The path home is right there — and under the Heart’s roots, something colder is still breathing.' +
      clearingNote(),
    [
      {
        label: 'Home for tea',
        sub: 'Call it won. Everyone gets a biscuit.',
        primary: true,
        fn: () => {
          doEntry({ t: 'home' });
          stageUi();
        },
      },
      {
        label: 'Press on into the Rotwood',
        sub: `${DEEP_FIGHTS} more clearings below the Heart. Three and four move a turn, most of them shrouded. No mercy left.`,
        fn: () => {
          doEntry({ t: 'deeper' });
          stageUi();
        },
      },
    ],
    [trailEl(S.run, { showDeep: true })],
  );
  rainPetals();
}

function trinketFound() {
  if (!S.sess) return;
  showChoiceScene(
    `Something glints in the grass ${iconHTML('sparkle', 'p2')}`,
    'Half-buried by the path. It hums a little. You can only carry one more thing.',
    S.sess.trinketOffers.map((id) => ({
      icon: TRINKET_ICONS[id],
      label: TRINKETS[id].title,
      detail: TRINKETS[id].blurb,
      fn: () => {
        doEntry({ t: 'trinket', id });
        stageUi();
      },
    })),
  );
}

function campStop() {
  if (!S.sess || !S.run) return;
  const shaken = S.run.companions.filter((c) => c.shaken).map((c) => c.kind);
  const sprouts = S.run.companions.filter((c) => c.kind === 'sprout').length;
  const choices: SceneOption[] = [];
  if (shaken.length) {
    choices.push({
      icon: 'stew',
      label: 'Warm mash',
      detail: `${listKinds(shaken)} perk${shaken.length > 1 ? '' : 's'} right up and rejoin${shaken.length > 1 ? '' : 's'} the band.`,
      fn: () => {
        doEntry({ t: 'heal' });
        stageUi();
      },
    });
  }
  if (sprouts) {
    choices.push({
      icon: 'honey',
      label: 'Honeycake',
      detail: 'Feed a Sprout and it blossoms right here by the fire — a Hopper, a Slink, a Rumble — no far edge required.',
      fn: honeycakeChoice,
    });
  }
  for (const id of S.sess.trinketOffers) {
    choices.push({
      icon: TRINKET_ICONS[id],
      label: TRINKETS[id].title,
      detail: `Spotted at the edge of the firelight. ${TRINKETS[id].blurb}`,
      fn: () => {
        doEntry({ t: 'trinket', id });
        stageUi();
      },
    });
  }
  for (const id of S.sess.upgradeOffers) {
    choices.push({
      icon: UPGRADE_ICONS[id],
      label: UPGRADES[id].title,
      detail: `A trick learned by the fire — it holds for ${TEMP_LIFESPAN} clearings. ${UPGRADES[id].blurb}`,
      fn: () => {
        doEntry({ t: 'upgrade', id });
        stageUi();
      },
    });
  }
  choices.push({
    icon: 'fire',
    label: 'Rest quietly',
    detail: 'Just the crackle of the fire.',
    fn: () => {
      doEntry({ t: 'rest' });
      stageUi();
    },
  });
  showChoiceScene(
    'Campfire',
    'A quiet hollow off the path. The kettle whistles. There’s time for exactly one comfort.',
    choices,
  );
}

/** Honeycake: which Sprout, then what it becomes. One log entry, two taps. */
function honeycakeChoice() {
  if (!S.run) return;
  const sprouts = S.run.companions.map((c, i) => ({ c, i })).filter(({ c }) => c.kind === 'sprout');
  const pick = (idx: number) =>
    showChoiceScene(
      `Something blossoms ${iconHTML('sparkle', 'p2')}`,
      `${S.run!.companions[idx].name} eats the whole cake. Who do they become?`,
      blossomOptions((kind) => {
        doEntry({ t: 'snack', idx, kind });
        stageUi();
      }),
    );
  if (sprouts.length === 1) return pick(sprouts[0].i);
  showChoiceScene(
    `Honeycake ${iconHTML('honey', 'p2')}`,
    'Who gets it? (No take-backs — it is a very good cake.)',
    sprouts.map(({ c, i }) => ({
      kind: c.kind,
      label: c.name,
      detail: `${c.name} the Sprout blossoms into something new.`,
      fn: () => pick(i),
    })),
  );
}

/**
 * The forms a Sprout can take, in the order worth reading. Penning the Heart
 * in takes straight lanes: a band of nothing but leapers and diagonal slinkers
 * can chase it around a clearing forever without ever building a wall. When
 * the band has no lane-holder, lead with the Rumble and say plainly why — this
 * is the choice that decides whether a beginner's run stays winnable.
 */
function blossomOptions(choose: (kind: PromotionKind) => void): SceneOption[] {
  const options: PromotionKind[] = ['hopper', 'slink', 'rumble'];
  // the Duchess only answers late in the run
  if (S.run && S.run.fightIndex >= 4) options.push('duchess');
  const laneHolder = S.run?.companions.some((c) => c.kind === 'rumble' || c.kind === 'duchess');
  if (!laneHolder) options.sort((a, b) => (a === 'rumble' ? -1 : b === 'rumble' ? 1 : 0));
  return options.map((kind) => ({
    kind,
    label: !laneHolder && kind === 'rumble' ? `${KIND_INFO[kind].title} — the safe pick` : KIND_INFO[kind].title,
    detail:
      !laneHolder && kind === 'rumble'
        ? `${KIND_INFO[kind].blurb} Straight lanes are what fence the Heart in — right now nobody in your band holds one.`
        : KIND_INFO[kind].blurb,
    fn: () => choose(kind),
  }));
}

export function promotionChoice() {
  showChoiceScene(
    `Something blossoms ${iconHTML('sparkle', 'p2')}`,
    'Crossing the whole meadow changes a critter. Who do they become?',
    blossomOptions((kind) => {
      doEntry({ t: 'promote', kind });
      drainEvents();
      refreshHud();
      proceedAfterPlayerAction();
    }),
  );
}

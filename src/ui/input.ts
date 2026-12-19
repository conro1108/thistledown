// Pointer input on the board (tap-tap and drag-to-move) and the sound toggle.
import { movesFor, pieceAt } from '../game/board';
import type { Vec } from '../game/types';
import { iconHTML } from '../render/icons';
import { TILE } from '../render/scene';
import { playSfx, toggleMute, unlockAudio } from '../audio';
import { journeyMenu } from './screens';
import { canvas, hintEl, soundBtn, overlayEl } from './dom';
import { refreshHud, restingHint, tapHint } from './hud';
import { S } from './state';
import { attemptMove, pendingBeat, skipEnemyBeat, selectPiece } from './turn';

soundBtn.onclick = () => {
  unlockAudio();
  const nowMuted = toggleMute();
  soundBtn.setAttribute('aria-pressed', String(!nowMuted));
  soundBtn.innerHTML = iconHTML(nowMuted ? 'muted' : 'sound', 'p2');
  if (!nowMuted) playSfx('ui'); // a blip so you hear it come back on
};

// ---------- input ----------

function cellFromEvent(ev: MouseEvent): Vec | null {
  if (!S.fight) return null;
  const r = canvas.getBoundingClientRect();
  const x = Math.floor(((ev.clientX - r.left) / r.width) * S.fight.w);
  const y = Math.floor(((ev.clientY - r.top) / r.height) * S.fight.h);
  if (x < 0 || y < 0 || x >= S.fight.w || y >= S.fight.h) return null;
  return { x, y };
}

/** Pointer position in canvas (board) pixels — the drag's own coordinate space. */
function boardPixel(ev: PointerEvent): Vec | null {
  if (!S.fight) return null;
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * S.fight.w * TILE,
    y: ((ev.clientY - r.top) / r.height) * S.fight.h * TILE,
  };
}

/** How far (in board pixels) a pointer must travel before it's a drag, not a tap. */
const DRAG_SLOP = 3;
/** How high the carried critter floats above the finger, so it stays visible. */
export const DRAG_LIFT = 6;

function legalTarget(pieceId: number, c: Vec): boolean {
  if (!S.fight) return false;
  const p = S.fight.pieces.find((q) => q.id === pieceId);
  return !!p && movesFor(S.fight, p).some((m) => m.x === c.x && m.y === c.y);
}

canvas.addEventListener('pointerdown', (ev) => {
  if (!ev.isPrimary || ev.button !== 0) return;
  S.cursor = null;
  unlockAudio(); // first tap on the board is a valid gesture to start audio
  // A tap that lands mid-animation isn't "too early" any more: it lands the
  // bramble's move now and then does what it was going to do.
  if (pendingBeat) skipEnemyBeat();
  if (S.history || !S.fight || S.fight.status !== 'playing' || S.phase !== 'player') return;
  const c = cellFromEvent(ev);
  if (!c) return;

  const p = pieceAt(S.fight, c.x, c.y);
  // second tap of a tap-tap move: go on pointerdown, not on click — the wait
  // for the up-event is a good chunk of what read as sluggish. A tap on a
  // friend always just picks that friend up: the Whistle's swap (Keeper onto a
  // neighbour) is a drag, so it can never be spent by changing your mind.
  if (S.selected != null && p?.side !== 'friend' && legalTarget(S.selected, c)) {
    attemptMove(S.selected, c);
    return;
  }

  S.inspect = c;
  if (p) {
    S.selected = p.side === 'friend' ? p.id : null;
    if (p.side === 'friend') {
      playSfx('ui'); // picking a friend up
      const at = boardPixel(ev);
      if (at) S.drag = { id: p.id, from: at, at, moved: false };
      canvas.setPointerCapture(ev.pointerId);
    }
    hintEl.innerHTML = tapHint(p);
  } else {
    S.selected = null;
    S.inspect = null;
    hintEl.innerHTML = S.fight.flowers.some(f => f.x === c.x && f.y === c.y) ? flowerHint() : restingHint();
  }
  refreshHud();
});

canvas.addEventListener('pointermove', (ev) => {
  if (!ev.isPrimary || !S.fight || S.phase !== 'player') return;
  if (S.drag) {
    const at = boardPixel(ev);
    if (!at) return;
    S.drag.at = at;
    if (Math.hypot(at.x - S.drag.from.x, at.y - S.drag.from.y) > DRAG_SLOP) S.drag.moved = true;
    const c = cellFromEvent(ev);
    if (c) S.inspect = c;
    return;
  }
  const c = cellFromEvent(ev);
  if (c && S.selected == null) S.inspect = c;
  S.cursor = S.selected != null && c && legalTarget(S.selected, c) ? c : null;
});

canvas.addEventListener('pointerup', (ev) => {
  if (!ev.isPrimary || !S.drag) return;
  const d = S.drag;
  S.drag = null;
  if (canvas.hasPointerCapture(ev.pointerId)) canvas.releasePointerCapture(ev.pointerId);
  if (!d.moved) return; // a tap: the piece stays picked up, waiting for its square
  const c = cellFromEvent(ev);
  // dropped somewhere it can't go — the critter hops back and stays selected,
  // so a misjudged drag costs nothing
  const release = { x: d.at.x / TILE - 0.5, y: (d.at.y - DRAG_LIFT) / TILE - 0.5 };
  if (c && legalTarget(d.id, c)) attemptMove(d.id, c, release);
  else {
    const p = S.fight?.pieces.find(q => q.id === d.id);
    if (!p) return;
    S.tweens = [{id: p.id, from: release, to: {x: p.x, y: p.y}}];
    S.tweenStart = performance.now();
    S.tweenDur = 185;
    S.inspect = {x: p.x, y: p.y};
  }
});

canvas.addEventListener('pointerleave', () => {
  if (!S.drag) S.cursor = null;
  if (!S.selected && !S.drag) S.inspect = null;
});

canvas.addEventListener('pointercancel', () => {
  S.drag = null;
});

// A keyboard cursor occupies a square, independently of a picked-up friend.
// Arrow keys enter the board from the roster or the resting screen.
const navigation: Record<string, Vec> = {
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
};
document.addEventListener('keydown', (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || !overlayEl.classList.contains('hidden')) return;
  if (!S.fight || S.sess?.stage !== 'fight' || S.history || S.drag) return;
  if (ev.key === 'Escape' && !S.selected) return journeyMenu();
  const dir = navigation[ev.key];
  if (!dir && !['Enter', ' ', 'Escape'].includes(ev.key)) return;
  if (!dir && ev.target instanceof HTMLButtonElement) return;
  ev.preventDefault();
  if (pendingBeat) skipEnemyBeat();
  if (S.fight.status !== 'playing' || S.phase !== 'player') return;
  canvas.focus({preventScroll: true});
  if (ev.key === 'Escape') {
    S.cursor = S.inspect = S.selected = null;
    hintEl.innerHTML = restingHint();
    refreshHud();
    return;
  }
  const start = S.fight.pieces.find(p => p.id === (S.selected ?? 1));
  if (!start) return;
  const cursor = S.cursor ?? {x: start.x, y: start.y};
  S.cursor = cursor;
  if (dir) {
    cursor.x = Math.max(0, Math.min(S.fight.w - 1, cursor.x + dir.x));
    cursor.y = Math.max(0, Math.min(S.fight.h - 1, cursor.y + dir.y));
    if (S.selected == null) S.inspect = {...cursor};
  } else if (!ev.repeat) {
    unlockAudio();
    if (S.selected != null && legalTarget(S.selected, cursor)) return attemptMove(S.selected, {...cursor});
    const p = pieceAt(S.fight, cursor.x, cursor.y);
    if (p) selectPiece(p.id);
    else if (S.fight.flowers.some(f => f.x === cursor.x && f.y === cursor.y)) hintEl.innerHTML = flowerHint();
  }
});

function flowerHint() {
  if (S.fight?.path === 'wind') return 'Windbell · Land here to push adjacent brambles back and cancel their moves.';
  return S.fight?.path === 'sun'
    ? 'Sunbell · Land here to move any friend again. The bonus move can’t catch a bramble.'
    : 'Moonflower · Land here to pick it. Pick all three to win this clearing.';
}

document.addEventListener('click', ev => {
  if (!(ev.target instanceof Element) || !ev.target.closest('button') || ev.target.closest('#sound-btn')) return;
  unlockAudio();
  playSfx(ev.target.closest('.title .primary') ? 'journey' : 'ui');
}, true);

// Canvas sizing (integer scale, backdrop horizon) and the rAF draw loop.
import { themeRegion } from '../game/ladder';
import { isSlider } from '../game/board';
import type { Vec } from '../game/types';
import { drawBackdrop } from '../render/backdrop';
import { draw, FX_LIFE, TILE, type PosOverrides } from '../render/scene';
import { themeFor } from '../render/themes';
import { app, backdropCtx, backdropEl, boardAreaEl, canvas, ctx } from './dom';
import { DRAG_LIFT } from './input';
import { S } from './state';

// ---------- sizing & render loop ----------

export function sizeCanvas() {
  const area = boardAreaEl.getBoundingClientRect();
  const {width, height} = app.getBoundingClientRect();
  if (S.fight && area.width && area.height) {
    const scale = Math.max(1, Math.floor(Math.min((area.width - 32) / canvas.width, (area.height - 42) / canvas.height)));
    canvas.style.width = `${canvas.width * scale}px`;
    canvas.style.height = `${canvas.height * scale}px`;
  }
  const scale = Math.max(1, Math.round(Math.min(width / 600, height / 335)));
  const w = Math.ceil(width / scale);
  const h = Math.ceil(height / scale);
  if (backdropEl.width !== w || backdropEl.height !== h) {
    backdropEl.width = w;
    backdropEl.height = h;
  }
  backdropEl.style.width = `${w * scale}px`;
  backdropEl.style.height = `${h * scale}px`;
  const logo = document.querySelector<HTMLCanvasElement>('.wordmark canvas');
  if (logo) {
    const phone = width <= height * 0.95;
    const fit = Math.min(width * (phone ? 0.84 : 0.43) / logo.width, height / 154);
    const unit = Math.max(2, Math.min(8, Math.round(fit), Math.floor(width * (phone ? 1 : 0.51) / logo.width)));
    logo.style.width = `${unit * logo.width}px`;
    logo.style.height = `${unit * logo.height}px`;
  }
}

window.addEventListener('resize', sizeCanvas);
window.addEventListener('orientationchange', () => requestAnimationFrame(sizeCanvas));
// iOS resizes the visual viewport (toolbars, safe-area changes) without always
// firing a window resize — the backdrop has to follow or it leaves a gap.
window.visualViewport?.addEventListener('resize', () => requestAnimationFrame(sizeCanvas));
if ('ResizeObserver' in window) new ResizeObserver(sizeCanvas).observe(boardAreaEl);

const still = matchMedia('(prefers-reduced-motion: reduce)');
let lastFrame = 0;
let frameErrLogged = false;

export function frame(time: number) {
  // A render is pure per frame (it mutates only fx counters), so a thrown draw
  // must never be allowed to kill the rAF loop — that turns one bad frame into
  // a permanently frozen board. Catch, log once, and keep the loop alive.
  try {
    renderFrame(time);
  } catch (err) {
    if (!frameErrLogged) {
      frameErrLogged = true;
      console.error('render frame failed — recovering', err);
    }
  }
  requestAnimationFrame(frame);
}

function renderFrame(time: number) {
  const ticks = Math.max(0, time - lastFrame) * 0.06;
  lastFrame = time;
  if (still.matches) time = 0;
  const theme = themeFor(S.run ? themeRegion(S.run.fightIndex, S.run.deep) : 0);
  const ground: [string, string] = [theme.boardA, theme.boardB];
  drawBackdrop(backdropCtx, backdropEl.width, backdropEl.height, time, !S.run, theme.tint);
  if (S.history) {
    // a remembered board: no selection, no effects, just the moment
    draw(ctx, S.history.states[S.history.idx].f, { selected: null, hover: null, fx: [], ground }, time);
  } else if (S.fight) {
    let overrides: PosOverrides | undefined;
    if (S.tweens.length && !still.matches) {
      const elapsed = Math.min(1, (performance.now() - S.tweenStart) / S.tweenDur);
      overrides = new Map();
      for (const {id, from, to, pushed} of S.tweens) {
        const t = pushed ? Math.max(0, (elapsed - 0.54) / 0.46) : elapsed;
        const kind = S.fight.pieces.find(p => p.id === id)?.kind;
        if (!kind || t >= 1) continue;
        const height = kind === 'hopper' || kind === 'tumbleweed' ? 10 : isSlider(kind) ? 1 : 4;
        const u = Math.min(1, t / 0.76);
        const travel = isSlider(kind) ? 1 - (1 - u) ** 3 : u * u * (3 - 2 * u);
        const rebound = (t - 0.76) / 0.24;
        const lift = t < 0.76 ? 4 * height * u * (1 - u) : height * 0.55 * rebound * (1 - rebound);
        overrides.set(id, { ...lerp(from, to, travel), lift: Math.round(lift), squash: t >= 0.76 && t < 0.9 });
      }
      if (elapsed >= 1) S.tweens = [];
    }
    // a carried critter rides the pointer, centred and lifted clear of the
    // fingertip. Cell coords stay fractional here; the renderer rounds them
    // onto whole pixels, so the pixel grid survives the drag.
    if (S.drag?.moved) {
      overrides = new Map(overrides);
      overrides.set(S.drag.id, {
        x: (S.drag.at.x - TILE / 2) / TILE,
        y: (S.drag.at.y - TILE / 2) / TILE,
        lift: DRAG_LIFT,
      });
    }
    draw(
      ctx,
      S.fight,
      {
        selected: S.selected,
        hover: S.inspect,
        cursor: S.cursor,
        fx: still.matches ? [] : S.fx.filter(f => f.t >= 0),
        carried: S.drag?.moved ? S.drag.id : undefined,
        posOverrides: overrides,
        telegraphOverride: S.frozenTelegraphs ?? undefined,
        revealVeiled: S.revealVeiled || undefined,
        ground,
      },
      time,
    );
    for (const f of S.fx) f.t += ticks;
    // per-kind lifetimes: a trinket save lingers well past a scuffle
    S.fx = S.fx.filter((f) => f.t < FX_LIFE[f.kind]);
  }
}

function lerp(a: Vec, b: Vec, t: number): Vec {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

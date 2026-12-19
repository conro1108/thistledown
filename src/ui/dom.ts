// The DOM shell: builds #app's markup once and exports every element the UI touches.
import { iconHTML } from '../render/icons';
import { isMuted } from '../audio';

export const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <canvas id="backdrop" width="1" height="1"></canvas>
  <div id="tools">
    <button id="sound-btn" class="trinket" title="Toggle sound" aria-pressed="${!isMuted()}">${iconHTML(isMuted() ? 'muted' : 'sound', 'p2')}</button>
    <button id="fullscreen" class="trinket" title="Toggle fullscreen">${iconHTML('expand','p2')}</button>
  </div>
  <div id="play">
  <header id="hud">
    <button id="menu-btn" class="trinket" title="Journey menu">${iconHTML('menu','p2')}</button>
    <span id="fightname">Overgrown</span>
    <span id="hud-right"><button id="dev-btn" class="trinket" title="Dev">${iconHTML('wrench', 'p2')}</button><button id="history-btn" class="trinket hidden" title="Look back">${iconHTML('rewind', 'p2')}</button><button id="undo" class="trinket" title="Undo move">${iconHTML('back','p2')}</button></span>
  </header>
  <div id="board-area">
    <div id="board-wrap" class="idle">
      <canvas tabindex="0" aria-label="Clearing. Use arrow keys to choose a square, Enter to select or move." id="board" width="96" height="96"></canvas>
    </div>
    <div id="history-bar" class="hidden">
      <button id="hist-prev">‹</button>
      <span id="hist-label"></span>
      <button id="hist-next">›</button>
      <button id="hist-live">Back to now</button>
    </div>
  </div>
  <span id="trinkets"></span>
  <div id="status" aria-live="polite">
    <div id="status-line"></div>
    <div id="hint"></div>
  </div>
  <div id="roster"></div>
  </div>
  <div id="overlay" class="hidden"></div>
`;

export const canvas = document.querySelector<HTMLCanvasElement>('#board')!;
export const ctx = canvas.getContext('2d')!;
export const backdropEl = document.querySelector<HTMLCanvasElement>('#backdrop')!;
export const backdropCtx = backdropEl.getContext('2d')!;
export const boardAreaEl = document.querySelector<HTMLDivElement>('#board-area')!;
export const hudEl = document.querySelector<HTMLElement>('#hud')!;
export const hudName = document.querySelector<HTMLSpanElement>('#fightname')!;
export const trinketsEl = document.querySelector<HTMLSpanElement>('#trinkets')!;
export const statusEl = document.querySelector<HTMLDivElement>('#status')!;
export const statusLineEl = document.querySelector<HTMLDivElement>('#status-line')!;
export const hintEl = document.querySelector<HTMLDivElement>('#hint')!;
export const rosterEl = document.querySelector<HTMLDivElement>('#roster')!;
export const overlayEl = document.querySelector<HTMLDivElement>('#overlay')!;
export const historyBtn = document.querySelector<HTMLButtonElement>('#history-btn')!;
export const devBtn = document.querySelector<HTMLButtonElement>('#dev-btn')!;
export const soundBtn = document.querySelector<HTMLButtonElement>('#sound-btn')!;
export const historyBar = document.querySelector<HTMLDivElement>('#history-bar')!;
export const histPrev = document.querySelector<HTMLButtonElement>('#hist-prev')!;
export const histNext = document.querySelector<HTMLButtonElement>('#hist-next')!;
export const histLabel = document.querySelector<HTMLSpanElement>('#hist-label')!;
export const histLive = document.querySelector<HTMLButtonElement>('#hist-live')!;

export const undoBtn = document.querySelector<HTMLButtonElement>('#undo')!;
export const menuBtn = document.querySelector<HTMLButtonElement>('#menu-btn')!;
const fullscreen = document.querySelector<HTMLButtonElement>('#fullscreen')!;
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen().catch(() => { fullscreen.hidden = true; });
};

// The backdrop remains visible under dialogs. The controls beneath them
// must also be unreachable to keyboard navigation.
const play = document.querySelector<HTMLElement>('#play')!;
const tools = document.querySelector<HTMLElement>('#tools')!;
new MutationObserver(() => {
  const open = !overlayEl.classList.contains('hidden');
  play.inert = open;
  tools.inert = open && !overlayEl.querySelector('.title');
}).observe(overlayEl, { attributes: true, attributeFilter: ['class'], childList: true });

import type { Kind } from '../game/types';

/**
 * 12×12 pixel maps, drawn 1 canvas px per cell inside a 16px tile.
 * '.' is transparent; every other char must exist in `colors`.
 * Row lengths are enforced by sprites.test.ts.
 */
export interface Sprite {
  rows: string[];
  colors: Record<string, string>;
}

export const SPRITE_SIZE = 12;

export const SPRITES: Record<Kind, Sprite> = {
  keeper: {
    colors: { l: '#daf765', g: '#85ba31', m: '#38733b', f: '#ffdb9e', k: '#2a2428', r: '#dc4424', o: '#ff7431', a: '#ef9626', w: '#fff8a1', b: '#763b27' },
    rows: [
      '...lg..lg...', '....mgmg....', '...llgggm...', '..lggggggm..',
      '..ggffffgm..', '..gfkffkfm..', '..mmffffmm..', '.k.ooooorr..',
      'aka.gggm.rr.', 'awa.glgmm.r.', 'aaa.gggmm...', '....bb.bb...',
    ],
  },
  sprout: {
    colors: { s: '#83422e', b: '#b46538', f: '#ffe3a9', k: '#261e28', n: '#553031', h: '#ed9652', p: '#fa9a74', g: '#81b932' },
    rows: [
      '............','...g..gg....','..h.gg...h..','..bhbh..bh..',
      '.hbbbhbbbs..','.bsbbsbfff..','hsbhsbffkff.','bsbbsbfffffk',
      '.ssbsbfppff.','..ssbfffff..','...nn..nn...','............',
    ],
  },
  hopper: {
    colors: { w: '#fff9e2', p: '#feaa9c', k: '#36232b', m: '#ded1bd', r: '#e47a64', a: '#f8ac36' },
    rows: [
      '..ww....ww..','.wpw....wpw.','.wpw....wpw.','..pw....wp..',
      '..wwwwwwww..','.wwwwwwwwww.','.wwkwwwwkww.','.wpwwrrwwpw.',
      '..mwwwwwwm..','...aaamaa...','..wwmmmmww..','..mm....mm..',
    ],
  },
  slink: {
    colors: { o: '#f98830', h: '#ffb345', m: '#7c3d32', c: '#fff0c9', k: '#30242d', b: '#c84c25' },
    rows: [
      '............','.m.....m....','.om...mo....','.ohhhhoo..c.',
      '.ooooooo.ccc','.ckooookc.oo','..cckkcc.ooo','...cccoobbo.',
      '...ccooobb..','...bbobbb...','...mm..mm...','............',
    ],
  },
  rumble: {
    colors: { g: '#7d8397', w: '#fff6de', k: '#181b2a', b: '#414258', s: '#a8adba', r: '#f49741' },
    rows: [
      '............','..b......b..','..ggssssgg..','.wwbbwwbbww.',
      '.wbkbwwbkbw.','.wbbwwwwbbw.','.ggwwkkwwgg.','..brrwwrrb..',
      '.gggbbbbggg.','.gbbbbbbbbg.','..bb....bb..','............',
    ],
  },
  duchess: {
    colors: { w: '#fff9ea', v: '#cdc6e8', k: '#33303b', y: '#ffbb39', b: '#7568a8' },
    rows: [
      '...yy..y....','...www......','..vwkwyyy...','...vww......',
      '....vw......','....vw....w.','..wwwww..vw.','.wwvwwwwwwv.',
      '..vvbvwwvv..','...vvvbb....','....y.y.....','....y..yy...',
    ],
  },
  thistle: {
    colors: { v: '#9952cc', h: '#df8cf5', k: '#321f4b', g: '#297054', m: '#6db64b', f: '#fed874', b: '#663493' },
    rows: [
      '.....h......','..h..v...h..','..vvhhv.vv..','...hhvvvv...',
      '..hvvvvvvb..','..vbkkkkbb..','..bkfkkfkb..','...bbkkbb...',
      '.mg..gg..mm.','..mggggggg..','....gggg....','...gg..gg...',
    ],
  },
  tumbleweed: {
    colors: { t: '#e09656', d: '#a3535d', k: '#331e41' },
    rows: [
      '............',
      '............',
      '...t.tt.t...',
      '..tdtttdt...',
      '.ttttdtttt..',
      '.tdtkttktt..',
      '.ttttttttt..',
      '.tdttdtttd..',
      '..ttttttt...',
      '...tt.tt....',
      '............',
      '............',
    ],
  },
  creeper: {
    colors: { g: '#4f7d43', l: '#7fae64', y: '#e8e06a' },
    rows: [
      '.....ll.....',
      '....gg......',
      '...gygyg....',
      '....gg......',
      '.....gg.....',
      '..l...gg....',
      '....ggg.....',
      '...gg.......',
      '...gg...l...',
      '....ggg.....',
      '......gg....',
      '............',
    ],
  },
  golem: {
    colors: { b: '#6e4f33', d: '#4a3320', y: '#ffce54', g: '#6a8f4a' },
    rows: [
      '............',
      '..d.dddd.d..',
      '..dbbbbbbd..',
      '..bbbbbbbb..',
      '..bybbbbyb..',
      '..bbbbbbbb..',
      '..bbgbbgbb..',
      '..bbbbbbbb..',
      '...bbbbbb...',
      '..dd.dd.dd..',
      '..d...d..d..',
      '............',
    ],
  },
  gloom: {
    colors: { v: '#7a5fae', d: '#4a3670', y: '#f0e68c' },
    rows: [
      '............',
      '....dddd....',
      '...dvvvvd...',
      '..dvvvvvvd..',
      '..dvyvvyvd..',
      '..dvvvvvvd..',
      '..dvvvvvvd..',
      '...dvvvvd...',
      '..d.dvvd.d..',
      '....d..d....',
      '............',
      '............',
    ],
  },
  heart: {
    colors: { p: '#4a2b5e', v: '#7a4a9e', k: '#241533', w: '#c9a0e8', t: '#3a5a35' },
    rows: [
      '.t........t.',
      '.pp.t..t.pp.',
      'ppvptpptpvpp',
      'pvvvpvvpvvvp',
      'pvkvvvvvvkvp',
      'pvvvvvwvvvvp',
      '.pvvvwvvvvp.',
      '.pvvvvvvvvp.',
      '..pvvvvvvp..',
      '...pvvvvp...',
      '....pvvp....',
      '.....pp.....',
    ],
  },
};

/**
 * The rank badge: a 3×3 pip that says *how this creature moves*, drawn
 * identically on both sides and tinted by team. Two critters wearing the same
 * pip are the same piece — the thing playtesters could not read off the art,
 * since a Hopper and a Tumbleweed have nothing visual in common.
 *
 * The shapes are the movement itself: a dot that goes one square, an L, a
 * diagonal cross, a straight-lane plus, and a filled block for "everything".
 * The Keeper and the Bramble Heart get none — there is exactly one of each on
 * the board and neither is ever mistaken for anything else.
 */
export const RANK_BADGE: Partial<Record<Kind, string[]>> = {
  sprout: ['...', '.#.', '...'],
  thistle: ['...', '.#.', '...'],
  hopper: ['#..', '#..', '##.'],
  tumbleweed: ['#..', '#..', '##.'],
  slink: ['#.#', '.#.', '#.#'],
  creeper: ['#.#', '.#.', '#.#'],
  rumble: ['.#.', '###', '.#.'],
  golem: ['.#.', '###', '.#.'],
  duchess: ['###', '###', '###'],
  gloom: ['###', '###', '###'],
};

/** Lantern-warm for the friends, dusk-purple for the bramble. */
const BADGE_INK: Record<'friend' | 'bramble', string> = {
  friend: '#ffd966',
  bramble: '#d9a2ff',
};

/**
 * The chip the pip sits on — dark enough that the glyph reads over any sprite,
 * but translucent and corner-clipped so it sits under the art like a little
 * enamel badge instead of a black sticker.
 */
const BADGE_PLATE = 'rgba(24, 16, 34, 0.82)';

/**
 * Paint the rank badge as a 5×5 chip: a dark plate with the pip inked on top.
 * A bare glyph over the art read as a stray pixel of dirt, so the plate is what
 * makes it a label. `px`/`py` are the chip's top-left in canvas pixels.
 */
export function drawRankBadge(
  ctx: CanvasRenderingContext2D,
  kind: Kind,
  side: 'friend' | 'bramble',
  px: number,
  py: number,
) {
  const rows = RANK_BADGE[kind];
  if (!rows) return;
  ctx.fillStyle = BADGE_PLATE;
  ctx.fillRect(px + 1, py, 3, 5); // the plate, minus its four corner pixels
  ctx.fillRect(px, py + 1, 5, 3);
  ctx.fillStyle = BADGE_INK[side];
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      if (rows[y][x] === '#') ctx.fillRect(px + 1 + x, py + 1 + y, 1, 1);
    }
  }
}

export function drawSprite(ctx: CanvasRenderingContext2D, kind: Kind, px: number, py: number, squash = false) {
  const spr = SPRITES[kind];
  // Drop a scanline at the waist on impact, keeping the feet anchored.
  const sy = (y: number) => py + y + (squash && y < 8 ? 1 : 0);
  ctx.fillStyle = '#282032';
  for (let y = 0; y < spr.rows.length; y++) {
    const row = spr.rows[y];
    for (let x = 0; x < row.length; x++) {
      if (!spr.colors[row[x]]) continue;
      if (!spr.colors[row[x - 1]]) ctx.fillRect(px + x - 1, sy(y), 1, 1);
      if (!spr.colors[row[x + 1]]) ctx.fillRect(px + x + 1, sy(y), 1, 1);
      if (spr.rows[y - 1]?.[x] === '.') ctx.fillRect(px + x, sy(y) - 1, 1, 1);
      if (spr.rows[y + 1]?.[x] === '.') ctx.fillRect(px + x, sy(y) + 1, 1, 1);
    }
  }
  for (let y = 0; y < spr.rows.length; y++) {
    const row = spr.rows[y];
    for (let x = 0; x < row.length; x++) {
      const c = spr.colors[row[x]];
      if (c) {
        ctx.fillStyle = c;
        ctx.fillRect(px + x, sy(y), 1, 1);
      }
    }
  }
}

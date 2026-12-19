// Cache the static painting on a small pixel grid. Only the wind, lantern
// sparks and drifting leaves need repainting between resizes.
const valley = new Image();
const glade = new Image();
valley.src = '/valley.png';
glade.src = '/glade.png';
const landscape = document.createElement('canvas');
let key = '';

export function drawBackdrop(c: CanvasRenderingContext2D, w: number, h: number, time: number,
  title: boolean, tint: string) {
  const art = title ? valley : glade;
  // A PNG reports its dimensions before it can be drawn. Don't cache an empty scene.
  if (!art.complete || !art.naturalWidth) return;
  const next = [w,h,title,tint].join('/');
  if (key !== next) {
    key = next;
    landscape.width = w;
    landscape.height = h;
    const bg = landscape.getContext('2d')!;
    const portrait = title && w < h * 0.95;
    const height = portrait ? Math.min(Math.round(h * 0.76), Math.round(w * 1.55)) : h;
    const scale = Math.max(w / art.width, height / art.height);
    const dw = Math.ceil(art.width * scale);
    const dh = Math.ceil(art.height * scale);
    const x = portrait ? Math.max(w - dw, Math.round(w * 0.5 - dw * 0.777)) : Math.round((w - dw) * (title ? 0.67 : 0.5));
    bg.fillStyle = '#05212a';
    bg.fillRect(0, 0, w, h);
    bg.drawImage(art, x, Math.round((height - dh) * 0.53), dw, dh);
    if (portrait) {
      const fade = bg.createLinearGradient(0, 0, 0, height);
      fade.addColorStop(0, '#002131c9');
      fade.addColorStop(0.42, '#00213100');
      fade.addColorStop(0.72, '#05212a00');
      fade.addColorStop(1, '#05212a');
      bg.fillStyle = fade;
      bg.fillRect(0, 0, w, height);
    } else if (!title) {
      bg.fillStyle = tint;
      bg.fillRect(0,0,w,h);
    }
  }
  c.drawImage(landscape, 0, 0);
  const t = time / 1000;
  for (let i = 0; i < 56; i++) {
    const leaf = i % 6 === 1;
    const x = Math.round((i * 173 + (leaf ? t * 12 : 0) + Math.sin(i + t * 0.56) * 9) % (w + 12));
    const y = Math.round((i * 71 + (leaf ? t * 11 : -t * 2) + Math.sin(i * 7 + t) * 4) % (h + 10) + h + 10) % (h + 10) - 5;
    const pulse = Math.sin(i * 37 + t * 1.45);
    if (leaf) {
      c.fillStyle = i % 4 === 1 ? '#e7c653' : '#a2c442';
      c.fillRect(x, y, 3, 1);
      c.fillRect(x + Math.sign(pulse), y + 1, 2, 1);
    } else if (pulse > -0.3) {
      c.globalAlpha = 0.3 + pulse * 0.65;
      c.fillStyle = '#ffca3d44';
      c.fillRect(x-1,y-1,4,4);
      c.fillStyle = '#ffef89';
      c.fillRect(x,y,2,2);
      if (pulse > 0.94) {
        c.fillRect(x, y-2, 1, 6);
        c.fillRect(x-1, y, 4, 1);
      }
      c.globalAlpha = 1;
    }
  }
}

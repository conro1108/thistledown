// Hand-lettered on the same grid as the foliage. One string per scanline.
const letters: Record<string, string[]> = {
  O: [
    '...######...', '..########..', '.####..####.', '####....####',
    '###......###', '###......###', '###......###', '###......###',
    '###......###', '###......###', '###......###', '####....####',
    '.####..####.', '..########..', '...######...',
  ],
  v: [
    '###.....###','###.....###','###.....###','###.....###',
    '.###...###.','.###...###.','..###.###..','..###.###..',
    '...#####...','...#####...','....###....',
  ],
  e: [
    '..######..','.########.','###....###','###....###',
    '##########','##########','###.......','###.......',
    '.###....##','.#########','..#######.',
  ],
  r: [
    '###..###','###.####','########','####....','###.....',
    '###.....','###.....','###.....','###.....','###.....','###.....',
  ],
  g: [
    '..####.###','.#########','####..####','###....###',
    '###....###','###....###','###....###','####..####',
    '.#########','..####.###','.......###','.......###',
    '##....####','#########.','.#######..',
  ],
  o: [
    '..######..','.########.','####..####','###....###','###....###',
    '###....###','###....###','###....###','####..####','.########.','..######..',
  ],
  w: [
    '###.........###','###.........###','###.........###','###...###...###',
    '###...###...###','###..#####..###','.###.#####.###.','.######.######.',
    '.######.######.','..####...####..','...##.....##...',
  ],
  n: [
    '###.####..','#########.','####..####','###....###','###....###',
    '###....###','###....###','###....###','###....###','###....###','###....###',
  ],
};

export function wordmark() {
  const canvas = document.createElement('canvas');
  canvas.width = 117;
  canvas.height = 34;
  canvas.setAttribute('aria-hidden', 'true');
  const c = canvas.getContext('2d')!;
  const pixels: [number, number][] = [];
  let pen = 6;
  for (const letter of 'Overgrown') {
    const rows = letters[letter];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++)
        if (row[x] === '#') pixels.push([pen + x, y + (letter === 'O' ? 9 : 13)]);
    });
    pen += rows[0].length + 1;
  }
  const layer = (color: string, dy: number, pad: number) => {
    c.fillStyle = color;
    for (const [x, y] of pixels) c.fillRect(x - pad, y + dy - pad, 1 + pad * 2, 1 + pad * 2);
  };
  layer('#0a1e23', 3, 2);
  layer('#0a1e23', 0, 2);
  layer('#543528', 2, 1);
  layer('#482b22', 0, 1);
  layer('#ba672e', 2, 0);
  layer('#f4ab4c', 1, 0);
  for (const [x, y] of pixels) {
    c.fillStyle = y < 17 ? '#fff9d5' : y < 21 ? '#ffedab' : '#ffda83';
    c.fillRect(x, y, 1, 1);
  }
  const colors: Record<string, string> = {
    d: '#0e2822', m: '#39752b', g: '#88bd32', l: '#d5e955',
    p: '#fff9db', o: '#ffaf34', a: '#ffdf7b',
  };
  const stamp = (x: number, y: number, rows: string[], flip = false) => {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (!colors[ch]) return;
      c.fillStyle = colors[ch];
      c.fillRect(x + (flip ? -i : i), y + j, 1, 1);
    }));
  };
  const leaf = ['.ddddd...', 'dlggggdd.', '.dlggggmd', '.dmgllgmd', '..dmmmlmd', '...ddddld', '.......dd'];
  const flower = ['..pp..','p.pp.p','ppoopp','ppoopp','..pp..','..pp..'];
  const star = ['..a..','..p..','apppa','..p..','..a..'];
  stamp(44, 5, leaf);
  stamp(61, 2, leaf, true);
  stamp(52, 7, ['.dgmd','dgmd.', 'dgd..','dgd..','dmd..','dd...']);
  stamp(1, 4, leaf);
  stamp(1, 23, leaf);
  stamp(13, 24, leaf, true);
  stamp(3, 23, flower);
  stamp(111, 7, leaf, true);
  stamp(106, 24, leaf);
  stamp(108, 23, flower);
  stamp(25, 7, star);
  stamp(85, 8, star);
  stamp(65, 26, star);
  return canvas;
}

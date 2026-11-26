// Pixel type and icons drawn from squares, so they stay sharp at any integer scale.
// Web pixel fonts (Tiny5, Pixelify) put bearings and advances off their own grid and blur in CSS; this doesn't.

// 5x7 glyphs, only the characters the site shows in pixel type.
const G = {
  0: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  3: ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  6: ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  9: [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
  "%": ["##...", "##..#", "...#.", "..#..", ".#...", "#..##", "...##"],
  "З": [".###.", "#...#", "....#", "..##.", "....#", "#...#", ".###."],
  "А": [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  "Г": ["#####", "#....", "#....", "#....", "#....", "#....", "#...."],
  "Р": ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  "У": ["#...#", "#...#", "#...#", ".####", "....#", "#...#", ".###."],
  "К": ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  ".": [".", ".", ".", ".", ".", ".", "#"],
  " ": ["...", "...", "...", "...", "...", "...", "..."],
};

// Text -> list of [x, y] cells (1 cell = 1 font pixel), plus width in cells.
export function cells(text) {
  const out = [];
  let x = 0;
  for (const ch of String(text)) {
    const g = G[ch] ?? G[" "];
    g.forEach((row, y) => [...row].forEach((c, dx) => c === "#" && out.push([x + dx, y])));
    x += g[0].length + 1;
  }
  return { out, w: Math.max(0, x - 1), h: 7 };
}

// Inline SVG; its CSS height should be a multiple of 7px to land every square on a device pixel.
export function pixelSvg(text, cls = "pxt") {
  const { out, w, h } = cells(text);
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" role="img" aria-label="${text}" style="aspect-ratio:${w}/${h}">` +
    `<path fill="currentColor" d="${out.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join("")}"/></svg>`;
}

// Same text on a canvas at an integer scale and integer origin.
export function drawPixelText(ctx, text, x, y, scale) {
  for (const [cx, cy] of cells(text).out) ctx.fillRect(Math.round(x) + cx * scale, Math.round(y) + cy * scale, scale, scale);
}

// Pixel art from rows of characters -> SVG. pal maps characters to colors.
export function art(rows, pal, { cls = "", label } = {}) {
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  const by = {};
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (pal[c]) (by[pal[c]] ??= []).push(`M${x} ${y}h1v1h-1z`); }));
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>` +
    Object.entries(by).map(([fill, d]) => `<path fill="${fill}" d="${d.join("")}"/>`).join("") + `</svg>`;
}

// Pixel disc: fill inside, 1-cell outline, hard shadow 1 cell down-right.
export function disc(n, fill, line, cls = "sticker__bg") {
  const r = n / 2, inn = (x, y) => (x + 0.5 - r) ** 2 + (y + 0.5 - r) ** 2 <= r * r;
  const rows = [];
  for (let y = 0; y <= n; y++) {
    let s = "";
    for (let x = 0; x <= n; x++) {
      const i = x < n && y < n && inn(x, y);
      const edge = i && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !(x + dx >= 0 && y + dy >= 0 && x + dx < n && y + dy < n && inn(x + dx, y + dy)));
      const shadow = !i && x > 0 && y > 0 && inn(x - 1, y - 1);
      s += edge ? "k" : i ? "f" : shadow ? "k" : ".";
    }
    rows.push(s);
  }
  return art(rows, { k: line, f: fill }, { cls });
}

// Icons (currentColor). "#" = filled pixel.
const I = {
  play: ["...........", "..#........", "..##.......", "..###......", "..####.....", "..#####....", "..####.....", "..###......", "..##.......", "..#........", "..........."],
  pause: ["...........", "..##..##...", "..##..##...", "..##..##...", "..##..##...", "..##..##...", "..##..##...", "..##..##...", "..##..##...", "..##..##...", "..........."],
  next: ["...........", ".#.....##..", ".##....##..", ".###...##..", ".####..##..", ".#####.##..", ".####..##..", ".###...##..", ".##....##..", ".#.....##..", "..........."],
  prev: ["...........", "..##.....#.", "..##....##.", "..##...###.", "..##..####.", "..##.#####.", "..##..####.", "..##...###.", "..##....##.", "..##.....#.", "..........."],
  cart: ["...........", "##.........", ".#.........", ".#########.", ".##.....#..", "..#.....#..", "..#######..", "..#........", "..########.", "...##..##..", "...##..##.."],
  geo: ["....#....", "....#....", "..#####..", ".#..#..#.", "#########", ".#..#..#.", "..#####..", "....#....", "....#...."],
  plane: ["...........", ".........##", ".......####", ".....###.##", "...###..##.", ".###...##..", "####..##...", "...####....", "....###....", ".....##....", ".....#....."],
  star: ["....#....", "....#....", "...###...", "#########", ".#######.", "..#####..", "..##.##..", ".##...##.", "##.....##"],
};
export const icon = (name, cls = "pxi") => art(I[name], { "#": "currentColor" }, { cls });

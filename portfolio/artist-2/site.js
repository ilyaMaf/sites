// ЛИЛИ ПИКС, тур «Загрузка 99%»: data + art. Fictional artist, venues and tracks.
import { start, reduced } from "./tour.js";
import { pixelSvg, drawPixelText, art, disc, icon } from "./pixel.js";

const n = (s) => s.trim().split(/\s+/).map((x) => (x === "." ? null : x.includes(",") ? x.split(",").map(Number) : +x));
const rest = (k) => Array(k).fill(null);
const chords = (list, len = 16) => list.flatMap((c) => [c, ...rest(len - 1)]);

// Tour: west to east, finale in Khabarovsk. Chelyabinsk sold out, Tyumen added.
const stops = [
  { city: "Калининград", venue: "Клуб «Дискета»", day: -16, tz: 2 },
  { city: "Санкт-Петербург", venue: "Пиксель Холл", day: -13, tz: 3 },
  { city: "Москва", venue: "Сахарная Вата Арена", day: -10, tz: 3 },
  { city: "Ярославль", venue: "Тамагочи", day: -7, tz: 3 },
  { city: "Воронеж", venue: "Мармелад", day: -4, tz: 3 },
  { city: "Сочи", venue: "Лимонад Бич", day: -1, tz: 3 },
  { city: "Волгоград", venue: "Батарейка", day: 3, tz: 3, status: "few" },
  { city: "Саратов", venue: "Кассета", day: 6, tz: 4 },
  { city: "Уфа", venue: "Попкорн Холл", day: 9, tz: 5 },
  { city: "Челябинск", venue: "Сабвуфер", day: 12, tz: 5, status: "soldout" },
  { city: "Тюмень", venue: "Модем", day: 14, tz: 5, status: "new" },
  { city: "Томск", venue: "Розовый Ангар", day: 18, tz: 7, status: "few" },
  { city: "Барнаул", venue: "Карамель", day: 21, tz: 7 },
  { city: "Якутск", venue: "Жвачка Холл", day: 25, tz: 9 },
  { city: "Хабаровск", venue: "Конфетти", day: 28, tz: 10 },
];

const kick = (p, g = 1) => ({ type: "kick", from: 190, to: 50, dec: 0.18, p, gain: g });
const snare = (p) => ({ type: "noise", filter: "highpass", freq: 1500, dec: 0.1, gain: 1, p });
const hat = (p) => ({ type: "noise", freq: 9000, dec: 0.025, open: 0.12, gain: 0.35, p });
const sq = (o) => ({ wave: "square", cutoff: 5000, env: 1, q: 0.5, dec: 0.1, gain: 0.45, ...o });

const tracks = [
  {
    title: "Сохранить как…", bpm: 150, dur: 78,
    voices: [
      kick("x.......x.x....."),
      snare("....x.......x..."),
      hat("x.x.x.x.x.x.x.xo"),
      sq({ oct: 1, dec: 0.12, gain: 0.5, p: n("12 . 7 . 12 . 4 . 12 . 7 . 4 . 7 . 9 . 4 . 9 . 1 . 9 . 4 . 1 . 4 . 5 . 0 . 5 . 9 . 5 . 0 . 5 . 9 . 7 . 2 . 7 . 11 . 7 . 2 . 7 . 11 .") }),
      sq({ oct: 2, dec: 0.07, gain: 0.32, send: 0.3, p: n("12 16 19 24 12 16 19 24 9 12 16 21 9 12 16 21 5 9 12 17 5 9 12 17 7 11 14 19 7 11 14 19") }),
      { wave: "triangle", oct: 0, cutoff: 3000, env: 1, dec: 0.18, gain: 1.6, p: n("0 . 0 12 . 0 12 . -3 . -3 9 . -3 9 . -7 . -7 5 . -7 5 . -5 . -5 7 . -5 7 .") },
    ],
  },
  {
    title: "Тамагочи", bpm: 132, dur: 82,
    voices: [
      kick("x...x...x...x..."),
      snare("....x.......x.x."),
      hat("..x...x...x...x."),
      sq({ oct: 2, dec: 0.16, gain: 0.42, send: 0.35, p: n("7 . 9 . 12 . . 9 16 . 14 . 12 . 9 . 7 . 9 . 12 . . 14 16 . 19 . 16 . . . 17 . 16 . 14 . . 12 14 . 12 . 9 . 7 . 5 . 7 . 9 . . 12 9 . . . . . . .") }),
      { wave: "triangle", oct: 0, cutoff: 3000, env: 1, dec: 0.14, gain: 1.6, p: n("0 . 12 . 0 . 12 . 5 . 17 . 5 . 17 . 7 . 19 . 7 . 19 . 0 . 12 . 7 . 4 .") },
      sq({ oct: 1, wave: "sawtooth", cutoff: 1800, att: 0.02, dec: 0.5, gain: 0.25, p: chords([[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], 8) }),
    ],
  },
  {
    title: "Ctrl+Z", bpm: 108, dur: 84, swing: 0.22,
    voices: [
      kick("x.....x...x....."),
      snare("....x.......x..."),
      hat("x.xxx.x.x.xxx.xo"),
      sq({ oct: 2, dec: 0.3, gain: 0.36, send: 0.5, p: n("16 . . 14 . . 12 . 11 . 12 . . . . . 16 . . 14 . . 12 . 19 . 16 . . . . . 9 . . 11 . . 12 . 14 . 12 . . . . . 11 . . 12 . . 14 . 7 . . . . . . .") }),
      { wave: "triangle", oct: 0, cutoff: 3000, env: 1, dec: 0.5, gain: 1.6, p: chords([0, 0, -3, -5], 16) },
    ],
  },
  {
    title: "99%", bpm: 164, dur: 74,
    voices: [
      kick("x...x...x...x...x...x...x.x.x.x."),
      snare("....x.......x.......x.......xxxx"),
      hat("xxxxxxxxxxxxxxxo"),
      sq({ oct: 1, wave: "sawtooth", cutoff: 2600, env: 2, q: 3, dec: 0.09, gain: 0.34, p: [...chords([[0, 4, 7, 11]], 2), ...chords([[0, 4, 7, 11]], 4), null, null, ...chords([[2, 5, 9, 12]], 2), ...chords([[2, 5, 9, 12]], 6)] }),
      sq({ oct: 3, dec: 0.05, gain: 0.25, send: 0.25, p: n("0 12 7 12 4 12 7 12 2 14 9 14 5 14 9 14") }),
      { wave: "square", oct: -1, cutoff: 700, env: 3, q: 4, dec: 0.12, gain: 0.9, p: n("0 . 0 0 . 0 . 0 2 . 2 2 . 2 . 14") },
    ],
  },
];

const HEART = [
  "................",
  "...kkk....kkk...",
  "..kooook.kllllk.",
  ".koowoookllllllk",
  ".kowwooolllllllk",
  ".koooooollllllk.",
  ".kooooolllllllk.",
  "..koooolllllk...",
  "...koooolllk....",
  "....kooollk.....",
  ".....koolk......",
  "......kkk.......",
  "................",
  ];

// ---- merch art: pixel drawings (placeholders, prompts in docs/LILIPIX_Asset_Map.md) ----
const ink = "#241A2E", peach = "#FFC6A5", orange = "#FF8A4C", lilac = "#C9B8FF", paper = "#FFF4EC";
// Each row of a pixel map: chars -> colors. "." = empty.
const px = (rows, pal, size = 10, ox = 0, oy = 0) => rows.flatMap((r, y) => [...r].map((c, x) => (pal[c] ? `<rect x="${ox + x * size}" y="${oy + y * size}" width="${size}" height="${size}" fill="${pal[c]}"/>` : ""))).join("");
// Nest a generated <svg> at an exact spot of the 200x200 card art.
const place = (svgStr, x, y, w, h, color) => svgStr.replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" ${color ? `color="${color}" ` : ""}`);
const svg = (body) => `<svg viewBox="0 0 200 200" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
const P = { k: ink, o: orange, p: peach, l: lilac, w: "#FFFFFF" };
const merch = [
  { id: "longsleeve", name: "Лонгслив «Загрузка 99%»", price: 3400, tag: "хит", desc: "Хлопок 100%, на груди полоса загрузки, на рукавах пиксельные сердца.",
    stock: { S: 5, M: 3, L: 0, XL: 4 },
    art: svg(px([
      "...kkkk..kkkk...",
      "..kppppkkppppk..",
      ".kppppppppppppk.",
      "kppppppppppppppk",
      "kppkppppppppkppk",
      "kppkkkkkkkkkkppk",
      "kppkkoooollkkppk",
      "kppkkkkkkkkkkppk",
      "kppkppppppppkppk",
      "kllkppppppppkllk",
      "kkkkppppppppkkkk",
      "...kppppppppk...",
      "...kkkkkkkkkk...",
    ], P, 11, 12, 28)) },
  { id: "stickers", name: "Набор наклеек, 12 шт.", price: 490, tag: "новинка", desc: "Виниловые, не боятся воды. Сердце, курсор, дискета, «99%» и ещё восемь.",
    stock: { one: 40 },
    art: svg(place(art([
      "kkkkkkkkkkkkkk", "kwwwwwwwwwwwwk", "kwwwkkwwkkwwwk", "kwwkllkkllkwwk", "kwkllllllllkwk", "kwkllllllllkwk",
      "kwwkllllllkwwk", "kwwwkllllkwwwk", "kwwwwkllkwwwwk", "kwwwwwkkwwwwwk", "kwwwwwwwwwwwwk", "kkkkkkkkkkkkkk",
    ], P), 16, 24, 112, 96) + place(disc(12, orange, ink, "art"), 92, 78, 104, 104) + place(pixelSvg("99%", "art"), 110, 116, 68, 28, ink)) },
  { id: "keychain", name: "Брелок «Пиксель-сердце»", price: 1200, desc: "Акрил 5 мм, переливается. Карабин в комплекте.",
    stock: { one: 2 },
    art: svg(place(art(["..kkk..", ".k...k.", "k.....k", "k.....k", "k.....k", ".k...k.", "..kkk..", "...k...", "...k..."], P), 86, 14, 28, 36) + px(HEART.slice(1, -1).map((r) => r.replace(/l/g, "o")), P, 11, 12, 52)) },
  { id: "panama", name: "Панама «Ctrl+Z»", price: 2300, desc: "Двусторонняя: персик и сирень. Вышивка «Ctrl+Z» на полях.",
    stock: { one: 9 },
    art: svg(px([
      "....kkkkkkkk....",
      "...kllllllllk...",
      "..kllllllllllk..",
      "..kllllllllllk..",
      "..kooooooooook..",
      "kkkkkkkkkkkkkkkk",
      "kppppppppppppppk",
      ".kkkkkkkkkkkkkk.",
    ], P, 11, 12, 56)) },
];

// ---- cover: pixel heart assembles, loading bar sticks at 99% -----------------
function cover(canvas, audio) {
  const ctx = canvas.getContext("2d");
  const cells = [];
  HEART.forEach((r, y) => [...r].forEach((c, x) => P[c] && cells.push({ x, y, c: P[c], d: Math.random() })));
  let W, H, t0 = performance.now();
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1), r = canvas.getBoundingClientRect(); W = canvas.width = Math.round(r.width * dpr); H = canvas.height = Math.round(r.height * dpr); };
  size(); addEventListener("resize", size);
  // Every coordinate is a whole device pixel, so the squares never get soft edges.
  function frame(now) {
    if (!reduced) requestAnimationFrame(frame);
    const t = reduced ? 99 : (now - t0) / 1000, lvl = audio.level;
    const g = Math.floor(Math.min(W, H) / 16), ox = Math.floor((W - g * 16) / 2), oy = Math.floor((H - g * 16) / 2);
    ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,198,165,.55)";
    for (let i = 1; i < 16; i++) { ctx.fillRect(ox + i * g, 0, 1, H); ctx.fillRect(0, oy + i * g, W, 1); }
    // Assemble: each pixel drops in at its own moment, then the heart bounces to the beat.
    const cycle = t % 14, build = Math.min(1, cycle / 2.2), bounce = Math.round(Math.sin(t * 3) * 0.06 * g + lvl * 0.4 * g);
    for (const p of cells) {
      const k = Math.max(0, Math.min(1, (build - p.d * 0.8) / 0.2));
      if (!k) continue;
      const lift = Math.round((1 - k) ** 2 * -H * 0.4);
      const jump = p.c === ink ? 0 : Math.round(Math.sin(t * 6 + p.x * 0.7) * lvl * 0.25 * g);
      ctx.fillStyle = lvl > 0.6 && p.c === orange ? lilac : lvl > 0.6 && p.c === lilac ? orange : p.c;
      ctx.fillRect(ox + p.x * g, oy + p.y * g + (g >> 1) + lift - bounce + jump, g, g);
    }
    // Loading bar: fills to 99% and stalls.
    const bx = ox + 2 * g, bw = 12 * g, bh = g, by = oy + 13 * g + (g >> 1), b = Math.max(2, Math.round(g / 10));
    const fill = Math.min(0.99, Math.max(0, (cycle - 2) / 3)), seg = Math.floor((bw - 2 * b) / 20);
    ctx.fillStyle = "#fff"; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = orange;
    for (let i = 0; i < Math.floor(fill * 20 + 0.0001); i++) ctx.fillRect(bx + b + i * seg + b, by + 2 * b, seg - b, bh - 4 * b);
    ctx.fillStyle = ink;
    ctx.fillRect(bx, by, bw, b); ctx.fillRect(bx, by + bh - b, bw, b); ctx.fillRect(bx, by, b, bh); ctx.fillRect(bx + bw - b, by, b, bh);
    const pct = Math.round(fill * 100), s = Math.max(2, Math.floor(bw / 84));
    drawPixelText(ctx, pct >= 99 ? `ЗАГРУЗКА 99%${".".repeat(1 + (Math.floor(t * 2) % 3))}` : `ЗАГРУЗКА ${pct}%`, bx, by - 9 * s, s);
  }
  requestAnimationFrame(frame);
}

// ---- visualizer: LED-style pixel columns ------------------------------------
function viz(c, { freq, w, h, t, mini }) {
  c.fillStyle = ink; c.fillRect(0, 0, w, h);
  const cols = mini ? 14 : 24, rows = mini ? 6 : 14;
  const cw = Math.floor(w / cols), ch = Math.floor(h / rows), gap = Math.max(2, Math.round(cw / 10));
  const ox = Math.floor((w - cw * cols) / 2), oy = h - ch * rows;
  for (let i = 0; i < cols; i++) {
    const v = freq ? freq[Math.floor(2 + (i / cols) ** 1.5 * 260)] / 255 : 0.12 + 0.1 * Math.sin(t * 2 + i * 0.6);
    const on = Math.round(v * rows);
    for (let j = 0; j < rows; j++) {
      const lit = j < on;
      c.fillStyle = lit ? (j > rows * 0.7 ? "#FFFFFF" : j > rows * 0.4 ? lilac : orange) : "rgba(255,198,165,.08)";
      c.fillRect(ox + i * cw + gap, oy + (rows - 1 - j) * ch + gap, cw - gap * 2, ch - gap * 2);
    }
  }
}

// ---- pixel bits in the markup: icons, pixel numbers, sticker backgrounds -------
for (const el of document.querySelectorAll("[data-icon]")) el.outerHTML = icon(el.dataset.icon, "pxi " + (el.dataset.cls ?? ""));
for (const el of document.querySelectorAll("[data-px]")) el.outerHTML = pixelSvg(el.dataset.px);
document.querySelector(".sticker--round")?.insertAdjacentHTML("afterbegin", disc(14, orange, ink));
document.querySelector(".sticker--star")?.insertAdjacentHTML("afterbegin", disc(12, peach, ink));

// ---- draggable stickers --------------------------------------------------------
for (const s of document.querySelectorAll("[data-sticker]")) {
  let dx = 0, dy = 0, sx, sy;
  s.addEventListener("pointerdown", (e) => { sx = e.clientX - dx; sy = e.clientY - dy; s.setPointerCapture(e.pointerId); s.classList.add("grab"); });
  s.addEventListener("pointermove", (e) => { if (!s.classList.contains("grab")) return; dx = e.clientX - sx; dy = e.clientY - sy; s.style.translate = `${dx}px ${dy}px`; });
  const up = () => s.classList.remove("grab");
  s.addEventListener("pointerup", up); s.addEventListener("pointercancel", up);
}

start({
  key: "lilipix",
  stops, tracks, merch, cover, viz,
  digits: (el, v) => (el.innerHTML = pixelSvg(v)),
  root: 48, // C3
  freeShipping: 5000,
  tiers: [
    { name: "Танцпол", note: "Входной билет, стоячие места", price: 2900 },
    { name: "Фан-зона «99%»", note: "У самой сцены, светящийся браслет", price: 4900 },
    { name: "Мит-энд-грит", note: "Фото с Лили после концерта и набор наклеек", price: 9900 },
  ],
  map: { dot: "square", step: 12, r: 4.4, city: 7, labels: { "Калининград": "b", "Санкт-Петербург": "r", "Москва": "l", "Ярославль": "r", "Воронеж": "l", "Сочи": "b", "Волгоград": "b", "Саратов": "t", "Уфа": "t", "Челябинск": "r", "Тюмень": "t", "Томск": "t", "Барнаул": "b", "Якутск": "t", "Хабаровск": "l" } },
});

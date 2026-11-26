// УЛЬТРАТОК, тур «Нет сигнала»: data + art. Fictional artist, venues and tracks.
import { start, reduced } from "./tour.js";

const n = (s) => s.trim().split(/\s+/).map((x) => (x === "." ? null : x.includes(",") ? x.split(",").map(Number) : +x));
const rest = (k) => Array(k).fill(null);
const chords = (list, len = 16) => list.flatMap((c) => [c, ...rest(len - 1)]);

// Tour: east to west, finale in Moscow (first date sold out, second added).
const stops = [
  { city: "Владивосток", venue: "Ангар 41", day: -15, tz: 10 },
  { city: "Иркутск", venue: "Подстанция", day: -12, tz: 8 },
  { city: "Красноярск", venue: "Котельная №3", day: -9, tz: 7 },
  { city: "Новосибирск", venue: "Депо-9", day: -6, tz: 7 },
  { city: "Омск", venue: "Реле", day: -3, tz: 6 },
  { city: "Екатеринбург", venue: "Трансформатор", day: 2, tz: 5, status: "few" },
  { city: "Пермь", venue: "Изолятор", day: 5, tz: 5 },
  { city: "Казань", venue: "Вольтаж", day: 8, tz: 3, status: "few" },
  { city: "Самара", venue: "Сектор Ноль", day: 11, tz: 4 },
  { city: "Нижний Новгород", venue: "Кабельный завод", day: 14, tz: 3 },
  { city: "Ростов-на-Дону", venue: "Бетон Холл", day: 18, tz: 3 },
  { city: "Краснодар", venue: "Генераторная", day: 20, tz: 3 },
  { city: "Санкт-Петербург", venue: "Лампа", day: 25, tz: 3, status: "few" },
  { city: "Москва", venue: "Резистор Арена", day: 29, tz: 3, status: "soldout" },
  { city: "Москва", venue: "Резистор Арена", day: 30, tz: 3, status: "new" },
];

const kick = (p, g = 1) => ({ type: "kick", p, gain: g });
const snare = (p) => ({ type: "noise", filter: "bandpass", freq: 1700, q: 0.9, dec: 0.17, gain: 1.1, p });
const hat = (p, g = 0.5) => ({ type: "noise", freq: 8000, dec: 0.035, open: 0.2, gain: g, p });

const tracks = [
  {
    title: "Нет сигнала", bpm: 118, dur: 92,
    voices: [
      kick("x...x...x...x...x...x...x...x.x."),
      snare("....x.......x.......x.......x..x"),
      hat("..x...x...x...o...x...x...x...o."),
      { wave: "sawtooth", oct: 1, cutoff: 380, q: 7, dec: 0.16, gain: 1.1, p: n("0 . 0 12 . 0 . 0 3 . 3 15 . 5 . 7 -4 . -4 8 . -4 . -4 -2 . -2 10 . 0 . 2") },
      { wave: "sawtooth", oct: 3, detune: 14, cutoff: 900, env: 1.3, att: 0.25, dec: 1.9, gain: 0.55, send: 0.45, p: chords([[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]) },
      { wave: "triangle", oct: 4, cutoff: 3000, dec: 0.25, gain: 0.5, send: 0.6, p: [...rest(64), ...n("12 . . 15 . . 19 . 17 . . 15 . . 12 . 10 . . 12 . . 15 . 14 . . 12 . . 10 . 7 . . 10 . . 12 . 15 . . 17 . . 19 . 22 . . 19 . . 17 . 15 . . 14 . . 12 .")] },
    ],
  },
  {
    title: "Помехи", bpm: 128, dur: 84,
    voices: [
      kick("x...x...x...x..."),
      { type: "noise", filter: "bandpass", freq: 1200, q: 2, dec: 0.12, gain: 0.9, p: "....x.......x..x" },
      hat("xxoxxxoxxxoxxxox", 0.35),
      { wave: "sawtooth", oct: 1, cutoff: 260, env: 9, q: 14, dec: 0.13, gain: 1, p: n(". . 0 . . 0 12 . . 0 . 0 . 3 . 0 . . 0 . . 0 12 . . 0 . 0 7 . 5 .") },
      { wave: "square", oct: 3, cutoff: 1400, dec: 0.08, gain: 0.35, send: 0.5, p: [...rest(32), ...n("0 . 12 . 0 . 15 . 0 . 12 . 19 . 17 . 0 . 12 . 0 . 15 . 22 . 19 . 17 . 15 .")] },
    ],
  },
  {
    title: "Сухой лёд", bpm: 90, dur: 96, swing: 0.18,
    voices: [
      kick("x.........x....." + "x.....x...x....."),
      snare("........x.......".repeat(2)),
      hat("x.x.x.x.x.x.x.xo", 0.3),
      { wave: "sawtooth", oct: 3, detune: 20, cutoff: 700, env: 1.2, att: 0.6, dec: 2.6, gain: 0.7, send: 0.5, p: chords([[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -3, 0, 5], [-2, 2, 5, 9]], 32) },
      { wave: "sine", oct: 1, cutoff: 600, dec: 0.9, att: 0.01, gain: 1.4, p: chords([0, -4, -7, -2], 32) },
    ],
  },
  {
    title: "Последний трамвай", bpm: 104, dur: 88,
    voices: [
      kick("x.....x...x....." ),
      snare("....x.......x..."),
      hat("..x...x...x...x.", 0.4),
      { wave: "sawtooth", oct: 3, cutoff: 1800, env: 2, q: 3, dec: 0.12, gain: 0.55, send: 0.55, p: n("0 7 12 7 3 7 12 15 -4 3 8 3 0 3 8 12 -2 5 10 5 2 5 10 14 3 7 10 7 3 7 10 15") },
      { wave: "triangle", oct: 1, cutoff: 500, dec: 0.4, gain: 1.3, p: n("0 . . . . . 0 . -4 . . . . . -4 . -2 . . . . . -2 . 3 . . . 3 . 5 .") },
    ],
  },
];

// ---- merch art (placeholders: flat drawings, swap for photos from docs/ULTRATOK_Asset_Map.md) ----
const ink = "#08060F", sur = "#1A1426", vio = "#7B2CFF", pink = "#FF3D9A", ice = "#B9F2FF";
const print = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-34" y="-14" width="68" height="28" fill="${ink}"/><text x="0" y="-1" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="${ice}">НЕТ</text><text x="0" y="9" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="${pink}">СИГНАЛА</text><rect x="-34" y="-14" width="68" height="3" fill="${vio}"/></g>`;
const svg = (body) => `<svg viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;
const merch = [
  { id: "hoodie", name: "Худи «Нет сигнала»", price: 6900, tag: "хит", desc: "Плотный футер 420 г, оверсайз. Принт светится в ультрафиолете на концерте.",
    stock: { S: 4, M: 2, L: 6, XL: 0 },
    art: svg(`<path d="M62 48l20-10h36l20 10 34 26-16 30-14-8v80H58V96l-14 8-16-30z" fill="${sur}" stroke="${vio}" stroke-width="2"/><path d="M76 50c0-30 48-30 48 0l-10 14H86z" fill="${ink}" stroke="${vio}" stroke-width="2"/><path d="M92 64v18M108 64v18" stroke="${ice}" stroke-width="1.5"/>${print(100, 106, 1.05)}<path d="M74 140h52v22H74z" fill="none" stroke="${vio}" stroke-width="2"/>`) },
  { id: "tee", name: "Футболка «Помехи»", price: 3200, desc: "Хлопок 100%, свободный крой. На спине список городов тура.",
    stock: { S: 3, M: 7, L: 5, XL: 2 },
    art: svg(`<path d="M66 40l20-6c4 8 24 8 28 0l20 6 32 24-14 24-18-10v90H66V78l-18 10-14-24z" fill="${ice}" stroke="${vio}" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${72 + (i % 2) * 6}" y="${86 + i * 9}" width="${52 - (i % 3) * 8}" height="4" fill="${i % 2 ? pink : vio}"/>`).join("")}`) },
  { id: "tape", name: "Кассета «Нет сигнала»", price: 1200, tag: "мало", desc: "Альбом целиком на кассете, тираж 500 штук. Цифровая копия по коду на вкладыше.",
    stock: { one: 3 },
    art: svg(`<rect x="28" y="56" width="144" height="92" rx="8" fill="${sur}" stroke="${vio}" stroke-width="2"/><rect x="42" y="68" width="116" height="40" fill="${vio}"/><text x="100" y="92" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" fill="#fff">НЕТ СИГНАЛА</text><circle cx="74" cy="126" r="10" fill="${ink}" stroke="${ice}" stroke-width="2"/><circle cx="126" cy="126" r="10" fill="${ink}" stroke="${ice}" stroke-width="2"/><path d="M84 126h32" stroke="${pink}" stroke-width="3"/>`) },
  { id: "beanie", name: "Шапка «Ультраток»", price: 2400, desc: "Мериносовая шерсть, двойная вязка, вышитый логотип.",
    stock: { one: 12 },
    art: svg(`<path d="M50 130c0-50 22-82 50-82s50 32 50 82z" fill="${vio}"/><rect x="44" y="124" width="112" height="30" rx="4" fill="${sur}" stroke="${vio}" stroke-width="2"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${56 + i * 11} 128v22" stroke="${ink}" stroke-width="3"/>`).join("")}<circle cx="100" cy="46" r="9" fill="${pink}"/><text x="100" y="104" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="900" font-size="11" fill="#fff">УЛЬТРАТОК</text>`) },
];

// ---- cover: night city, noise, scanlines, glitch -------------------------------
function cover(canvas, audio) {
  const ctx = canvas.getContext("2d");
  const city = document.createElement("canvas"), cx = city.getContext("2d");
  const grain = document.createElement("canvas"); grain.width = grain.height = 160;
  { const g = grain.getContext("2d"), im = g.createImageData(160, 160);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); }
  let W, H, wins = [], seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function build() {
    const dpr = Math.min(2, devicePixelRatio || 1), r = canvas.getBoundingClientRect();
    W = canvas.width = Math.round(r.width * dpr); H = canvas.height = Math.round(r.height * dpr);
    city.width = W; city.height = H; seed = 7; wins = [];
    const sky = cx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, ink); sky.addColorStop(0.55, "#120C22"); sky.addColorStop(0.82, "#2A1250"); sky.addColorStop(1, ink);
    cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
    // Haze over the horizon.
    const haze = cx.createRadialGradient(W * 0.62, H * 0.86, 0, W * 0.62, H * 0.86, W * 0.6);
    haze.addColorStop(0, "rgba(123,44,255,.45)"); haze.addColorStop(1, "rgba(123,44,255,0)");
    cx.fillStyle = haze; cx.fillRect(0, 0, W, H);
    const u = Math.max(W, 900) / 140; // window size
    for (const [layer, base, tone] of [[0, 0.5, "#0E0A1A"], [1, 0.62, "#0A0713"], [2, 0.74, "#06040B"]]) {
      let x = -u * 4;
      while (x < W) {
        const bw = u * (5 + Math.floor(rnd() * 9)) * (1 + layer * 0.3), bh = H * (0.12 + rnd() * (0.5 - layer * 0.1));
        const top = H * base + H * 0.3 - bh - layer * H * 0.02;
        cx.fillStyle = tone; cx.fillRect(x, top, bw, H - top);
        if (rnd() < 0.25) cx.fillRect(x + bw * 0.45, top - u * 3, u * 0.3, u * 3); // antenna
        for (let wy = top + u * 1.2; wy < H - u * 2; wy += u * 1.6)
          for (let wx = x + u * 0.8; wx < x + bw - u; wx += u * 1.4) {
            const p = rnd();
            if (p < 0.16 + layer * 0.08) wins.push({ x: wx, y: wy, w: u * 0.7, h: u * 0.9, c: p < 0.03 ? pink : p < 0.07 ? "#A880FF" : ice, a: 0.25 + rnd() * 0.5 - layer * 0.08, f: rnd() < 0.08 });
          }
        x += bw + u * (rnd() * 2);
      }
    }
    for (const w of wins) if (!w.f) { cx.globalAlpha = w.a; cx.fillStyle = w.c; cx.fillRect(w.x, w.y, w.w, w.h); }
    cx.globalAlpha = 1;
  }
  build();
  addEventListener("resize", () => { clearTimeout(build.t); build.t = setTimeout(build, 150); });

  let next = performance.now() + 1800, until = 0;
  const logo = document.querySelector("[data-glitch]");
  function frame(now) {
    if (!reduced) requestAnimationFrame(frame);
    ctx.drawImage(city, 0, 0);
    const t = now / 1000, lvl = audio.level;
    // Flickering windows.
    for (const w of wins) if (w.f) { ctx.globalAlpha = w.a * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + w.x))) * (Math.sin(t * 7 + w.y) > -0.8 ? 1 : 0); ctx.fillStyle = w.c; ctx.fillRect(w.x, w.y, w.w, w.h); }
    // Beat pulse on the haze.
    if (lvl > 0.02) { ctx.globalAlpha = lvl * 0.55; ctx.fillStyle = vio; ctx.globalCompositeOperation = "screen"; ctx.fillRect(0, H * 0.55, W, H * 0.45); ctx.globalCompositeOperation = "source-over"; }
    // Grain.
    ctx.globalAlpha = 0.07 + lvl * 0.08;
    ctx.fillStyle = ctx.createPattern(grain, "repeat");
    ctx.save(); ctx.translate(Math.random() * 160, Math.random() * 160); ctx.fillRect(-160, -160, W + 320, H + 320); ctx.restore();
    ctx.globalAlpha = 1;
    // Glitch: on a timer, more often on loud beats.
    if (!reduced && (now > next || (lvl > 0.75 && Math.random() < 0.05))) { until = now + 120 + Math.random() * 200; next = now + 2600 + Math.random() * 3200; logo?.classList.add("is-glitch"); }
    if (now < until) {
      for (let i = 0; i < 7; i++) {
        const y = Math.random() * H, h = H * (0.01 + Math.random() * 0.07), dx = (Math.random() - 0.5) * W * 0.12;
        ctx.drawImage(canvas, 0, y, W, h, dx, y, W, h);
      }
      // A strip of "no signal" bars.
      const by = H * (0.18 + Math.random() * 0.6), bh = H * 0.05, cols = [ice, "#A880FF", vio, pink, sur, ink, ice];
      cols.forEach((c, i) => { ctx.fillStyle = c; ctx.globalAlpha = 0.85; ctx.fillRect((W / cols.length) * i, by, W / cols.length + 1, bh); });
      ctx.globalAlpha = 1;
    } else logo?.classList.remove("is-glitch");
  }
  requestAnimationFrame(frame);
}

// ---- visualizer: oscilloscope over a spectrum ------------------------------------
function viz(c, { freq, wave, w, h, t, mini }) {
  c.clearRect(0, 0, w, h);
  const bars = mini ? 24 : 64, bw = w / bars;
  for (let i = 0; i < bars; i++) {
    const v = freq ? freq[Math.floor(2 + (i / bars) ** 1.6 * 300)] / 255 : 0.04 + 0.03 * Math.sin(t * 1.5 + i * 0.4);
    c.fillStyle = i % 9 === 4 ? pink : vio;
    c.globalAlpha = 0.35 + v * 0.5;
    const bh = v * h * 0.8;
    c.fillRect(i * bw + 1, h - bh, bw - 2, bh);
  }
  c.globalAlpha = 1;
  c.lineWidth = Math.max(1.5, h / 90);
  for (const [col, off] of [[pink, 2], [ice, 0]]) {
    c.strokeStyle = col; c.globalAlpha = col === pink ? 0.6 : 1;
    c.beginPath();
    const N = 256;
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * w;
      const v = wave ? (wave[i * 2] - 128) / 128 : Math.sin(i / 9 + t * 3) * 0.02 + (Math.random() - 0.5) * 0.015;
      const y = h / 2 + v * h * 0.42 + off;
      i ? c.lineTo(x + off, y) : c.moveTo(x + off, y);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}

start({
  key: "ultratok",
  stops, tracks, merch, cover, viz,
  root: 33, // A1
  freeShipping: 7000,
  tiers: [
    { name: "Танцпол", note: "Стоячие места у сцены", price: 3200 },
    { name: "Балкон", note: "Сидячие места, лучший звук", price: 4500 },
    { name: "Ультрафиолет", note: "Ранний вход, саундчек, постер с автографом", price: 8900 },
  ],
  map: { dot: "circle", step: 11, r: 3.1, city: 6, labels: { "Нижний Новгород": "t", "Казань": "t", "Самара": "b", "Москва": "l", "Санкт-Петербург": "l", "Ростов-на-Дону": "l", "Краснодар": "b", "Пермь": "r", "Екатеринбург": "r", "Омск": "l", "Новосибирск": "b", "Красноярск": "t", "Владивосток": "l" } },
});

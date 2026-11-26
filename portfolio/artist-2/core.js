// Pure logic shared by both tour sites (identical copy in artist-1 and artist-2). Tested by core.test.mjs.

// ---- schedule ------------------------------------------------------------
// Dates are relative to "today" so the demo always has past and upcoming shows.
// Each stop: { city, venue, day (offset from today), tz (UTC offset of the city), status? }
export const SHOW_HOUR = 20, SHOW_LENGTH_H = 3;

export function schedule(stops, now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  return stops.map((s, i) => {
    const start = new Date(Date.UTC(y, m, d + s.day, SHOW_HOUR - s.tz));
    const end = start.getTime() + SHOW_LENGTH_H * 3600e3;
    return { ...s, i, start, past: end < now.getTime(), live: start <= now && end >= now };
  });
}

// First show that hasn't ended yet (a running show counts).
export const nextShow = (shows) => shows.find((s) => !s.past) ?? null;

export function countdown(to, now = new Date()) {
  let t = Math.max(0, Math.floor((to - now) / 1000));
  const s = t % 60; t = (t - s) / 60;
  const m = t % 60; t = (t - m) / 60;
  const h = t % 24;
  return { d: (t - h) / 24, h, m, s };
}

// ---- nearest -------------------------------------------------------------
export function km(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Nearest upcoming show to a point. Sold-out shows still count: the list tells you it's gone.
export function nearest(shows, cities, at) {
  let best = null;
  for (const s of shows) {
    if (s.past) continue;
    const d = km(at, cities[s.city]);
    if (!best || d < best.km) best = { show: s, km: Math.round(d) };
  }
  return best;
}

// ---- map -----------------------------------------------------------------
// Lambert conformal conic tuned for Russia; returns [x, y] with y pointing down.
const RAD = Math.PI / 180, P1 = 52 * RAD, P2 = 66 * RAD, P0 = 60 * RAD, L0 = 100;
const N = Math.log(Math.cos(P1) / Math.cos(P2)) / Math.log(Math.tan(Math.PI / 4 + P2 / 2) / Math.tan(Math.PI / 4 + P1 / 2));
const F = (Math.cos(P1) * Math.tan(Math.PI / 4 + P1 / 2) ** N) / N;
const RHO0 = F / Math.tan(Math.PI / 4 + P0 / 2) ** N;
export function project([lon, lat]) {
  const rho = F / Math.tan(Math.PI / 4 + (lat * RAD) / 2) ** N, a = N * (lon - L0) * RAD;
  return [rho * Math.sin(a), -(RHO0 - rho * Math.cos(a))];
}

export function inside([x, y], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

// Projected outline fitted into a w-wide box; returns { polys, h, fit(lonlat) }.
export function fitMap(w) {
  const raw = RUSSIA.map((p) => p.map(project));
  const xs = raw.flat().map((p) => p[0]), ys = raw.flat().map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)], k = w / (Math.max(...xs) - x0);
  const fit = (ll) => { const [x, y] = project(ll); return [(x - x0) * k, (y - y0) * k]; };
  return { polys: raw.map((p) => p.map(([x, y]) => [(x - x0) * k, (y - y0) * k])), h: (Math.max(...ys) - y0) * k, fit };
}

// Grid of dots that fall on land.
export function dots(map, w, step) {
  const out = [];
  for (let y = step / 2; y < map.h; y += step)
    for (let x = step / 2; x < w; x += step) if (map.polys.some((p) => inside([x, y], p))) out.push([x, y]);
  return out;
}

// ponytail: hand-traced outline, accurate to ~1°, good enough under a dot grid; swap for Natural Earth if the map ever goes detailed.
// The line of the far east stops at 180° so the map doesn't wrap.
export const RUSSIA = [
  [[28.0,60.5],[29.8,61.3],[31.5,62.9],[30.0,63.9],[30.5,65.0],[29.2,66.8],[29.3,68.0],[28.5,69.0],[29.5,69.6],[31.5,69.8],[33.5,69.3],[36.5,69.0],[40.5,67.8],[41.2,66.6],[39.5,66.1],[36.0,66.5],[34.5,66.3],[34.8,64.8],[37.0,63.9],[40.0,64.6],[42.0,66.4],[44.0,66.0],[44.2,68.3],[46.0,68.0],[48.0,67.6],[53.0,68.6],[56.0,68.4],[59.0,68.9],[61.0,69.8],[64.5,69.3],[67.0,68.6],[68.5,69.6],[69.0,71.0],[70.0,73.0],[72.8,72.5],[75.0,72.3],[78.0,72.4],[80.0,73.6],[86.0,73.8],[87.0,75.0],[95.0,76.1],[100.0,76.8],[104.0,77.7],[107.0,77.0],[112.0,76.5],[113.5,75.6],[112.0,74.5],[113.5,73.5],[118.0,73.6],[124.0,73.7],[128.0,73.0],[129.0,71.7],[131.0,70.9],[135.0,71.6],[139.0,71.5],[140.0,72.5],[146.0,72.3],[150.0,71.5],[152.0,70.9],[157.0,71.0],[160.0,70.3],[163.0,69.7],[167.0,69.6],[170.0,70.1],[175.0,69.8],[180.0,68.9],[180.0,65.0],[178.5,64.5],[177.5,62.5],[173.5,61.7],[170.5,60.0],[166.0,60.3],[164.0,59.9],[163.0,59.0],[162.0,57.8],[163.2,56.2],[162.0,54.8],[160.0,53.2],[158.5,52.0],[156.7,51.0],[156.0,53.0],[155.6,55.5],[155.8,57.2],[157.0,58.2],[160.0,60.0],[159.0,61.5],[155.0,59.4],[152.0,59.1],[148.0,59.3],[143.0,59.3],[141.0,58.5],[138.5,56.5],[137.0,54.2],[139.5,54.0],[141.3,53.0],[140.5,51.0],[140.3,49.0],[138.5,47.0],[136.0,45.0],[133.5,42.9],[131.8,43.0],[130.7,42.3],[131.2,44.0],[131.0,45.0],[133.0,45.2],[134.7,48.3],[132.5,47.7],[130.8,48.0],[127.5,49.8],[125.5,52.9],[121.5,53.3],[119.5,52.6],[119.8,50.3],[117.0,49.6],[115.5,50.0],[111.5,49.4],[108.0,49.5],[105.8,50.3],[102.0,51.4],[98.5,52.0],[97.5,50.5],[95.0,50.0],[91.0,50.3],[89.5,49.6],[87.5,49.1],[85.5,49.6],[83.0,51.0],[80.0,50.8],[77.5,53.3],[76.0,54.2],[73.5,53.6],[71.0,55.0],[68.5,55.3],[65.5,54.6],[62.5,54.0],[61.0,53.5],[61.0,51.5],[59.5,50.6],[57.0,51.0],[55.5,50.6],[52.5,51.6],[50.5,51.6],[48.5,50.0],[47.0,49.2],[46.6,48.4],[47.3,47.6],[48.0,46.5],[47.6,45.6],[47.3,44.5],[47.5,43.0],[48.4,41.9],[47.0,41.3],[46.4,41.9],[45.2,42.5],[44.0,42.7],[42.5,43.2],[40.2,43.5],[39.0,44.3],[37.5,44.8],[36.7,45.2],[37.9,46.4],[38.6,46.7],[38.3,47.1],[39.7,47.8],[40.0,48.7],[39.7,49.6],[38.2,50.0],[36.0,50.4],[34.6,51.2],[34.0,52.0],[32.0,52.1],[32.6,53.0],[31.4,53.7],[31.0,54.6],[30.9,55.6],[28.2,56.2],[27.7,57.0],[27.4,57.6],[27.8,58.0],[27.5,58.9],[28.1,59.4]],
  [[52.5,71.4],[57.0,70.7],[55.5,72.6],[58.5,74.6],[66.0,76.2],[68.5,76.9],[60.0,76.7],[55.0,75.3],[52.5,72.8]],
  [[141.8,46.0],[143.4,46.6],[142.8,49.0],[144.3,49.0],[143.0,52.0],[143.2,54.2],[142.4,54.3],[142.2,51.0],[141.9,48.8]],
  [[19.7,54.4],[22.8,54.4],[22.6,55.2],[21.2,55.3],[19.9,54.9]],
];

// Cities for "nearest to you": every tour city plus big ones the tour skips.
export const CITIES = {
  "Москва": { lat: 55.75, lon: 37.62 }, "Санкт-Петербург": { lat: 59.94, lon: 30.31 }, "Калининград": { lat: 54.71, lon: 20.51 },
  "Нижний Новгород": { lat: 56.33, lon: 44.0 }, "Казань": { lat: 55.79, lon: 49.12 }, "Самара": { lat: 53.2, lon: 50.15 },
  "Ростов-на-Дону": { lat: 47.23, lon: 39.72 }, "Краснодар": { lat: 45.04, lon: 38.98 }, "Воронеж": { lat: 51.66, lon: 39.2 },
  "Пермь": { lat: 58.01, lon: 56.23 }, "Екатеринбург": { lat: 56.84, lon: 60.61 }, "Тюмень": { lat: 57.15, lon: 65.53 },
  "Новосибирск": { lat: 55.03, lon: 82.92 }, "Красноярск": { lat: 56.01, lon: 92.87 }, "Иркутск": { lat: 52.29, lon: 104.28 },
  "Владивосток": { lat: 43.12, lon: 131.89 }, "Хабаровск": { lat: 48.48, lon: 135.08 }, "Уфа": { lat: 54.74, lon: 55.97 },
  "Челябинск": { lat: 55.16, lon: 61.4 }, "Омск": { lat: 54.99, lon: 73.37 }, "Томск": { lat: 56.48, lon: 84.95 },
  "Волгоград": { lat: 48.71, lon: 44.51 }, "Саратов": { lat: 51.53, lon: 46.03 }, "Ярославль": { lat: 57.63, lon: 39.87 },
  "Сочи": { lat: 43.6, lon: 39.73 }, "Мурманск": { lat: 68.97, lon: 33.07 }, "Архангельск": { lat: 64.54, lon: 40.54 },
  "Якутск": { lat: 62.03, lon: 129.73 }, "Барнаул": { lat: 53.35, lon: 83.78 }, "Тула": { lat: 54.19, lon: 37.62 },
};

// ---- cart (VOID mechanics: item = product + size, qty clamped to stock) ----
export const stockOf = (catalog, id, size) => catalog.find((p) => p.id === id)?.stock[size ?? "one"] ?? 0;

export function addItem(items, catalog, id, size) {
  const max = stockOf(catalog, id, size), i = items.findIndex((x) => x.id === id && x.size === size);
  if (i < 0) return max ? [{ id, size, qty: 1 }, ...items] : items;
  return items.map((x, j) => (j === i ? { ...x, qty: Math.min(max, x.qty + 1) } : x));
}

export const setQty = (items, catalog, id, size, qty) =>
  items.map((x) => (x.id === id && x.size === size ? { ...x, qty: Math.max(0, Math.min(qty, stockOf(catalog, id, size))) } : x)).filter((x) => x.qty > 0);

export const totals = (items, catalog) => ({
  count: items.reduce((n, x) => n + x.qty, 0),
  sum: items.reduce((n, x) => n + (catalog.find((p) => p.id === x.id)?.price ?? 0) * x.qty, 0),
});

export const rub = (n) => n.toLocaleString("ru-RU") + " ₽";

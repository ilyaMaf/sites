// Drawings shared by the page and the placeholder generator: ingredient sprite + a rolled shawarma.
// Thick black outlines everywhere (the brand look). Detail is pre-baked as flat layered shapes, no filters
// and no ids inside SYMBOLS, so dozens of flying pieces stay cheap on phones and a symbol can be inlined
// anywhere. Only rolledSVG's static lavash layer uses an SVG filter (toast mottling + grain). Pure strings.
const K = "#111";
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647; // deterministic: same art every time
const f = (n) => +n.toFixed(1);
const ol = (w = 2.6) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round"`;
const gloss = (d, w = 1.8, o = 0.75) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
// n random dots inside a circle (crumbs, char flecks)
const dots = (seed, n, cx, cy, R, r0, r1, fill, op = 1) => {
  const r = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * R;
    s += `<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" r="${f(r0 + r() * (r1 - r0))}"/>`;
  }
  return `<g fill="${fill}" opacity="${op}">${s}</g>`;
};
// n copies of body (drawn at 20,20) around the centre at radius R, pointing outwards (seeds, locules)
const radial = (n, R, body, off = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${f((360 / n) * i + off)} 20 20) translate(0 ${-R})">${body}</g>`).join("");
const wavy = (n, R, amp) => { // crinkle-cut circle
  let d = "";
  for (let i = 0; i <= 84; i++) { const a = (i / 84) * 6.2832, r = R + amp * Math.cos(n * a); d += `${i ? "L" : "M"}${f(20 + Math.cos(a) * r)} ${f(20 + Math.sin(a) * r)}`; }
  return d + "Z";
};
const shred = (d, c) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.9" stroke-linecap="round"/>`;
const oring = (r) => `<circle cx="20" cy="20" r="${r}" fill="none" stroke="${K}" stroke-width="7.4"/><circle cx="20" cy="20" r="${r}" fill="none" stroke="#a03db8" stroke-width="4.6"/><circle cx="20" cy="20" r="${r - 1}" fill="none" stroke="#f7e8fa" stroke-width="2.4"/>`;
const bar = (x, y, w, rot) => `<g transform="rotate(${rot} ${x + w / 2} ${y + 3.5})"><rect x="${x}" y="${y}" width="${w}" height="7" rx="2.6" fill="#ffa400" ${ol(2.4)}/><rect x="${x + 2.5}" y="${y + 1.4}" width="${w - 5}" height="1.9" rx="1" fill="#ffd970"/><path d="M${x + 3} ${y + 5.4}h${w - 6}" stroke="#cf7400" stroke-width="1.1" stroke-linecap="round"/></g>`;

export const SYMBOLS = {
  chicken: `<path d="M6 18C7 9 16 5 25 7c7 2 10 8 9 14-1 8-9 13-17 12C10 32 5 26 6 18Z" fill="#c4782a" ${ol()}/>
    <path d="M9 17c1-6 8-9 15-8 6 1 8 6 7 10-2 5-8 6-14 6-6 0-9-3-8-8Z" fill="#ecb262"/>
    <path d="M9 26q8 6 20 1" fill="none" stroke="#8f4e14" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    <path d="M12 13l5 13M18 10l5 16M25 10l4 12" stroke="#4a1d05" stroke-width="2.8" stroke-linecap="round" opacity=".85"/>
    ${dots(3, 7, 20, 20, 11, 0.5, 1.1, "#3a1604", 0.75)}${gloss("M11 15q2-5 8-6")}`,
  beef: `<path d="M5 19C5 11 13 6 22 7c9 1 14 7 12 15-2 8-11 12-19 10C8 30 5 26 5 19Z" fill="#5a2612" ${ol()}/>
    <path d="M8 18c1-6 7-9 14-8 7 1 10 5 9 10-2 5-9 7-16 6-5-1-8-4-7-8Z" fill="#91462a"/>
    <path d="M10 22q5-3 9 0t10-1M13 15q4-2 7 0" fill="none" stroke="#eab9a0" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
    <path d="M12 11l4 14M18 9l5 17M25 10l4 13" stroke="#1e0b04" stroke-width="2.8" stroke-linecap="round" opacity=".85"/>
    ${dots(5, 6, 20, 20, 11, 0.5, 1, "#1a0802", 0.8)}${gloss("M10 15q3-5 9-5", 1.6, 0.5)}`,
  falafel: `<circle cx="20" cy="20" r="14.5" fill="#7a4414" ${ol()}/>
    <circle cx="18.5" cy="18.5" r="11.5" fill="#a8692a"/><circle cx="16" cy="15.5" r="6.5" fill="#cb9042"/>
    ${dots(7, 28, 20, 20, 12.5, 0.5, 1.3, "#4e2a0c", 0.9)}${dots(11, 20, 18, 18, 11, 0.4, 1, "#ecc27a", 0.9)}${dots(13, 5, 20, 22, 9, 0.5, 0.8, "#5e8f2c")}
    <g fill="#fff6dc" stroke="#7a5a2a" stroke-width=".4"><ellipse cx="14" cy="23" rx="1.5" ry=".8" transform="rotate(30 14 23)"/><ellipse cx="24" cy="13" rx="1.5" ry=".8" transform="rotate(-20 24 13)"/><ellipse cx="25" cy="25" rx="1.5" ry=".8" transform="rotate(70 25 25)"/></g>
    ${gloss("M10 15q3-6 9-6", 1.6, 0.6)}`,
  cucumber: `<circle cx="20" cy="20" r="14.5" fill="#24611d" ${ol()}/>
    <circle cx="20" cy="20" r="12.4" fill="#79bd4b"/><circle cx="20" cy="20" r="11.2" fill="#e6f7c6"/><circle cx="20" cy="20" r="6.9" fill="#c4e491"/>
    <g fill="#f8ffe9" stroke="#8fbd5c" stroke-width=".5">${radial(7, 4.3, `<ellipse cx="20" cy="20" rx="1" ry="1.9"/>`)}</g>
    <circle cx="20" cy="20" r="1.5" fill="#a9d06f"/>${gloss("M10.5 15a10 10 0 0 1 6-5.5", 1.6, 0.85)}`,
  tomato: `<circle cx="20" cy="20" r="14.5" fill="#c9220f" ${ol()}/><circle cx="20" cy="20" r="12.6" fill="#ff4a2b"/>
    ${radial(4, 6.3, `<ellipse cx="20" cy="20" rx="4.1" ry="3.4" fill="#ff9d7a"/><g fill="#ffe8a3" stroke="#d99b3c" stroke-width=".4"><ellipse cx="18.5" cy="19.4" rx=".75" ry="1.15"/><ellipse cx="21.5" cy="19.4" rx=".75" ry="1.15"/><ellipse cx="20" cy="21.4" rx=".75" ry="1.15"/></g>`, 45)}
    <circle cx="20" cy="20" r="2.6" fill="#ff7350"/>${gloss("M10 15a11 11 0 0 1 6-6", 1.6, 0.85)}`,
  cabbage: shred("M6 13q5-5 10 0t10 0t8-2", "#eef8d4") + shred("M13 7q4 6 7 12t8 13", "#b3d679") + shred("M5 21q6 4 11 0t10 0t9 1", "#cfe898") + shred("M8 29q5-5 10-1t10 0t8-2", "#e2f3bb")
    + `<path d="M8 12.6q4-3 7 0M8 21.4q4 2 6 0M11 28.6q3-3 6-1" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".85"/>`,
  onion: oring(13) + oring(6.6) + gloss("M9.5 14a12 12 0 0 1 5-5", 1.2, 0.8),
  pickle: `<path d="${wavy(14, 14, 1.1)}" fill="#52711a" ${ol(2.4)}/><path d="${wavy(14, 11.6, 0.9)}" fill="#a2b347"/>
    <circle cx="20" cy="20" r="6.5" fill="#bcc663"/>
    <g fill="#eef0b4" stroke="#7d8f2a" stroke-width=".4">${radial(6, 4.2, `<ellipse cx="20" cy="20" rx=".9" ry="1.7"/>`)}</g>
    ${dots(17, 6, 20, 20, 10, 0.6, 1.2, "#6f8a26", 0.6)}${gloss("M10 14.5a11 11 0 0 1 5-5", 1.4, 0.7)}`,
  jalapeno: `<path d="M20 6c6 0 13 4 14 11 1 8-5 16-13 17C12 35 6 29 6 21 6 12 13 6 20 6Z" fill="#1d7a31" ${ol()}/>
    <path d="M20 9c5 0 10 4 11 9 1 7-4 13-11 13-7 1-11-4-11-10 0-7 5-12 11-12Z" fill="#38aa4b"/>
    <path d="M20 12c4 0 8 3 8 7 0 5-4 9-8 9-5 0-8-3-8-8 0-5 4-8 8-8Z" fill="#d8efb2" stroke="#1d7a31" stroke-width="1"/>
    <path d="M17 18q3-3 6 0 1 4-3 5-4-1-3-5Z" fill="#fbfdf0"/>
    <g fill="#f6e9b8" stroke="#b9a35c" stroke-width=".45"><ellipse cx="17.5" cy="22" rx="1.4" ry="1"/><ellipse cx="22.5" cy="22.5" rx="1.4" ry="1"/><ellipse cx="20" cy="16.6" rx="1.3" ry=".9"/><ellipse cx="23.6" cy="18.6" rx="1.2" ry=".9"/></g>
    ${gloss("M10 15a12 12 0 0 1 5-5", 1.5, 0.7)}`,
  mozzarella: `<path d="M7 21c-1-8 6-13 13-12 8 0 14 5 13 12-1 7-8 11-15 10S8 27 7 21Z" fill="#fff8e4" ${ol()}/>
    <path d="M30 17c2 6-2 12-9 13-5 1-10-1-12-5 5 3 13 2 17-1 3-2 4-5 4-7Z" fill="#efdcab"/>
    <path d="M14 20q6 3 12-1" fill="none" stroke="#e3cb8f" stroke-width="1.3" stroke-linecap="round"/>
    ${gloss("M12 15q4-4 10-3", 2, 0.95)}<circle cx="27" cy="14" r="1" fill="#fff"/>`,
  cheddar: bar(5, 8, 26, -18) + bar(10, 16, 21, 4) + bar(8, 24, 25, 12),
  drop: `<path d="M20 5c8 11 12 17 12 22a12 12 0 0 1-24 0c0-5 4-11 12-22Z" fill="currentColor" ${ol(2.8)}/>
    <path d="M29 25c0 6-4 10-10 10 5-2 8-5 10-10Z" fill="#000" opacity=".18"/>
    <ellipse cx="15" cy="25" rx="2.3" ry="4" transform="rotate(20 15 25)" fill="#fff" opacity=".7"/>`,
  disc: `<ellipse cx="20" cy="20" rx="16" ry="13" fill="currentColor" ${ol(2.8)}/>
    <g fill="#a5622a" opacity=".5"><ellipse cx="13" cy="15" rx="3.4" ry="2.2"/><ellipse cx="25" cy="23" rx="3.8" ry="2.3"/><ellipse cx="24" cy="12.5" rx="2.2" ry="1.4"/><ellipse cx="12.5" cy="24.5" rx="2.4" ry="1.5"/></g>
    <g fill="#55280a" opacity=".65"><circle cx="13" cy="15" r="1.1"/><circle cx="25.5" cy="23" r="1.3"/><circle cx="19" cy="19" r=".7"/></g>`,
};
// Which sprite symbol draws an ingredient (sauces are drips, lavash is a disc).
export const symbolFor = (group, id) => (group === "sauce" ? "drop" : group === "lavash" ? "disc" : id);

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(SYMBOLS)
  .map(([id, body]) => `<symbol id="i-${id}" viewBox="0 0 40 40">${body}</symbol>`).join("")}</svg>`;

// An ingredient drawn in place: centre x,y, scale s, squash sy (for pieces lying in the cut plane).
export const piece = (id, x, y, s, rot = 0, sy = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s} ${f(s * sy)}) rotate(${f(rot)}) translate(-20 -20)">${SYMBOLS[id]}</g>`;

// Rolled shawarma, 400x400: toasted lavash with a spiral seam, open cut showing the filling, striped paper.
// meat / veg / cheese: ingredient ids; sauces: drizzle colours.
export function rolledSVG({ lavash = "#f3d9a4", meat = "chicken", veg = ["cucumber", "tomato", "cabbage"], cheese = [], sauces = ["#fffaf0"], uid = "r", label = "ЗАВЕРНИ" } = {}) {
  const CX = 200, CY = 104, RX = 72, RY = 34, r = rng(11);
  const others = [...veg, ...cheese];
  const pick = (i) => (i % 2 === 0 || !others.length ? meat : others[(i >> 1) % others.length]);
  const sorted = (list) => list.sort((a, b) => a[1] - b[1]).map((a) => piece(...a)).join("");
  // filling in the cut plane: squashed pieces packed inside the cavity, back to front
  const cut = [];
  for (let i = 0; i < 18; i++) { const a = r() * 6.283, d = Math.sqrt(r()); cut.push([pick(i + 1), CX + Math.cos(a) * d * 54, CY + Math.sin(a) * d * 22, 0.6, r() * 360, 0.62]); }
  // heap sticking out over the back rim
  const heap = [];
  for (let i = 0; i < 13; i++) { // back row higher, front row lower
    const back = i < 6, t = back ? 3.5 + (i / 5) * 2.4 : 3.3 + ((i - 6) / 6) * 2.8, k = back ? 0.68 : 0.5;
    heap.push([pick(i), CX + Math.cos(t) * RX * (back ? 0.8 : 0.82) + (r() - 0.5) * 6, CY + Math.sin(t) * RY * k - (back ? 12 : 3) + r() * 4, (back ? 0.94 : 0.84) + r() * 0.16, r() * 140 - 70]);
  }
  const wave = (y, a) => { let d = `M140 ${y}`; for (let x = 140; x < 260; x += 15) d += `q3.75 ${x % 30 ? a : -a} 7.5 0t7.5 0`; return d; };
  const drizzle = sauces.slice(0, 3).map((c, i) => { const d = wave(CY - 4 + i * 8, 7 - i); return `<path d="${d}" fill="none" stroke="${K}" stroke-width="6.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".55" transform="translate(-.6 -.9)"/>`; }).join("");
  const lipY = (x) => CY + RY * Math.sqrt(Math.max(0, 1 - ((x - CX) / RX) ** 2));
  const drips = sauces.slice(0, 3).map((c, i) => {
    const x = 172 + i * 30, y = lipY(x) - 4, len = 26 + ((i * 17) % 22);
    return `<path d="M${x - 11} ${f(y)}C${x - 5} ${f(y + 5)} ${x - 4} ${f(y + len * 0.55)} ${x - 6.5} ${f(y + len)}a7 7 0 0 0 14 0C${x + 5} ${f(y + len * 0.55)} ${x + 6} ${f(y + 5)} ${x + 12} ${f(y)}Z" fill="${c}" stroke="${K}" stroke-width="3.6"/><path d="M${x - 2.5} ${f(y + len * 0.6)}v${f(len * 0.45)}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`;
  }).join("");
  // toasted blisters on the visible lavash, foreshortened towards the sides of the roll
  let blisters = "";
  for (let i = 0; i < 26; i++) {
    const x = 138 + r() * 124, y = 136 + r() * 98, k = Math.sqrt(Math.max(0.15, 1 - ((x - CX) / RX) ** 2)), w = 3 + r() * 7, h = 2 + r() * 3.5;
    blisters += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * k)}" ry="${f(h)}" fill="#8a4612" opacity="${f(0.28 + r() * 0.3)}"/>`;
    if (r() < 0.45) blisters += `<ellipse cx="${f(x + 0.6)}" cy="${f(y + 0.4)}" rx="${f(w * k * 0.4)}" ry="${f(h * 0.45)}" fill="#3a1904" opacity=".6"/>`;
  }
  // inner lavash layer: a spiral just inside the rim, mostly visible at the front
  let spiral = "";
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = -0.25 + t * 4.6, k = 0.97 - t * 0.2; spiral += `${i ? "L" : "M"}${f(CX + Math.cos(a) * 64 * k)} ${f(CY + Math.sin(a) * 26 * k)}`; }
  const paperY = (x) => 238 + 16 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 78) ** 2));
  let zig = `M122 ${f(paperY(122))}`;
  for (let x = 122; x < 278; x += 13) zig += `L${x + 6.5} ${f(paperY(x + 6.5) - 10)}L${x + 13} ${f(paperY(x + 13))}`;
  const body = `M${CX - RX} ${CY}A${RX} ${RY} 0 0 0 ${CX + RX} ${CY}V330q0 32-32 32h-80q-32 0-32-32Z`;
  const paper = `${zig}V340q0 32-32 32H154q-32 0-32-32Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" class="rolled">
  <defs>
    <pattern id="st-${uid}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="22" height="22" fill="#fff"/><rect width="9" height="22" fill="#ff8ad8"/></pattern>
    <linearGradient id="cy-${uid}"><stop offset="0" stop-color="#4a1d00" stop-opacity=".5"/><stop offset=".2" stop-color="#4a1d00" stop-opacity="0"/><stop offset=".36" stop-color="#fffbea" stop-opacity=".45"/><stop offset=".52" stop-color="#fffbea" stop-opacity="0"/><stop offset=".82" stop-color="#4a1d00" stop-opacity=".16"/><stop offset="1" stop-color="#4a1d00" stop-opacity=".55"/></linearGradient>
    <clipPath id="cut-${uid}"><ellipse cx="${CX}" cy="${CY}" rx="63" ry="25"/></clipPath>
    <filter id="tx-${uid}" x="0" y="0" width="1" height="1">
      <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="4"/>
      <feColorMatrix values="0 0 0 0 .66  0 0 0 0 .32  0 0 0 0 .06  4.2 0 0 0 -2.05" result="m"/>
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9"/>
      <feColorMatrix values="0 0 0 0 .6  0 0 0 0 .3  0 0 0 0 .05  1 0 0 0 -.46" result="g"/>
      <feMerge><feMergeNode in="m"/><feMergeNode in="g"/></feMerge>
      <feComposite in2="SourceAlpha" operator="in"/>
    </filter>
  </defs>
  <g transform="translate(34 8) rotate(-24 200 210)" stroke-linejoin="round">
    <path d="${body}" fill="${lavash}" stroke="${K}" stroke-width="6"/>
    <path d="${body}" fill="#f2a53a" opacity=".2"/>
    <path d="${body}" filter="url(#tx-${uid})"/>
    ${blisters}
    <path d="M128 222C170 212 228 170 272 138" fill="none" stroke="#5a2a06" stroke-width="7" opacity=".28" transform="translate(0 4)"/>
    <path d="M128 222C170 212 228 170 272 138" fill="none" stroke="#fff8e0" stroke-width="2.4" opacity=".55" transform="translate(0 -2.5)"/>
    <path d="M128 222C170 212 228 170 272 138" fill="none" stroke="${K}" stroke-width="2.8"/>
    <path d="${body}" fill="url(#cy-${uid})"/>
    ${drips}
    <path d="${paper}" fill="url(#st-${uid})" stroke="${K}" stroke-width="6"/>
    <path d="${paper}" fill="url(#cy-${uid})"/>
    <ellipse cx="236" cy="336" rx="17" ry="10" transform="rotate(-20 236 336)" fill="#c9893a" opacity=".22"/>
    <path d="M138 296l13 24M262 268l-9 34M172 352q12-9 26-6M232 250l-6 14" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" opacity=".13"/>
    <path d="M141 294l13 24M265 268l-9 34" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    <g transform="rotate(-6 200 296)"><rect x="140" y="275" width="120" height="42" rx="8" fill="#ffd23f" stroke="${K}" stroke-width="5"/>
    <path d="M146 281h108" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>
    <text x="200" y="304" text-anchor="middle" textLength="102" lengthAdjust="spacingAndGlyphs" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="21" fill="${K}">${label}</text></g>
    <ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="${lavash}" stroke="${K}" stroke-width="5"/>
    <ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="#7a3c08" opacity=".22"/>
    <ellipse cx="${CX}" cy="${CY}" rx="64" ry="26" fill="#4a230b" stroke="${K}" stroke-width="2.5"/>
    <g clip-path="url(#cut-${uid})">${sorted(cut)}</g>
    <path d="${spiral}" fill="none" stroke="${K}" stroke-width="7"/><path d="${spiral}" fill="none" stroke="${lavash}" stroke-width="3.8"/>
    ${sorted(heap)}
    ${drizzle}
    <path d="M${CX - RX} ${CY}A${RX} ${RY} 0 0 0 ${CX + RX} ${CY}H${CX + 64}A64 26 0 0 1 ${CX - 64} ${CY}Z" fill="${lavash}" stroke="${K}" stroke-width="4"/>
    <path d="M${CX - 64} ${CY}A64 26 0 0 0 ${CX + 64} ${CY}" fill="none" stroke="#8a4612" stroke-width="2" opacity=".4" transform="translate(0 2)"/>
  </g>
</svg>`;
}

// Drawings shared by the page and the placeholder generator: ingredient sprite + a rolled shawarma.
// Thick black outlines everywhere (the brand look). Pure strings, no DOM.
const K = "#111";
const blob = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>${extra}`;
const strip = (d, c) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>`;
const ring = (r, c) => `<circle cx="20" cy="20" r="${r}" fill="none" stroke="${K}" stroke-width="8"/><circle cx="20" cy="20" r="${r}" fill="none" stroke="${c}" stroke-width="3.5"/>`;

export const SYMBOLS = {
  chicken: blob("M8 15C10 6 26 4 32 11c5 7 1 19-10 21C12 34 5 25 8 15Z", "#d99a4e", `<path d="M14 13l13 9M12 20l10 8" stroke="#94591f" stroke-width="2.5" stroke-linecap="round"/>`),
  beef: blob("M6 18c0-8 9-12 17-11 9 1 13 8 11 15-2 8-11 12-19 10C9 30 6 25 6 18Z", "#8a4a2b", `<path d="M12 15l14 6M11 22l12 5" stroke="#5a2a14" stroke-width="2.5" stroke-linecap="round"/>`),
  falafel: `<circle cx="20" cy="20" r="13" fill="#b07a34" stroke="${K}" stroke-width="3"/><circle cx="15" cy="16" r="1.8" fill="#6b4a1e"/><circle cx="24" cy="14" r="1.6" fill="#6b4a1e"/><circle cx="22" cy="24" r="1.8" fill="#6b4a1e"/><circle cx="14" cy="24" r="1.4" fill="#6b4a1e"/>`,
  cucumber: `<circle cx="20" cy="20" r="14" fill="#5aa83a" stroke="${K}" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="#cfeeb0"/><g fill="#8fc46a"><ellipse cx="20" cy="15" rx="1.4" ry="2.4"/><ellipse cx="24.5" cy="21.5" rx="1.4" ry="2.4" transform="rotate(120 24.5 21.5)"/><ellipse cx="15.5" cy="21.5" rx="1.4" ry="2.4" transform="rotate(-120 15.5 21.5)"/></g>`,
  tomato: `<circle cx="20" cy="20" r="14" fill="#ff4d2e" stroke="${K}" stroke-width="3"/><path d="M20 9v22M10 20h20" stroke="#ff8a70" stroke-width="3"/><g fill="#ffd9a8"><circle cx="15" cy="15" r="2"/><circle cx="25" cy="15" r="2"/><circle cx="15" cy="25" r="2"/><circle cx="25" cy="25" r="2"/></g>`,
  cabbage: strip("M6 14q5-6 10 0t10 0t9 0", "#dff1b5") + strip("M6 26q5-6 10 0t10 0t9 0", "#c5e48a"),
  onion: ring(13, "#c77dd6") + ring(6.5, "#e3b3ec"),
  pickle: `<ellipse cx="20" cy="20" rx="16" ry="8.5" transform="rotate(-25 20 20)" fill="#4f8a2e" stroke="${K}" stroke-width="3"/><g fill="#86b85a"><circle cx="13" cy="22" r="1.6"/><circle cx="19" cy="19" r="1.6"/><circle cx="25" cy="16" r="1.6"/></g>`,
  jalapeno: `<circle cx="20" cy="20" r="13" fill="#2f9e44" stroke="${K}" stroke-width="3"/><circle cx="20" cy="20" r="7" fill="#c9e8a0"/><g fill="#f5f0d0"><circle cx="18" cy="18" r="1.6"/><circle cx="22.5" cy="20" r="1.6"/><circle cx="19" cy="23" r="1.6"/></g>`,
  mozzarella: blob("M8 20c-1-7 6-12 12-11 8 0 13 5 12 11-1 7-8 11-14 10S9 26 8 20Z", "#fff6dc"),
  cheddar: `<rect x="6" y="9" width="26" height="8" rx="3" transform="rotate(-18 19 13)" fill="#ffb000" stroke="${K}" stroke-width="3"/><rect x="9" y="22" width="24" height="8" rx="3" transform="rotate(12 21 26)" fill="#ffc94a" stroke="${K}" stroke-width="3"/>`,
  drop: `<path d="M20 5c8 11 12 17 12 22a12 12 0 0 1-24 0c0-5 4-11 12-22Z" fill="currentColor" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`,
  disc: `<ellipse cx="20" cy="20" rx="16" ry="13" fill="currentColor" stroke="${K}" stroke-width="3"/><g fill="#b9763b" opacity=".45"><ellipse cx="14" cy="16" rx="3" ry="2"/><ellipse cx="25" cy="23" rx="3.5" ry="2"/></g>`,
};
// Which sprite symbol draws an ingredient (sauces are drips, lavash is a disc).
export const symbolFor = (group, id) => (group === "sauce" ? "drop" : group === "lavash" ? "disc" : id);

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(SYMBOLS)
  .map(([id, body]) => `<symbol id="i-${id}" viewBox="0 0 40 40">${body}</symbol>`).join("")}</svg>`;

// Rolled shawarma, 400x400. lavash: colour; fills: filling colours peeking out; sauces: drip colours.
export function rolledSVG({ lavash = "#f3d9a4", fills = ["#d99a4e", "#6dbb4a", "#ff4d2e", "#dff1b5"], sauces = ["#fffaf0"], uid = "r", label = "ЗАВЕРНИ" } = {}) {
  const spots = [[60, 98], [92, 86], [124, 80], [156, 86], [188, 98], [76, 72], [140, 66], [108, 62], [172, 74]];
  const blobs = spots.map(([x, y], i) => {
    const c = fills[i % fills.length], r = 12 + ((i * 7) % 5);
    return `<circle cx="${x + 70}" cy="${y}" r="${r}" fill="${c}" stroke="${K}" stroke-width="4"/>`;
  }).join("");
  const drips = sauces.slice(0, 3).map((c, i) => {
    const x = 160 + i * 34, len = 30 + ((i * 13) % 22);
    return `<path d="M${x} 100q5 ${len * 0.6} 0 ${len}a7 7 0 0 0 14 0q-5-${len * 0.4} 0-${len}" fill="${c}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
  }).join("");
  let zig = "M126 214";
  for (let x = 126; x < 274; x += 14.8) zig += `l7.4-11l7.4 11`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" class="rolled">
  <defs>
    <pattern id="st-${uid}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="22" height="22" fill="#fff"/><rect width="9" height="22" fill="#ff8ad8"/></pattern>
  </defs>
  <g transform="translate(34 8) rotate(-24 200 210)">
    <ellipse cx="200" cy="96" rx="66" ry="24" fill="#5b3a1a" stroke="${K}" stroke-width="6"/>
    ${blobs}
    <path d="M134 96a66 24 0 0 0 132 0v234q0 30-30 30h-72q-30 0-30-30Z" fill="${lavash}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <g fill="#9b5f2a" opacity=".32"><ellipse cx="164" cy="150" rx="11" ry="6"/><ellipse cx="232" cy="176" rx="9" ry="5"/><ellipse cx="190" cy="196" rx="7" ry="4"/></g>
    ${drips}
    <path d="${zig}V336q0 32-32 32h-84q-32 0-32-32Z" fill="url(#st-${uid})" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <g transform="rotate(-6 200 290)"><rect x="140" y="268" width="120" height="42" rx="8" fill="#ffd23f" stroke="${K}" stroke-width="5"/>
    <text x="200" y="297" text-anchor="middle" font-family="'Dela Gothic One', 'Arial Black', sans-serif" font-size="21" fill="${K}">${label}</text></g>
  </g>
</svg>`;
}

// Configurator data and price rules for the ring (pure module: page, 3D stage and tests).
export const METALS = {
  yellow: { name: "Жёлтое золото 585", short: "Жёлтое", base: 38000, color: "#f0c46e" },
  white: { name: "Белое золото 585", short: "Белое", base: 41000, color: "#e9e7e2" },
  rose: { name: "Розовое золото 585", short: "Розовое", base: 38000, color: "#eaa487" },
  silver: { name: "Серебро 925", short: "Серебро", base: 9800, color: "#d6d7da" },
};
export const STONES = {
  none: { name: "Без камня", price: 0 },
  cz: { name: "Фианит, имитация бриллианта", short: "Фианит", price: 2500, color: "#ffffff" },
  sapphire: { name: "Сапфир", short: "Сапфир", price: 24000, color: "#1d43b8" },
  emerald: { name: "Изумруд", short: "Изумруд", price: 29000, color: "#11845a" },
};
export const SHAPES = {
  round: { name: "Круг", price: 0 },
  oval: { name: "Овал", price: 1500 },
  princess: { name: "Квадрат", price: 2000 },
  pear: { name: "Капля", price: 2500 },
};
export const ENGRAVING_PRICE = 1200;
export const ENGRAVING_MAX = 20;

export function price({ metal, stone, shape, engraving = "" }) {
  let p = METALS[metal].base + STONES[stone].price;
  if (stone !== "none") p += SHAPES[shape].price;
  if (engraving.trim()) p += ENGRAVING_PRICE;
  return p;
}

// Ring sizes (RU): size = inner diameter in mm. Circumference = π·d.
export const SIZES = [15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20, 20.5, 21];
export const sizeFromDiameter = (mm) => Math.min(21, Math.max(15, Math.round(mm * 2) / 2));
export const sizeFromCircumference = (mm) => sizeFromDiameter(mm / Math.PI);

export const fmt = (n) => new Intl.NumberFormat("ru-RU").format(n).replace(/\s/g, " ") + " ₽";

// Configurator data and price rules. Pure module, shared by app.js and the 3D stage.
export const MODELS = {
  armchair: { name: "Кресло", short: "Кресло", size: "86 × 86 см", base: 38900, days: "18–25" },
  sofa2: { name: "Двухместный диван", short: "Двухместный", size: "162 × 92 см", base: 64900, days: "21–30" },
  sofa3: { name: "Трёхместный диван", short: "Трёхместный", size: "216 × 92 см", base: 82900, days: "21–30" },
};
export const FABRICS = {
  velour: { name: "Велюр", k: 1.12 },
  rogozhka: { name: "Рогожка", k: 1 },
  eco: { name: "Экокожа", k: 1.18 },
};
export const COLORS = {
  sand: { name: "Песок", hex: "#c9b08d" },
  graphite: { name: "Графит", hex: "#4a4a4e" },
  olive: { name: "Олива", hex: "#6c7150" },
  terracotta: { name: "Терракота", hex: "#9c5539" },
  fog: { name: "Туман", hex: "#8c99a3" },
  milk: { name: "Молоко", hex: "#e4dccf" },
};
export const LEGS = {
  wood: { name: "Дуб", add: 0 },
  metal: { name: "Чёрный металл", add: 2400 },
  brass: { name: "Латунь", add: 4800 },
};
// Legs are priced per set of four; the three-seat sofa stands on six.
const legSets = (model) => (model === "sofa3" ? 1.5 : 1);

export function price({ model, fabric, legs }) {
  const body = Math.round((MODELS[model].base * FABRICS[fabric].k) / 100) * 100;
  return body + LEGS[legs].add * legSets(model);
}

export const fmt = (n) => new Intl.NumberFormat("ru-RU").format(n).replace(/\s/g, " ") + " ₽";

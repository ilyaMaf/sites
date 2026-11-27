// Constructor data, prices, delivery and pickup slots. Pure module (browser + node tests).
export const BASE = 159; // classic lavash + work
export const SAUCE_LIMIT = 3;
export const FREE_DELIVERY_FROM = 990;
export const DELIVERY_FEE = 149;

// type: one = radio, many = checkboxes. color is used for chips, drizzles and the rolled-up filling.
export const GROUPS = [
  { id: "lavash", title: "Лаваш", type: "one", items: [
    { id: "classic", name: "Классический", price: 0, color: "#f3d9a4" },
    { id: "cheesy", name: "Сырный", price: 40, color: "#f7c65f" },
    { id: "rye", name: "Ржаной", price: 20, color: "#c99a68" },
  ] },
  { id: "meat", title: "Мясо", type: "one", items: [
    { id: "chicken", name: "Курица", price: 80, color: "#d99a4e" },
    { id: "beef", name: "Говядина", price: 130, color: "#8a4a2b" },
    { id: "falafel", name: "Фалафель", price: 60, color: "#b07a34" },
  ] },
  { id: "veg", title: "Овощи", type: "many", items: [
    { id: "cucumber", name: "Огурец", price: 15, color: "#6dbb4a" },
    { id: "tomato", name: "Помидор", price: 15, color: "#ff4d2e" },
    { id: "cabbage", name: "Капуста", price: 15, color: "#dff1b5" },
    { id: "onion", name: "Красный лук", price: 15, color: "#c77dd6" },
    { id: "pickle", name: "Маринованный огурчик", price: 20, color: "#4f8a2e" },
    { id: "jalapeno", name: "Халапеньо", price: 25, color: "#2f9e44" },
  ] },
  { id: "sauce", title: "Соусы", type: "many", hint: "первый бесплатно, до трёх", items: [
    { id: "garlic", name: "Чесночный", price: 20, color: "#fffaf0" },
    { id: "spicy", name: "Острый", price: 20, color: "#e63b2e" },
    { id: "cheese-sauce", name: "Сырный", price: 20, color: "#ffd23f" },
    { id: "bbq", name: "Барбекю", price: 20, color: "#7a3b1e" },
    { id: "sweet", name: "Кисло-сладкий", price: 20, color: "#ff8a3d" },
  ] },
  { id: "cheese", title: "Сыр", type: "many", items: [
    { id: "mozzarella", name: "Моцарелла", price: 50, color: "#fff6dc" },
    { id: "cheddar", name: "Чеддер", price: 45, color: "#ffb000" },
  ] },
];
export const item = (group, id) => GROUPS.find((g) => g.id === group).items.find((i) => i.id === id);

export const defaultBuild = () => ({ lavash: "classic", meat: "chicken", veg: [], sauce: [], cheese: [] });

export function buildPrice(b) {
  let p = BASE + item("lavash", b.lavash).price + item("meat", b.meat).price;
  for (const g of ["veg", "cheese"]) for (const id of b[g]) p += item(g, id).price;
  p += Math.max(0, b.sauce.length - 1) * 20; // first sauce is free
  return p;
}

// A meme name from what's inside; first matching rule wins.
export function buildName(b) {
  if (b.cheese.length === 2 || (b.lavash === "cheesy" && b.cheese.length)) return "Сырный краш";
  if (b.veg.includes("jalapeno") && b.sauce.includes("spicy")) return "Острый вайб";
  if (b.sauce.length === SAUCE_LIMIT) return "Соусный рейд";
  if (b.meat === "falafel") return "Фалафель-флекс";
  if (b.veg.length >= 5) return "Огородный сетап";
  if (b.meat === "beef") return "Говяжий мейн";
  return "Своя классика";
}
export function buildDesc(b) {
  const names = (g, ids) => ids.map((id) => item(g, id).name.toLowerCase());
  return [item("lavash", b.lavash).name + " лаваш", item("meat", b.meat).name.toLowerCase(),
    ...names("veg", b.veg), ...names("cheese", b.cheese), ...names("sauce", b.sauce).map((s) => s + " соус")].join(", ");
}

export const deliveryFee = (subtotal, mode) => (mode === "delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0);

// Kitchen works 10:00–02:00. Slots every 15 min, earliest = now + lead (25 min delivery, 15 pickup), last 01:45.
export function slots(now, mode) {
  const lead = mode === "delivery" ? 25 : 15;
  let t = now.getHours() * 60 + now.getMinutes();
  if (t < 120) t += 1440; // after midnight still belongs to yesterday's shift
  let start = t < 600 ? 600 + 30 : Math.ceil((t + lead) / 15) * 15;
  let tomorrow = false;
  if (start > 1545) { start = 630; tomorrow = true; }
  const out = [];
  for (let m = start; m <= 1545; m += 15) {
    const hh = String(Math.floor(m / 60) % 24).padStart(2, "0"), mm = String(m % 60).padStart(2, "0");
    out.push((tomorrow ? "завтра " : "") + `${hh}:${mm}`);
  }
  return out;
}

export const rub = (n) => new Intl.NumberFormat("ru-RU").format(n).replace(/\s/g, " ") + " ₽";

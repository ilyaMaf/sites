// Masters, works, prices and free dates. Pure module (page + node test).
export const MASTERS = {
  varya: { name: "Варя «Ёж»", short: "Варя", gen: "Вари", dat: "Варе", style: "графика", init: "ВЁ", color: "#c6ff3d", free: [2, 5, 9], about: "Жирный контур, блэкворк, кинжалы, змеи и всё, что выглядит дерзко даже через 20 лет." },
  tim: { name: "Тим Кравец", short: "Тим", gen: "Тима", dat: "Тиму", style: "реализм", init: "ТК", color: "#ff4fd8", free: [3, 4, 11], about: "Ч/б реализм: глаза, животные, портреты по фото. Любит большие форматы и длинные сеансы." },
  liza: { name: "Лиза Шмель", short: "Лиза", gen: "Лизы", dat: "Лизе", style: "лайнворк", init: "ЛШ", color: "#3df2ff", free: [1, 6, 8], about: "Тонкие линии, ботаника, созвездия, минимализм. Лучший выбор для первой тату." },
};
export const WORKS = [
  { id: "dagger", master: "varya", title: "Кинжал и змея", place: "предплечье", size: "14 см", ago: "2 д" },
  { id: "moon", master: "varya", title: "Луна блэкворк", place: "плечо", size: "10 см", ago: "5 д" },
  { id: "rose", master: "varya", title: "Роза", place: "кисть", size: "7 см", ago: "1 нед" },
  { id: "eye", master: "tim", title: "Глаз", place: "предплечье", size: "12 см", ago: "1 д" },
  { id: "moth", master: "tim", title: "Мотылёк", place: "грудь", size: "18 см", ago: "4 д" },
  { id: "skull", master: "tim", title: "Череп", place: "бедро", size: "20 см", ago: "2 нед" },
  { id: "branch", master: "liza", title: "Ветка оливы", place: "рёбра", size: "15 см", ago: "3 д" },
  { id: "stars", master: "liza", title: "Созвездие", place: "запястье", size: "6 см", ago: "6 д" },
  { id: "face", master: "liza", title: "Лицо одной линией", place: "лопатка", size: "9 см", ago: "2 нед" },
];
export const SIZES = [
  { id: "XS", label: "до 5 см", price: 3000, note: "надпись, символ" },
  { id: "S", label: "5–10 см", price: 5000, note: "небольшой рисунок" },
  { id: "M", label: "10–15 см", price: 8000, note: "предплечье, голень" },
  { id: "L", label: "15–25 см", price: 14000, note: "плечо, бедро" },
  { id: "XL", label: "больше 25 см", price: 12000, note: "рукав, спина — за сеанс до 6 часов", perSession: true },
];
export const PLACES = ["предплечье", "плечо", "запястье", "рёбра", "спина", "нога", "шея", "пока не знаю"];

// Free dates = today + offsets, but the studio is closed on Mondays (shift to Tuesday).
export function freeDates(masterId, now) {
  return MASTERS[masterId].free.map((off) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off);
    if (d.getDay() === 1) d.setDate(d.getDate() + 1);
    return d;
  });
}
export const dayLabel = (d) => d.toLocaleDateString("ru-RU", { day: "numeric", month: "short", weekday: "short" }).replace(".", "");
export const rub = (n) => new Intl.NumberFormat("ru-RU").format(n).replace(/\s/g, " ") + " ₽";
export const sizePrice = (id) => { const s = SIZES.find((x) => x.id === id); return `${s.perSession ? "сеанс " : ""}от ${rub(s.price)}`; };

// Services, staff schedules and appointment slots for the booking wizard. Pure module (page + node test).
export const SERVICES = [
  { id: "visit", name: "Приём терапевта", price: 1200, dur: "30 мин", staff: ["lebedeva", "sinitsyna"] },
  { id: "vaccine", name: "Вакцинация", price: 1500, dur: "20 мин", staff: ["sinitsyna", "lebedeva"] },
  { id: "spay", name: "Стерилизация и кастрация", price: 3500, dur: "консультация 30 мин", staff: ["vetrov"] },
  { id: "labs", name: "Анализы", price: 650, dur: "15 мин", staff: ["lebedeva", "sinitsyna"] },
  { id: "us", name: "УЗИ", price: 1800, dur: "30 мин", staff: ["krylov"] },
  { id: "groom", name: "Груминг", price: 1500, dur: "от 1,5 часа", staff: ["moroz"] },
];
// days: 0 = Sunday … 6 = Saturday; hours are [from, to).
export const STAFF = {
  lebedeva: { name: "Мария Лебедева", role: "Терапевт, кошачий доктор", exp: "12 лет", days: [1, 2, 3, 4, 5], from: 9, to: 15, init: "МЛ" },
  vetrov: { name: "Игорь Ветров", role: "Хирург", exp: "15 лет", days: [2, 4, 6], from: 10, to: 18, init: "ИВ" },
  sinitsyna: { name: "Ольга Синицына", role: "Терапевт, дерматолог", exp: "8 лет", days: [1, 3, 5, 6], from: 12, to: 20, init: "ОС" },
  krylov: { name: "Даниил Крылов", role: "Врач УЗИ-диагностики", exp: "6 лет", days: [1, 2, 3, 4, 5, 6], from: 9, to: 13, init: "ДК" },
  moroz: { name: "Алина Мороз", role: "Грумер", exp: "7 лет", days: [0, 2, 3, 4, 5, 6], from: 10, to: 19, init: "АМ" },
};
const DAY_NAMES = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
export const BOOK_AHEAD_DAYS = 30;

export function scheduleLabel(id) {
  const s = STAFF[id], d = [...s.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  const names = d.map((x) => DAY_NAMES[x]);
  const consecutive = d.every((x, i) => i === 0 || (x - d[i - 1] + 7) % 7 === 1);
  return `${consecutive && d.length > 2 ? `${names[0]}–${names.at(-1)}` : names.join(", ")}, ${s.from}:00–${s.to}:00`;
}

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Bookable = works that day, not in the past, within the booking window, and at least one free slot left.
export function isBookable(staffId, day, now) {
  const d = startOfDay(day), today = startOfDay(now);
  const diff = Math.round((d - today) / 864e5);
  if (diff < 0 || diff > BOOK_AHEAD_DAYS || !STAFF[staffId].days.includes(d.getDay())) return false;
  return slotsFor(staffId, d, now).some((s) => s.free);
}

// Deterministic "busy" pattern (~35%) so the demo calendar looks lived-in but stable between reloads.
function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; }

export function slotsFor(staffId, day, now) {
  const s = STAFF[staffId], out = [];
  if (!s.days.includes(day.getDay())) return out;
  for (let m = s.from * 60; m < s.to * 60; m += 30) {
    const time = `${String(Math.floor(m / 60)).padStart(2, "0")}:${m % 60 ? "30" : "00"}`;
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60);
    const key = `${staffId}${day.getFullYear()}-${day.getMonth()}-${day.getDate()}${time}`;
    out.push({ time, free: at - now > 60 * 60 * 1000 && hash(key) > 0.35 }); // no booking less than an hour ahead
  }
  return out;
}

export const rub = (n) => new Intl.NumberFormat("ru-RU").format(n).replace(/\s/g, " ") + " ₽";
export const dateLabel = (d) => d.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });

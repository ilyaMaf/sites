import { SERVICES, STAFF, slotsFor, isBookable, scheduleLabel, sameDay, rub, dateLabel, BOOK_AHEAD_DAYS } from "./booking.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const now = new Date();

const ICONS = {
  visit: '<path d="M9 4v7a5 5 0 0 0 10 0V4M9 4H7M19 4h2M14 16v4a5 5 0 0 0 10 0v-2"/><circle cx="24" cy="16" r="2.5"/>',
  vaccine: '<path d="M22 4l6 6M25 7l-12 12-5 1 1-5L21 3M10 22l-5 5M14 11l3 3M17 8l3 3"/>',
  spay: '<rect x="5" y="9" width="22" height="16" rx="4"/><path d="M16 13v8M12 17h8"/>',
  labs: '<path d="M12 4h8M13 4v8L7 25a2 2 0 0 0 2 3h14a2 2 0 0 0 2-3l-6-13V4"/><path d="M10 19h12"/>',
  us: '<path d="M6 20a10 10 0 0 1 20 0M10 20a6 6 0 0 1 12 0M14 20a2 2 0 0 1 4 0"/><path d="M4 24h24"/>',
  groom: '<circle cx="9" cy="23" r="3.5"/><circle cx="9" cy="9" r="3.5"/><path d="M12 11l15 12M12 21 27 9"/>',
};
// Lower-case the first letter for use mid-sentence, but keep acronyms like «УЗИ».
const lc = (s) => (/^[А-ЯЁ][а-яё]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const icon = (id) => `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">${ICONS[id]}</svg>`;
const DOCTORS = ["lebedeva", "vetrov", "sinitsyna", "krylov"];
const AVA = { lebedeva: "#cfe3d6", vetrov: "#d7e2ee", sinitsyna: "#ecdfd2", krylov: "#e2dcef", moroz: "#f0e3cf" };

// ---------- services & doctors ----------
$("[data-services]").innerHTML = SERVICES.map((s) => `
  <article class="svc reveal">${icon(s.id)}
    <h3>${s.name}</h3>
    <p class="svc__price">от ${rub(s.price)}</p>
    <p class="svc__dur">${s.dur}</p>
    <button class="btn btn--ghost btn--sm" type="button" data-book-service="${s.id}">Записаться</button>
  </article>`).join("");
$("[data-doctors]").innerHTML = DOCTORS.map((id) => {
  const d = STAFF[id];
  const does = SERVICES.filter((s) => s.staff.includes(id)).map((s) => lc(s.name)).join(", ");
  return `<article class="doc reveal">
    <div class="ava" style="--bg:${AVA[id]}" aria-hidden="true">${d.init}</div>
    <h3>${d.name}</h3><p class="doc__role">${d.role}</p>
    <dl><div><dt>Опыт</dt><dd>${d.exp}</dd></div><div><dt>Принимает</dt><dd>${scheduleLabel(id)}</dd></div><div><dt>Услуги</dt><dd>${does}</dd></div></dl>
    <button class="btn btn--ghost btn--sm" type="button" data-book-staff="${id}">Записаться к врачу</button>
  </article>`;
}).join("");

// ================= BOOKING WIZARD =================
const st = { step: 1, service: null, staff: null, date: null, time: null, month: 0 };
const book = $("[data-book]");
const steps = $$("[data-steps] li");

function go(step) {
  st.step = step;
  $$("[data-pane]", book).forEach((p) => (p.hidden = p.dataset.pane !== String(step)));
  steps.forEach((li) => {
    const s = +li.dataset.s, done = step === "done" || s < step;
    li.classList.toggle("is-on", s === step);
    li.classList.toggle("is-done", done);
    li.tabIndex = done && step !== "done" ? 0 : -1;
    li.setAttribute("role", done && step !== "done" ? "button" : "listitem");
    if (s === step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
  $("[data-back]").hidden = step === 1 || step === "done";
  if (step === 1) renderServices();
  if (step === 2) renderStaff();
  if (step === 3) renderCal();
  if (step === 4) renderSlots();
  renderSummary();
  const pane = $(`[data-pane="${step}"]`, book);
  if (!reduced) pane.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" });
  const top = book.getBoundingClientRect().top;
  if (top < 0) book.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}
const later = (fn) => setTimeout(fn, reduced ? 0 : 160);

function renderServices() {
  $("[data-pick-services]").innerHTML = SERVICES.map((s) => `
    <button type="button" class="pick" data-service="${s.id}" aria-pressed="${st.service === s.id}">${icon(s.id)}
      <span class="pick__t">${s.name}</span><span class="pick__m">от ${rub(s.price)} · ${s.dur}</span></button>`).join("");
}
function renderStaff() {
  const svc = SERVICES.find((s) => s.id === st.service);
  $("[data-pick-staff]").innerHTML = svc.staff.map((id) => `
    <button type="button" class="pick pick--staff" data-staff="${id}" aria-pressed="${st.staff === id}">
      <span class="ava ava--sm" style="--bg:${AVA[id]}" aria-hidden="true">${STAFF[id].init}</span>
      <span><span class="pick__t">${STAFF[id].name}</span><span class="pick__m">${STAFF[id].role} · ${scheduleLabel(id)}</span></span></button>`).join("");
}
function renderCal() {
  const first = new Date(now.getFullYear(), now.getMonth() + st.month, 1);
  $("[data-month]").textContent = first.toLocaleDateString("ru-RU", { month: "long", year: "numeric" }).replace(" г.", "");
  $("[data-month-step='-1']").disabled = st.month === 0;
  const last = new Date(now.getFullYear(), now.getMonth(), now.getDate() + BOOK_AHEAD_DAYS);
  $("[data-month-step='1']").disabled = new Date(first.getFullYear(), first.getMonth() + 1, 1) > last;
  const lead = (first.getDay() + 6) % 7, days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  let html = "<span></span>".repeat(lead);
  for (let d = 1; d <= days; d++) {
    const day = new Date(first.getFullYear(), first.getMonth(), d), ok = isBookable(st.staff, day, now);
    const cls = [sameDay(day, now) ? "today" : "", ok ? "free" : ""].join(" ").trim();
    html += `<button type="button" class="${cls}" data-day="${d}" ${ok ? "" : "disabled"} aria-pressed="${!!st.date && sameDay(st.date, day)}" aria-label="${dateLabel(day)}${ok ? "" : ", нет записи"}">${d}</button>`;
  }
  $("[data-cal]").innerHTML = html;
}
function renderSlots() {
  $("[data-day-title]").textContent = dateLabel(st.date).replace(/^./, (c) => c.toUpperCase());
  $("[data-slots]").innerHTML = slotsFor(st.staff, st.date, now).map((s) =>
    `<button type="button" data-time="${s.time}" ${s.free ? "" : "disabled"} aria-pressed="${st.time === s.time}" aria-label="${s.time}${s.free ? "" : ", занято"}">${s.time}</button>`).join("");
}
function renderSummary() {
  const svc = SERVICES.find((s) => s.id === st.service);
  const rows = [
    ["Услуга", svc ? `${svc.name}, от ${rub(svc.price)}` : "—"],
    ["Врач", st.staff ? STAFF[st.staff].name : "—"],
    ["День", st.date ? dateLabel(st.date) : "—"],
    ["Время", st.time ?? "—"],
  ];
  $("[data-summary]").innerHTML = rows.map(([k, v]) => `<div class="${v === "—" ? "empty" : ""}"><dt>${k}</dt><dd>${v}</dd></div>`).join("");
}

book.addEventListener("click", (e) => {
  const t = e.target.closest("button, li[role=button]");
  if (!t) return;
  if (t.dataset.service) { if (st.service !== t.dataset.service) Object.assign(st, { service: t.dataset.service, staff: null, date: null, time: null }); t.setAttribute("aria-pressed", "true"); later(() => go(2)); }
  else if (t.dataset.staff) { if (st.staff !== t.dataset.staff) Object.assign(st, { staff: t.dataset.staff, date: null, time: null, month: 0 }); t.setAttribute("aria-pressed", "true"); later(() => go(3)); }
  else if (t.dataset.monthStep) { st.month = Math.max(0, st.month + +t.dataset.monthStep); renderCal(); }
  else if (t.dataset.day) {
    const first = new Date(now.getFullYear(), now.getMonth() + st.month, +t.dataset.day);
    if (!st.date || !sameDay(st.date, first)) st.time = null;
    st.date = first; renderCal(); later(() => go(4));
  }
  else if (t.dataset.time) { st.time = t.dataset.time; renderSlots(); later(() => go(5)); }
  else if (t.hasAttribute("data-back")) go(st.step - 1);
  else if (t.hasAttribute("data-restart")) { Object.assign(st, { service: null, staff: null, date: null, time: null, month: 0 }); go(1); }
  else if (t.matches("li[role=button]")) go(+t.dataset.s);
});
book.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("li[role=button]")) { e.preventDefault(); go(+e.target.dataset.s); } });

// Entry points from service and doctor cards.
const toBooking = () => $("#booking").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
document.addEventListener("click", (e) => {
  const s = e.target.closest("[data-book-service]"), d = e.target.closest("[data-book-staff]");
  if (s) { Object.assign(st, { service: s.dataset.bookService, staff: null, date: null, time: null, month: 0 }); go(2); toBooking(); }
  if (d) {
    const svc = SERVICES.find((x) => x.staff.includes(d.dataset.bookStaff));
    Object.assign(st, { service: svc.id, staff: d.dataset.bookStaff, date: null, time: null, month: 0 }); go(3); toBooking();
  }
});

// ---------- final step ----------
const form = $("[data-form]"), err = $("[data-err]"), f = form.elements;
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const digits = f.phone.value.replace(/\D/g, "");
  const bad = !f.pet.value.trim() ? [f.pet, "Как зовут питомца?"]
    : f.name.value.trim().length < 2 ? [f.name, "Напишите, как к вам обращаться"]
    : digits.length < 10 || digits.length > 11 ? [f.phone, "Нужен телефон — администратор позвонит, чтобы подтвердить"] : null;
  $$("input, textarea", form).forEach((i) => i.removeAttribute("aria-invalid"));
  if (bad) { bad[0].setAttribute("aria-invalid", "true"); bad[0].closest("label").after(err); err.textContent = bad[1]; bad[0].focus(); return; }
  err.textContent = "";
  const svc = SERVICES.find((s) => s.id === st.service);
  $("[data-done-text]").textContent = `${f.pet.value.trim()} (${f.species.value.toLowerCase()}): ${lc(svc.name)}, ${STAFF[st.staff].name}, ${dateLabel(st.date)} в ${st.time}. Администратор позвонит, чтобы подтвердить запись.`;
  form.reset();
  go("done");
  $("[data-pane=done]").focus();
});

// ---------- emergency ----------
const sos = $("[data-sos]");
$("[data-emergency]").addEventListener("click", () => sos.showModal());
sos.addEventListener("click", (e) => { if (e.target === sos) sos.close(); });

go(1);

if (!reduced && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
} else $$(".reveal").forEach((el) => el.classList.add("in"));

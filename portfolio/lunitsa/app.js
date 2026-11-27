import { METALS, STONES, SHAPES, ENGRAVING_PRICE, price, fmt, SIZES, sizeFromDiameter, sizeFromCircumference } from "./price.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
const num = (n) => String(n).replace(".", ",");

// ================= CONFIGURATOR =================
const form = $("[data-config]"), engrInput = $("[data-engraving]");
const state = { metal: "yellow", stone: "cz", shape: "round", engraving: "" };
const palette = {
  metals: Object.fromEntries(Object.entries(METALS).map(([k, v]) => [k, v.color])),
  stones: Object.fromEntries(Object.entries(STONES).map(([k, v]) => [k, v.color])),
};

const priceEl = $("[data-price]"), live = $("[data-price-live]");
let shown = price(state), raf;
priceEl.textContent = fmt(shown);
function animatePrice(to) {
  cancelAnimationFrame(raf);
  const from = shown, t0 = performance.now(), dur = reduced ? 0 : 600;
  const tick = (now) => {
    const t = dur ? Math.min(1, (now - t0) / dur) : 1;
    shown = Math.round((from + (to - from) * (1 - (1 - t) ** 3)) / 100) * 100;
    priceEl.textContent = fmt(t === 1 ? to : shown);
    if (t < 1) raf = requestAnimationFrame(tick); else { shown = to; live.textContent = `Цена от ${fmt(to)}`; }
  };
  raf = requestAnimationFrame(tick);
}

const preview = $("[data-engr-preview]"), previewText = $("[data-engr-text]");
function update() {
  animatePrice(price(state));
  $("[data-shape-set]").disabled = state.stone === "none";
  preview.hidden = !state.engraving.trim();
  previewText.textContent = `«${state.engraving.trim()}»`;
  $("[data-engr-inline]").hidden = preview.hidden;
  $("[data-engr-inline-text]").textContent = previewText.textContent;
  renderSummary();
  stage?.set({ ...state });
  if (!stage) setPoster();
}
form.addEventListener("change", (e) => {
  if (e.target.name === "engraving") return;
  state[e.target.name] = e.target.value;
  e.target.nextElementSibling?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
  update();
});
let typing;
engrInput.addEventListener("input", () => {
  state.engraving = engrInput.value;
  if (!insideOn) toggleInside(true);
  clearTimeout(typing);
  typing = setTimeout(update, 120);
});

// ---------- 3D stage or static photos ----------
const stageEl = $("[data-stage]"), poster = $("[data-poster]"), canvas = $("[data-canvas]");
let stage = null, insideOn = false;
function setPoster() {
  const src = `img/ring-${state.metal}.webp`;
  if (poster.getAttribute("src") !== src) poster.src = src;
}
const hasGL = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } };
const weak = () => (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) || navigator.connection?.saveData;
if (!params.has("static") && hasGL() && !weak()) {
  import("./stage.js")
    .then((m) => m.createStage(canvas, { ...state }, { reduced, palette }))
    .then((s) => {
      stage = s;
      if (params.has("shot")) window.__stage = s;
      requestAnimationFrame(() => stageEl.classList.add("is-3d"));
      canvas.addEventListener("pointerdown", () => stageEl.classList.add("touched"), { once: true });
    })
    .catch((err) => { console.warn("3D off:", err); stageEl.classList.add("is-static"); });
} else stageEl.classList.add("is-static");

const insideBtn = $("[data-inside]");
function toggleInside(on = !insideOn) {
  insideOn = on;
  insideBtn.textContent = on ? "Вернуть общий вид" : "Показать внутреннюю сторону";
  stage?.lookInside(on);
}
insideBtn.addEventListener("click", () => {
  const r = stageEl.getBoundingClientRect();
  if (r.bottom < 120 || r.top > innerHeight - 120) stageEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  toggleInside();
});

// ================= SIZE HELPER =================
const tabs = $$("[role=tab]");
function selectTab(t) {
  tabs.forEach((x) => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => selectTab(t));
  t.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; selectTab(n); n.focus(); }
  });
});

// Screen method: calibrate px-per-mm with the short side of a bank card (53.98 mm; fits any phone),
// then fit a circle to the ring.
const CARD_MM = 53.98, card = $("[data-card]"), cardRange = $("[data-card-range]"), circle = $("[data-circle]"), circleRange = $("[data-circle-range]");
let pxPerMm = 96 / 25.4;
cardRange.value = Math.round(CARD_MM * pxPerMm);
function drawSizer() {
  pxPerMm = cardRange.value / CARD_MM;
  card.style.height = cardRange.value + "px";
  const d = +circleRange.value;
  circle.style.width = circle.style.height = d * pxPerMm + "px";
  $("[data-dia]").textContent = `${num(d.toFixed(1))} мм`;
  $("[data-size-out]").textContent = num(sizeFromDiameter(d));
}
cardRange.addEventListener("input", drawSizer);
circleRange.addEventListener("input", drawSizer);
drawSizer();

const thread = $("[data-thread]");
const threadSize = () => sizeFromCircumference(+thread.value || 53.4);
thread.addEventListener("input", () => ($("[data-size-thread]").textContent = num(threadSize())));
$("[data-size-thread]").textContent = num(threadSize());

$("[data-size-table] tbody").innerHTML = SIZES.map((s) => `<tr><td>${num(s)}</td><td>${num(s.toFixed(1))}</td><td>${num((s * Math.PI).toFixed(1))}</td></tr>`).join("");

const sizeSelect = $("[data-size-select]");
sizeSelect.insertAdjacentHTML("beforeend", SIZES.map((s) => `<option value="${s}">${num(s)}</option>`).join(""));
function useSize(s) {
  sizeSelect.value = String(s);
  $("#order").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}
$("[data-use-size]").addEventListener("click", () => useSize(sizeFromDiameter(+circleRange.value)));
$("[data-use-size-thread]").addEventListener("click", () => useSize(threadSize()));

// ================= COLLECTIONS RIBBON =================
const ribbon = $("[data-ribbon]");
$$("[data-rib]").forEach((b) => b.addEventListener("click", () => {
  const step = ribbon.querySelector(".col").offsetWidth + 24;
  ribbon.scrollBy({ left: step * +b.dataset.rib, behavior: reduced ? "auto" : "smooth" });
}));
// Mouse drag to scroll (touch already scrolls natively).
let drag = null;
ribbon.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; drag = { x: e.clientX, left: ribbon.scrollLeft, moved: false }; ribbon.classList.add("dragging"); });
addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 3) drag.moved = true; ribbon.scrollLeft = drag.left - dx; });
addEventListener("pointerup", () => { if (drag) ribbon.classList.remove("dragging"); drag = null; });

// ================= ORDER =================
function renderSummary() {
  const rows = [["Металл", METALS[state.metal].name], ["Камень", STONES[state.stone].name]];
  if (state.stone !== "none") rows.push(["Форма камня", SHAPES[state.shape].name]);
  rows.push(["Гравировка", state.engraving.trim() ? `«${state.engraving.trim()}», ${fmt(ENGRAVING_PRICE)}` : "нет"]);
  rows.push(["Цена", `от ${fmt(price(state))}`]);
  $("[data-summary]").innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
}
const orderForm = $("[data-form]"), err = $("[data-err]"), done = $("[data-done]"), f = orderForm.elements;
function validContact(v) {
  v = v.trim();
  if (/^@[a-z0-9_]{4,32}$/i.test(v)) return true;
  const digits = v.replace(/\D/g, "");
  return /^[\d\s()+-]+$/.test(v) && digits.length >= 10 && digits.length <= 12;
}
orderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = f.name.value.trim().length < 2 ? [f.name, "Напишите, как к вам обращаться"]
    : !validContact(f.contact.value) ? [f.contact, "Нужен телефон (10–11 цифр) или Telegram в виде @ник"] : null;
  $$("input", orderForm).forEach((i) => i.removeAttribute("aria-invalid"));
  if (bad) { bad[0].setAttribute("aria-invalid", "true"); bad[0].closest("label").after(err); err.textContent = bad[1]; bad[0].focus(); return; }
  err.textContent = "";
  orderForm.reset();
  orderForm.hidden = true; done.hidden = false; done.focus();
});
$("[data-again]").addEventListener("click", () => { done.hidden = true; orderForm.hidden = false; f.name.focus(); });
renderSummary();

// ---------- reveal ----------
if (!reduced && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
} else $$(".reveal").forEach((el) => el.classList.add("in"));

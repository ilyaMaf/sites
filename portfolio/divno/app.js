import { MODELS, FABRICS, COLORS, LEGS, price, fmt } from "./price.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);

const form = $("[data-config]");
const state = { model: "armchair", fabric: "velour", color: "terracotta", legs: "brass" };
const cfg = () => ({ ...state, hex: COLORS[state.color].hex });

// Colour swatches come from the same table the price module and the 3D stage use.
$("[data-colors]").innerHTML = Object.entries(COLORS).map(([id, c]) => `
  <input type="radio" name="color" id="c-${id}" value="${id}"${id === state.color ? " checked" : ""}>
  <label class="chip chip--swatch" for="c-${id}" style="--sw:${c.hex}"><span class="sr-only">${c.name}</span></label>`).join("");

// ---------- price with counting animation ----------
const priceEl = $("[data-price]"), live = $("[data-price-live]");
let shown = price(state), raf;
function animatePrice(to) {
  cancelAnimationFrame(raf);
  const from = shown, t0 = performance.now(), dur = reduced ? 0 : 520;
  const tick = (now) => {
    const t = dur ? Math.min(1, (now - t0) / dur) : 1;
    shown = Math.round((from + (to - from) * (1 - (1 - t) ** 3)) / 100) * 100;
    priceEl.textContent = fmt(t === 1 ? to : shown);
    if (t < 1) raf = requestAnimationFrame(tick);
    else { shown = to; live.textContent = `Цена от ${fmt(to)}`; }
  };
  raf = requestAnimationFrame(tick);
  priceEl.parentElement.classList.remove("bump"); void priceEl.offsetWidth; priceEl.parentElement.classList.add("bump");
}

function update() {
  animatePrice(price(state));
  $("[data-color-name]").textContent = COLORS[state.color].name;
  $("[data-meta]").textContent = `Изготовление ${MODELS[state.model].days} раб. дней`;
  stage?.set(cfg());
  if (!stage) setPoster();
}
form.addEventListener("change", (e) => {
  state[e.target.name] = e.target.value;
  e.target.nextElementSibling.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
  update();
});
priceEl.textContent = fmt(shown);

// ---------- 3D stage, or static photos on weak devices / no WebGL ----------
const stageEl = $("[data-stage]"), poster = $("[data-poster]"), canvas = $("[data-canvas]");
let stage = null;
function setPoster() {
  const src = `img/model-${state.model}.webp`;
  if (poster.getAttribute("src") === src) return;
  poster.classList.add("swap");
  const img = new Image(); img.src = src;
  img.decode().catch(() => {}).then(() => { poster.src = src; poster.classList.remove("swap"); });
}
const hasGL = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } };
const weak = () => (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) || navigator.connection?.saveData;

if (!params.has("static") && hasGL() && !weak()) {
  import("./stage.js")
    .then((m) => m.createStage(canvas, cfg(), { reduced }))
    .then((s) => {
      stage = s;
      if (params.has("shot")) window.__stage = s;
      requestAnimationFrame(() => stageEl.classList.add("is-3d"));
      canvas.addEventListener("pointerdown", () => stageEl.classList.add("touched"), { once: true });
    })
    .catch((err) => { console.warn("3D off:", err); stageEl.classList.add("is-static"); });
} else stageEl.classList.add("is-static");

// "Выбрать эту ткань" in the fabrics section jumps back to the configurator.
$$("[data-pick-fabric]").forEach((b) => b.addEventListener("click", () => {
  const input = $(`input[name=fabric][value=${b.dataset.pickFabric}]`);
  input.checked = true; state.fabric = input.value; update();
  $("#config").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}));

// ---------- order dialog ----------
const dialog = $("[data-dialog]"), orderForm = $("[data-form]"), err = $("[data-err]");
const step = (name) => $$("[data-step]", dialog).forEach((s) => (s.hidden = s.dataset.step !== name));
$$("[data-order]").forEach((b) => b.addEventListener("click", () => {
  $("[data-summary]").innerHTML = [
    ["Модель", `${MODELS[state.model].name}, ${MODELS[state.model].size}`],
    ["Ткань", `${FABRICS[state.fabric].name}, «${COLORS[state.color].name}»`],
    ["Ножки", LEGS[state.legs].name],
    ["Цена", `от ${fmt(price(state))}`],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  step("form"); err.textContent = "";
  dialog.showModal();
}));
$("[data-close]").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

export function validContact(v) {
  v = v.trim();
  if (/^@[a-z0-9_]{4,32}$/i.test(v)) return true;
  const digits = v.replace(/\D/g, "");
  return /^[\d\s()+-]+$/.test(v) && digits.length >= 10 && digits.length <= 12;
}
orderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = orderForm.elements;
  const bad = f.name.value.trim().length < 2 ? [f.name, "Напишите имя"]
    : !validContact(f.contact.value) ? [f.contact, "Нужен телефон (10–11 цифр) или Telegram в виде @ник"]
    : !f.city.value.trim() ? [f.city, "Укажите город — от него зависит доставка"] : null;
  $$("input", orderForm).forEach((i) => i.removeAttribute("aria-invalid"));
  if (bad) { bad[0].setAttribute("aria-invalid", "true"); bad[0].focus(); err.textContent = bad[1]; return; }
  orderForm.reset();
  step("done");
  $("[data-close]").focus();
});

// ---------- reveal on scroll ----------
if (!reduced && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
} else $$(".reveal").forEach((el) => el.classList.add("in"));

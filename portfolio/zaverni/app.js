import { GROUPS, item, defaultBuild, buildPrice, buildName, buildDesc, deliveryFee, slots, rub, SAUCE_LIMIT } from "./calc.js";
import { SPRITE, symbolFor, rolledSVG } from "./art.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
document.body.insertAdjacentHTML("afterbegin", SPRITE);

// ---------- "torn" headings: every word on its own scrap of paper ----------
const PAPERS = ["p-white", "p-ink", "p-yellow", "p-pink", "p-green"];
$$("[data-torn]").forEach((h, k) => {
  h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) =>
    `<span class="paper ${PAPERS[(i + k * 2) % PAPERS.length]}" style="--rot:${((i * 37 + k * 11) % 7) - 3}deg">${w}</span>`).join(" ");
});

// ---------- toast ----------
const toastEl = $("[data-toast]");
let toastT;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

// ---------- counting number ----------
function countTo(el, to) {
  const from = +(el.dataset.v ?? to);
  el.dataset.v = to;
  if (reduced || from === to) { el.textContent = rub(to); return; }
  const t0 = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - t0) / 450);
    el.textContent = rub(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  el.animate([{ transform: "scale(1.12) rotate(-2deg)" }, { transform: "none" }], { duration: 350, easing: "cubic-bezier(.3,1.6,.5,1)" });
}

// ================= BUILDER =================
const opts = $("[data-opts]"), board = $("[data-board]"), lavash = $("[data-lavash]"), fill = $("[data-fill]");
const rolledEl = $("[data-rolled]"), burst = $("[data-burst]"), priceEl = $("[data-build-price]"), nameEl = $("[data-build-name]");
let build = defaultBuild();

opts.innerHTML = GROUPS.map((g) => {
  const base = g.type === "one" ? g.items.find((i) => i.id === build[g.id]).price : 0; // deltas vs the default choice
  return `<fieldset class="grp"><legend>${g.title}${g.hint ? ` <small>${g.hint}</small>` : ""}</legend><div class="ings">${g.items.map((i) => {
    const d = i.price - base, id = `${g.id}-${i.id}`;
    return `<input type="${g.type === "one" ? "radio" : "checkbox"}" name="${g.id}" id="${id}" value="${i.id}"${build[g.id] === i.id ? " checked" : ""}>
      <label class="ing" for="${id}"><svg class="ing__ic" style="color:${i.color}" aria-hidden="true"><use href="#i-${symbolFor(g.id, i.id)}"/></svg><span>${i.name}</span>${d ? `<small>${d > 0 ? "+" : "−"}${Math.abs(d)} ₽</small>` : ""}</label>`;
  }).join("")}</div></fieldset>`;
}).join("");

const PIECES = { meat: 7, veg: 5, cheese: 5 };
function spot() { // random point inside the lavash ellipse, in %
  const a = rnd(0, Math.PI * 2), r = Math.sqrt(Math.random()) * 0.74;
  return [50 + Math.cos(a) * r * 50, 50 + Math.sin(a) * r * 50];
}

// Ingredient leaves the chip and lands in the lavash along an arc (outer: x, inner: y).
function fly(fromEl, piece, delay) {
  const f = fromEl.getBoundingClientRect(), t = piece.getBoundingClientRect(), size = piece.offsetWidth;
  const fx = f.left + f.width / 2, fy = f.top + f.height / 2;
  const fl = document.createElement("div");
  fl.className = "flyer";
  fl.innerHTML = `<div>${piece.innerHTML}</div>`;
  Object.assign(fl.style, { left: fx - size / 2 + "px", top: fy - size / 2 + "px", width: size + "px", height: size + "px" });
  document.body.append(fl);
  const dx = t.left + t.width / 2 - fx, dy = t.top + t.height / 2 - fy, r = piece.style.getPropertyValue("--r");
  const peak = Math.min(dy, 0) - rnd(70, 130), dur = rnd(560, 700), common = { duration: dur, delay, fill: "both" };
  fl.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { ...common, easing: "cubic-bezier(.25,.1,.45,1)" });
  const a = fl.firstChild.animate([
    { transform: `translateY(0) scale(${f.width / size}) rotate(0deg)`, easing: "cubic-bezier(.2,.8,.4,1)" },
    { transform: `translateY(${peak}px) scale(1.2) rotate(${parseFloat(r) / 2}deg)`, offset: 0.42, easing: "cubic-bezier(.6,0,.9,.45)" },
    { transform: `translateY(${dy}px) scale(1) rotate(${r})` },
  ], common);
  a.onfinish = () => { fl.remove(); piece.classList.add("on"); };
}

function addPieces(group, id, fromEl, animate = true) {
  const sym = symbolFor(group, id);
  if (group === "sauce") return addSauce(id, fromEl, animate);
  for (let i = 0; i < PIECES[group]; i++) {
    const [x, y] = spot();
    const p = document.createElement("span");
    p.className = "piece";
    p.dataset.k = `${group}:${id}`;
    p.style.cssText = `left:${x}%;top:${y}%;--r:${Math.round(rnd(-60, 60))}deg;z-index:${{ meat: 1, veg: 2, cheese: 3 }[group]}`;
    p.innerHTML = `<svg><use href="#i-${sym}"/></svg>`;
    fill.append(p);
    if (animate && !reduced && fromEl) fly(fromEl, p, i * 55); else p.classList.add("on");
  }
}
function addSauce(id, fromEl, animate) {
  const n = build.sauce.indexOf(id), y = [38, 56, 72][n] ?? 50;
  let d = `M10 ${y}`;
  for (let x = 10; x < 90; x += 10) d += ` Q${x + 5} ${y + ((x / 10) % 2 ? -9 : 9)} ${x + 10} ${y + rnd(-3, 3)}`;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 100 100");
  s.setAttribute("preserveAspectRatio", "none");
  s.classList.add("drizzle");
  s.dataset.k = `sauce:${id}`;
  s.innerHTML = `<path d="${d}" pathLength="1" stroke="#111" stroke-width="3.4"/><path d="${d}" pathLength="1" stroke="${item("sauce", id).color}" stroke-width="1.9"/><path d="${d}" pathLength="1" stroke="#fff" stroke-width=".55" opacity=".6" transform="translate(-.3 -.6)"/>`;
  fill.append(s);
  if (!animate || reduced) return s.classList.add("on");
  const drop = document.createElement("span");
  drop.className = "piece drop"; drop.style.cssText = `left:10%;top:${y}%;--r:0deg`;
  drop.innerHTML = `<svg style="color:${item("sauce", id).color}"><use href="#i-drop"/></svg>`;
  fill.append(drop);
  fly(fromEl, drop, 0);
  setTimeout(() => { s.classList.add("on"); drop.animate([{ opacity: 1 }, { opacity: 0, transform: "translate(-50%,-50%) scale(.4)" }], { duration: 250, fill: "forwards" }).onfinish = () => drop.remove(); }, 640);
}
function removePieces(group, id) {
  $$(`[data-k="${group}:${id}"]`, fill).forEach((p, i) => {
    if (reduced) return p.remove();
    p.animate([{ opacity: 1 }, { opacity: 0, scale: 0.3 }], { duration: 220, delay: i * 25, fill: "forwards" }).onfinish = () => p.remove();
  });
}
function setLavash(id) {
  lavash.style.setProperty("--lav", item("lavash", id).color);
  if (!reduced) lavash.animate([{ transform: "scale(1)" }, { transform: "scale(1.04, .96)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.3,1.5,.5,1)" });
}
const updatePrice = () => countTo(priceEl, buildPrice(build));

opts.addEventListener("change", (e) => {
  const inp = e.target, g = inp.name, icon = $(`label[for="${inp.id}"] .ing__ic`);
  const grp = GROUPS.find((x) => x.id === g);
  if (grp.type === "one") {
    removePieces(g, build[g]);
    build[g] = inp.value;
    if (g === "lavash") setLavash(inp.value); else addPieces(g, inp.value, icon);
  } else if (inp.checked) {
    if (g === "sauce" && build.sauce.length >= SAUCE_LIMIT) {
      inp.checked = false;
      toast("Три соуса — предел. Дальше это уже суп 🙂");
      return;
    }
    build[g].push(inp.value);
    addPieces(g, inp.value, icon);
  } else {
    build[g] = build[g].filter((x) => x !== inp.value);
    removePieces(g, inp.value);
    if (g === "sauce") { // re-lay remaining drizzles so they keep their bands
      $$(".drizzle", fill).forEach((d) => d.remove());
      build.sauce.forEach((id) => addSauce(id, null, false));
    }
  }
  updatePrice();
});

// ---------- wrap ----------
const actionsBuild = $("[data-actions-build]"), actionsDone = $("[data-actions-done]");
async function wrap() {
  opts.inert = true;
  const top = board.getBoundingClientRect().top;
  if (top < 70 || top > innerHeight * 0.4) { board.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }); await new Promise((r) => setTimeout(r, reduced ? 0 : 450)); }
  actionsBuild.hidden = true;
  rolledEl.innerHTML = rolledSVG({ lavash: item("lavash", build.lavash).color, meat: build.meat, veg: build.veg, cheese: build.cheese, sauces: build.sauce.map((id) => item("sauce", id).color), uid: "b" });
  if (!reduced) {
    // A roll grows at the bottom edge and travels up, eating the flat lavash (carpet-style).
    const L = lavash.getBoundingClientRect(), B = board.getBoundingClientRect();
    const roller = document.createElement("div");
    roller.className = "roller";
    roller.style.setProperty("--lav", item("lavash", build.lavash).color);
    const top0 = L.bottom - B.top, top1 = L.top - B.top + L.height * 0.12;
    Object.assign(roller.style, { left: L.left - B.left + "px", width: L.width + "px", top: "0px" });
    board.append(roller);
    const ease = "cubic-bezier(.55,.05,.35,1)", dur = 950;
    lavash.animate([{ clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(0 0 88% 0)" }], { duration: dur, easing: ease, fill: "forwards" });
    await roller.animate([
      { transform: `translateY(${top0 - L.height * 0.03}px)`, height: L.height * 0.06 + "px" },
      { transform: `translateY(${top1 - L.height * 0.13}px)`, height: L.height * 0.26 + "px" },
    ], { duration: dur, easing: ease, fill: "forwards" }).finished;
    lavash.style.visibility = "hidden";
    const cx = B.height / 2 - L.height * 0.13;
    await roller.animate([
      { transform: `translateY(${top1 - L.height * 0.13}px) rotate(0)`, height: L.height * 0.26 + "px" },
      { transform: `translateY(${cx}px) rotate(-66deg) scale(.7)`, height: L.height * 0.26 + "px", opacity: 0.2 },
    ], { duration: 380, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }).finished;
    roller.remove();
  } else lavash.style.visibility = "hidden";
  rolledEl.hidden = false;
  if (!reduced) rolledEl.animate([
    { transform: "scale(.35) rotate(40deg)", opacity: 0 },
    { transform: "scale(1.08) rotate(-5deg)", opacity: 1, offset: 0.65 },
    { transform: "scale(1) rotate(0)" },
  ], { duration: 650, easing: "cubic-bezier(.3,.9,.4,1)" });
  burst.hidden = false;
  if (!reduced) burst.animate([{ transform: "scale(0) rotate(-40deg)" }, { transform: "scale(1.2) rotate(8deg)", offset: 0.7 }, { transform: "scale(1) rotate(12deg)" }], { duration: 500, delay: 300, fill: "backwards" });
  nameEl.textContent = `«${buildName(build)}»`;
  actionsDone.hidden = false;
}
function unwrap() {
  build = defaultBuild();
  opts.reset();
  fill.innerHTML = "";
  setLavash("classic");
  lavash.getAnimations().forEach((a) => a.cancel());
  lavash.style.visibility = "";
  rolledEl.hidden = true; burst.hidden = true;
  actionsDone.hidden = true; actionsBuild.hidden = false;
  nameEl.textContent = "Итого";
  opts.inert = false;
  addPieces("meat", build.meat, null, false);
  updatePrice();
  if (!reduced) lavash.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 400, easing: "cubic-bezier(.3,1.4,.5,1)" });
}
$("[data-wrap]").addEventListener("click", wrap);
$("[data-build-again]").addEventListener("click", unwrap);
$("[data-build-add]").addEventListener("click", () => {
  addToCart({ key: "b:" + JSON.stringify(build), name: `Своя «${buildName(build)}»`, desc: buildDesc(build), price: buildPrice(build) });
  unwrap();
});
addPieces("meat", build.meat, null, false);
setLavash(build.lavash);
priceEl.dataset.v = buildPrice(build);
priceEl.textContent = rub(buildPrice(build));

// ================= MENU =================
const MENU = [
  { id: "classic", name: "Классика как надо", price: 269, desc: "Курица, огурец, помидор, капуста, чесночный. Как в первый раз, только лучше.", bg: "#ffd23f", hit: 1 },
  { id: "cheese", name: "Сырный краш", price: 339, desc: "Сырный лаваш, курица, моцарелла, чеддер, сырный соус. Сыра столько, что он сам себя стесняется.", bg: "#ff8ad8", hit: 2 },
  { id: "spicy", name: "Острый вайб", price: 349, desc: "Говядина, халапеньо, красный лук, острый соус. Мы не плачем, это лук.", bg: "#ff4d2e", hit: 3 },
  { id: "falafel", name: "Фалафель-флекс", price: 279, desc: "Фалафель, помидор, огурец, капуста, соус на йогурте. Без мяса и без драмы.", bg: "#49d17d" },
  { id: "double", name: "Двойной бро", price: 399, desc: "Двойная курица, маринованный огурчик, чеддер, барбекю. Когда день длинный, а обед короткий.", bg: "#4d7cff" },
  { id: "mini", name: "Шаурмини", price: 189, desc: "Половинка классики. Для тех, кто «я не голодный, я только попробую».", bg: "#a77bff" },
  { id: "ayran", name: "Айран", price: 99, desc: "Холодный, солёный, честный. 0,5 л.", drink: true },
  { id: "mors", name: "Морс клюквенный", price: 119, desc: "Кислит ровно настолько, насколько надо. 0,5 л.", drink: true },
];
const card = (m) => `
  <article class="food${m.hit ? " food--hit" : ""}${m.drink ? " food--drink" : ""}">
    ${m.drink ? "" : `<div class="food__img" style="--bg:${m.bg}"><img src="img/menu-${m.id}.webp" width="800" height="600" alt="" loading="lazy" decoding="async">${m.hit ? `<span class="sticker s-rank">#${m.hit}</span>` : ""}</div>`}
    <div class="food__body">
      <h3>${m.name}</h3>
      <p>${m.desc}</p>
      <div class="food__foot"><b>${rub(m.price)}</b><button class="btn btn--ink btn--sm" type="button" data-add="${m.id}">В корзину</button></div>
    </div>
  </article>`;
$("[data-hits]").innerHTML = MENU.filter((m) => m.hit).map(card).join("");
$("[data-menu]").innerHTML = MENU.filter((m) => !m.hit).map(card).join("");
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add]");
  if (!b) return;
  const m = MENU.find((x) => x.id === b.dataset.add);
  addToCart({ key: m.id, name: m.name, desc: m.desc.split(".")[0], price: m.price });
  if (!reduced) b.animate([{ transform: "scale(.9) rotate(-3deg)" }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.3,1.6,.5,1)" });
});

// ================= CART =================
const cart = new Map();
const dlg = $("[data-cart]"), listEl = $("[data-cart-list]"), countEl = $("[data-cart-count]"), sumEl = $("[data-cart-sum]");
const subtotal = () => [...cart.values()].reduce((s, i) => s + i.price * i.qty, 0);
const qty = () => [...cart.values()].reduce((s, i) => s + i.qty, 0);
function addToCart(it) {
  const cur = cart.get(it.key);
  if (cur) cur.qty++; else cart.set(it.key, { ...it, qty: 1 });
  renderCart();
  toast(`В корзине: ${it.name}`);
  if (!reduced) $("[data-cart-open]").animate([{ transform: "scale(1.15) rotate(-6deg)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,1.6,.5,1)" });
}
function renderCart() {
  const n = qty(), s = subtotal();
  countEl.hidden = !n; countEl.textContent = n;
  sumEl.textContent = n ? rub(s) : "Корзина";
  listEl.innerHTML = [...cart.entries()].map(([k, i]) => `
    <li class="line"><div><b>${i.name}</b><small>${i.desc}</small></div>
      <div class="qty"><button type="button" data-q="-1" data-k='${k}' aria-label="Убрать одну">−</button><span>${i.qty}</span><button type="button" data-q="1" data-k='${k}' aria-label="Добавить ещё">+</button></div>
      <b class="line__sum">${rub(i.price * i.qty)}</b></li>`).join("");
  $("[data-cart-empty]").hidden = !!n;
  $("[data-cart-foot]").hidden = !n;
  $("[data-subtotal]").textContent = rub(s);
  orderTotals();
}
listEl.addEventListener("click", (e) => {
  const b = e.target.closest("[data-q]");
  if (!b) return;
  const it = cart.get(b.dataset.k);
  it.qty += +b.dataset.q;
  if (it.qty <= 0) cart.delete(b.dataset.k);
  renderCart();
});
const cstep = (name) => $$("[data-cstep]", dlg).forEach((s) => (s.hidden = s.dataset.cstep !== name));
$("[data-cart-open]").addEventListener("click", () => { cstep("list"); $("[data-cart-title]").textContent = "Корзина"; dlg.showModal(); });
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

// ---------- checkout ----------
const order = $("[data-order]"), of = order.elements, err = $("[data-err]");
function fillSlots() {
  const list = slots(new Date(), of.mode.value);
  $("[data-time]").innerHTML = (list[0].startsWith("завтра") ? "" : `<option value="asap">Как можно скорее</option>`) + list.map((t) => `<option>${t}</option>`).join("");
}
function orderTotals() {
  const s = subtotal(), fee = deliveryFee(s, of.mode.value);
  $("[data-o-sub]").textContent = rub(s);
  $("[data-o-fee]").textContent = of.mode.value === "pickup" ? "самовывоз" : fee ? rub(fee) : "бесплатно";
  $("[data-o-total]").textContent = rub(s + fee);
}
$("[data-checkout]").addEventListener("click", () => { fillSlots(); orderTotals(); cstep("form"); $("[data-cart-title]").textContent = "Оформление"; of.name.focus(); });
$("[data-back]").addEventListener("click", () => { cstep("list"); $("[data-cart-title]").textContent = "Корзина"; });
order.addEventListener("change", (e) => {
  if (e.target.name !== "mode") return;
  const del = of.mode.value === "delivery";
  $("[data-address]").hidden = !del;
  $("[data-pickup-note]").hidden = del;
  fillSlots(); orderTotals();
});
order.addEventListener("submit", (e) => {
  e.preventDefault();
  const del = of.mode.value === "delivery", digits = of.phone.value.replace(/\D/g, "");
  const bad = del && of.address.value.trim().length < 5 ? [of.address, "Напишите адрес: улица и дом"]
    : of.name.value.trim().length < 2 ? [of.name, "Как подписать заказ?"]
    : digits.length < 10 || digits.length > 11 ? [of.phone, "Нужен телефон — позвоним, если что-то пойдёт не так"] : null;
  $$("input", order).forEach((i) => i.removeAttribute("aria-invalid"));
  if (bad) { bad[0].setAttribute("aria-invalid", "true"); bad[0].closest("label").after(err); err.textContent = bad[1]; bad[0].focus(); return; }
  err.textContent = "";
  const time = of.time.value === "asap" ? (del ? "примерно через 25–35 минут" : "через 15 минут") : `к ${of.time.value}`;
  const num = "З-" + Math.floor(rnd(100, 999));
  $("[data-done-text]").textContent = del ? `Заказ ${num}. Привезём ${time}. Курьер позвонит за 5 минут.` : `Заказ ${num}. Заберите ${time} на Перекусной, 7 — назовите номер в окне выдачи.`;
  $("[data-done-art]").innerHTML = rolledSVG({ uid: "d" });
  cart.clear(); renderCart(); order.reset();
  $("[data-address]").hidden = true; $("[data-pickup-note]").hidden = false;
  $("[data-cart-title]").textContent = "Готово";
  cstep("done");
  $("[data-cstep=done]").focus();
});
renderCart();

import { MASTERS, WORKS, SIZES, PLACES, freeDates, dayLabel, sizePrice, rub } from "./studio.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const now = new Date();
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ava = (id, cls = "sava") => `<span class="${cls}" style="--c:${MASTERS[id].color}" aria-hidden="true">${MASTERS[id].init}</span>`;

// ---------- stories bar, grid, masters, prices ----------
$("[data-stories]").innerHTML = Object.entries(MASTERS).map(([id, m]) =>
  `<button type="button" class="story-btn" data-open="${WORKS.findIndex((w) => w.master === id)}">${ava(id, "sava sava--lg")}<span>${m.short}</span><small class="mono">${m.style}</small></button>`).join("");
$("[data-grid]").innerHTML = WORKS.map((w, i) =>
  `<button type="button" class="cell" data-open="${i}" aria-label="${w.title}, ${MASTERS[w.master].style}, мастер ${MASTERS[w.master].name}">
    <img src="img/work-${w.id}-t.webp" width="360" height="360" alt="" loading="lazy" decoding="async"><span class="mono">#${MASTERS[w.master].style}</span></button>`).join("");
$("[data-masters]").innerHTML = Object.entries(MASTERS).map(([id, m]) => `
  <div class="master">${ava(id, "sava sava--lg")}
    <div class="master__body">
      <b>${m.name}</b> <span class="mono tag" style="--c:${m.color}">#${m.style}</span>
      <p>${m.about}</p>
      <p class="mono master__free">свободно: ${freeDates(id, now).map(dayLabel).join(" · ")}</p>
      <button type="button" class="link mono" data-book-master="${id}">записаться к ${m.dat} →</button>
    </div>
  </div>`).join("");
$("[data-price]").innerHTML = `<thead><tr><th>размер</th><th>что влезет</th><th>цена</th></tr></thead><tbody>${SIZES.map((s) =>
  `<tr><td><b>${s.id}</b> ${s.label}</td><td>${s.note}</td><td>${sizePrice(s.id)}</td></tr>`).join("")}</tbody>`;

// ---------- reactions & spoilers ----------
document.addEventListener("click", (e) => {
  const r = e.target.closest("[data-r]");
  if (r) {
    const on = r.getAttribute("aria-pressed") !== "true", n = r.querySelector("span");
    r.setAttribute("aria-pressed", on); n.textContent = +n.textContent + (on ? 1 : -1);
    if (on && !reduced) r.animate([{ transform: "scale(1.25)" }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.3,1.6,.5,1)" });
  }
  const sp = e.target.closest(".spoiler:not(.open)");
  if (sp) openSpoiler(sp);
});
function openSpoiler(sp) { sp.classList.add("open"); sp.removeAttribute("role"); sp.removeAttribute("aria-label"); sp.removeAttribute("tabindex"); }
document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".spoiler:not(.open)")) { e.preventDefault(); openSpoiler(e.target); } });

// ================= STORIES VIEWER =================
const dlg = $("[data-story]"), img = $("[data-s-img]"), bars = $("[data-bars]");
const DURATION = 5000;
let cur = 0, heldAt = 0;
function showStory(i) {
  cur = i;
  const w = WORKS[i], m = MASTERS[w.master], group = WORKS.filter((x) => x.master === w.master), pos = group.indexOf(w);
  bars.innerHTML = group.map((_, k) => `<span class="${k < pos ? "done" : k === pos ? "on" : ""}"><i></i></span>`).join("");
  bars.style.setProperty("--dur", DURATION + "ms");
  $("[data-s-ava]").outerHTML = ava(w.master).replace('class="sava"', 'class="sava" data-s-ava');
  $("[data-s-name]").textContent = m.name;
  $("[data-s-ago]").textContent = w.ago;
  $("[data-s-style]").textContent = "#" + m.style;
  $("[data-s-cap]").textContent = `${w.title} · ${w.place}, ${w.size}`;
  img.src = `img/work-${w.id}.webp`;
  img.alt = `${w.title}: ${m.style}, мастер ${m.name}`;
  $("[data-story-bg]").style.backgroundImage = `url(img/work-${w.id}-t.webp)`;
  if (WORKS[i + 1]) new Image().src = `img/work-${WORKS[i + 1].id}.webp`;
  const bar = $(".on i", bars);
  if (!reduced) bar.addEventListener("animationend", () => step(1), { once: true });
}
function step(d) {
  const n = cur + d;
  if (n < 0) return;
  if (n >= WORKS.length) return dlg.close();
  showStory(n);
}
function openStory(i) { showStory(i); dlg.showModal(); document.documentElement.classList.add("lock"); }
dlg.addEventListener("close", () => { document.documentElement.classList.remove("lock"); bars.innerHTML = ""; });
document.addEventListener("click", (e) => { const o = e.target.closest("[data-open]"); if (o) openStory(+o.dataset.open); });
$("[data-s-close]").addEventListener("click", () => dlg.close());
$("[data-s-prev]").addEventListener("click", () => { if (performance.now() - heldAt < 260) step(-1); });
$("[data-s-next]").addEventListener("click", () => { if (performance.now() - heldAt < 260) step(1); });
dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
// Hold to pause; swipe left/right to change, swipe down to close.
let touch = null;
const frame = $(".story__frame", dlg);
frame.addEventListener("pointerdown", (e) => { if (e.target.closest(".btn, .story__x")) return; heldAt = performance.now(); dlg.classList.add("paused"); touch = { x: e.clientX, y: e.clientY }; });
const release = (e) => {
  dlg.classList.remove("paused");
  if (!touch) return;
  const dx = e.clientX - touch.x, dy = e.clientY - touch.y; touch = null;
  if (e.pointerType !== "mouse" && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { heldAt = performance.now(); step(dx < 0 ? 1 : -1); }
  else if (e.pointerType !== "mouse" && dy > 90) dlg.close();
};
frame.addEventListener("pointerup", release);
frame.addEventListener("pointercancel", release);
$("[data-s-want]").addEventListener("click", () => {
  const w = WORKS[cur];
  dlg.close();
  startBot({ master: w.master, idea: `Как «${w.title}» из сторис, но под меня` });
});

// ================= BOOKING BOT =================
const chat = $("[data-chat]"), input = $("[data-input]"), typing = $("[data-typing]");
let st = {};
const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
function bubble(html, who = "bot") {
  const el = document.createElement("div");
  el.className = `msg msg--${who}`;
  el.innerHTML = `${html}<time class="mono">${new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</time>`;
  chat.append(el);
  if (!reduced) el.animate([{ opacity: 0, transform: `translateY(8px) scale(.98)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)" });
  return el;
}
async function bot(html, quick) {
  input.innerHTML = "";
  if (!quick && !reduced) {
    typing.textContent = "печатает…";
    const dots = bubble('<span class="dots"><i></i><i></i><i></i></span>');
    await wait(650);
    dots.remove();
    typing.textContent = "бот";
  }
  bubble(html);
}
const me = (html) => bubble(html, "me");
let ready = false; // no auto-scrolling until the visitor touches the bot
const keep = () => { if (!ready) return; const r = input.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 60) input.scrollIntoView({ block: "end", behavior: reduced ? "auto" : "smooth" }); };
function buttons(list, onPick, cls = "") {
  input.innerHTML = `<div class="kb kb--bot ${cls}">${list.map((b, i) => `<button type="button" class="kb__btn" data-i="${i}">${b.label}</button>`).join("")}</div>`;
  input.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => onPick(list[+b.dataset.i])));
  keep();
}

async function askMaster(quick) {
  await bot("Йо 👋 Кому доверишь свою кожу?", quick);
  buttons([...Object.entries(MASTERS).map(([id, m]) => ({ id, label: `${m.name} · #${m.style}` })), { id: null, label: "Без разницы, подберите" }], async (b) => {
    ready = true;
    me(esc(b.label));
    st.master = b.id ?? Object.keys(MASTERS).sort((a, c) => freeDates(a, now)[0] - freeDates(c, now)[0])[0];
    if (!b.id) await bot(`Окей, тогда к ${MASTERS[st.master].dat} — ближайшее окно у ${st.master === "tim" ? "него" : "неё"} 🙌`);
    askIdea();
  });
}
async function askIdea() {
  await bot(`Опиши идею в паре слов. Можно прикрепить референс — картинку, скрин, фотку 📎<br><span class="mono hint">в демо файл никуда не отправляется</span>`);
  input.innerHTML = `<form class="idea" data-idea novalidate>
    <textarea name="idea" rows="2" maxlength="300" placeholder="например: ветка оливы вдоль рёбер, тонко">${esc(st.idea ?? "")}</textarea>
    <div class="idea__row">
      <label class="file mono"><input type="file" name="ref" accept="image/*"><span>📎 референс</span></label>
      <span class="file__name mono" data-fname></span>
      <button class="btn btn--neon btn--sm" type="submit">Отправить</button>
    </div>
    <p class="err mono" data-err></p></form>`;
  const f = $("[data-idea]");
  f.ref.addEventListener("change", () => {
    const file = f.ref.files[0];
    if (st.refUrl) URL.revokeObjectURL(st.refUrl);
    st.refUrl = file ? URL.createObjectURL(file) : null;
    $("[data-fname]").textContent = file ? file.name : "";
  });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = f.idea.value.trim();
    if (text.length < 3 && !st.refUrl) { $("[data-err]").textContent = "напиши хоть пару слов или прикрепи картинку"; f.idea.focus(); return; }
    st.idea = text;
    me(`${text ? esc(text) : "<i>без текста</i>"}${st.refUrl ? `<img class="msg__img" src="${st.refUrl}" alt="Референс">` : ""}`);
    askSize();
  });
  keep();
}
async function askSize() {
  await bot("Какой размер примерно?");
  buttons(SIZES.map((s) => ({ id: s.id, range: s.label, label: `${s.id} · ${s.label} · ${sizePrice(s.id)}` })), (s) => { st.size = s.id; me(`${s.id} · ${s.range}`); askPlace(); }, "kb--col");
}
async function askPlace() {
  await bot("А куда бьём?");
  buttons(PLACES.map((p) => ({ label: p })), (p) => { st.place = p.label; me(esc(p.label)); askDate(); });
}
async function askDate() {
  const dates = freeDates(st.master, now);
  await bot(`Свободные даты у ${MASTERS[st.master].gen}:`);
  buttons([...dates.map((d) => ({ d, label: dayLabel(d) })), { d: null, label: "другая дата — обсудим" }], (b) => { st.date = b.d ? dayLabel(b.d) : "обсудим отдельно"; me(esc(b.label)); askContact(); });
}
async function askContact() {
  await bot("Последнее: как к тебе обращаться и куда написать?");
  input.innerHTML = `<form class="contact" data-contact novalidate>
    <input name="name" autocomplete="given-name" placeholder="имя">
    <input name="contact" autocomplete="tel" placeholder="телефон или @ник в Telegram">
    <button class="btn btn--neon btn--sm" type="submit">Записаться</button>
    <p class="err mono" data-err></p></form>`;
  const f = $("[data-contact]");
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const c = f.contact.value.trim(), digits = c.replace(/\D/g, "");
    const okContact = /^@[a-z0-9_]{4,32}$/i.test(c) || (/^[\d\s()+-]+$/.test(c) && digits.length >= 10 && digits.length <= 12);
    const bad = f.name.value.trim().length < 2 ? [f.name, "как тебя зовут?"] : !okContact ? [f.contact, "нужен телефон или @ник"] : null;
    $$("input", f).forEach((i) => i.removeAttribute("aria-invalid"));
    if (bad) { bad[0].setAttribute("aria-invalid", "true"); $("[data-err]").textContent = bad[1]; bad[0].focus(); return; }
    st.name = f.name.value.trim();
    me(`${esc(st.name)} · ${esc(c)}`);
    finish();
  });
  keep();
}
async function finish() {
  const m = MASTERS[st.master];
  await bot(`Заявка отправлена ✅<br>${m.short} напишет тебе в течение дня — обсудите эскиз и цену.
    <ul class="sum mono"><li>мастер: ${m.name}</li><li>идея: ${esc(st.idea || "по референсу")}</li><li>размер: ${st.size}, ${esc(st.place)}</li><li>дата: ${esc(st.date)}</li></ul>
    <span class="mono hint">это демо — никто не напишет 🙃</span>`);
  buttons([{ label: "Записаться ещё раз" }], () => startBot({}));
}
function startBot(pre, quick = false) {
  st = { ...pre };
  ready = !quick;
  chat.innerHTML = "";
  const intro = bubble("Это бот записи. Пара вопросов — и мастер свяжется с тобой.");
  intro.classList.add("msg--intro");
  if (st.master) {
    me(`${MASTERS[st.master].name} · #${MASTERS[st.master].style}`);
    $("#book").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    askIdea();
  } else askMaster(quick);
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-book-master]"); if (b) startBot({ master: b.dataset.bookMaster }); });
$("[data-reset]").addEventListener("click", () => startBot({}));

startBot({}, true); // first greeting without the typing pause so nothing moves before the visitor gets here

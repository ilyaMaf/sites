// Tour engine shared by both artist sites (identical copy in artist-1 and artist-2).
// The page supplies the markup; site.js supplies data and the art (cover, visualizer, map dots).
import { schedule, nextShow, countdown, nearest, CITIES, fitMap, dots, addItem, setQty, totals, rub } from "./core.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const MON_S = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const WD = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
const STATUS = { few: "мало билетов", soldout: "sold out", new: "новая дата" };
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Show time in the city's own clock.
const local = (s) => { const d = new Date(s.start.getTime() + s.tz * 3600e3); return { day: d.getUTCDate(), mon: d.getUTCMonth(), wd: d.getUTCDay() }; };
const dateLong = (s) => { const l = local(s); return `${l.day} ${MON[l.mon]}, ${WD[l.wd]}, 20:00`; };
const dateShort = (s) => { const l = local(s); return `${l.day} ${MON[l.mon]}`; };
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

export function start(site) {
  const shows = schedule(site.stops);
  let mine = null; // { show, km, from }

  // ---- dialogs ----------------------------------------------------------
  const open = (id) => { const d = $(id); d.showModal(); return d; };
  for (const d of $$("dialog")) {
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  }

  // ---- dates list --------------------------------------------------------
  const list = $("[data-dates]");
  function badge(s) {
    if (s.past) return `<span class="badge badge--past">прошёл</span>`;
    if (s.live) return `<span class="badge badge--live">идёт сейчас</span>`;
    return s.status ? `<span class="badge badge--${s.status}">${STATUS[s.status]}</span>` : "";
  }
  function acts(s) {
    if (s.past) return "";
    return `<button class="btn btn--sm" type="button" data-tickets="${s.i}">${s.status === "soldout" ? "Лист ожидания" : "Билеты"}</button>
      <button class="btn btn--ghost btn--sm" type="button" data-remind="${s.i}">Напомнить</button>`;
  }
  function renderDates() {
    const before = new Map($$(".show", list).map((el) => [el.dataset.i, el.getBoundingClientRect().top]));
    const up = shows.filter((s) => !s.past), past = shows.filter((s) => s.past);
    const order = mine ? [mine.show, ...up.filter((s) => s !== mine.show), ...past] : [...up, ...past];
    list.innerHTML = order.map((s) => {
      const l = local(s), isMine = mine?.show === s;
      return `<li class="show${s.past ? " past" : ""}${isMine ? " mine" : ""}${s.status ? " st-" + s.status : ""}" data-i="${s.i}">
        ${isMine ? `<p class="show__mine">Ближайший к вам · ${mine.km ? mine.km.toLocaleString("ru-RU") + " км" : "ваш город"}</p>` : ""}
        <time class="show__date" datetime="${s.start.toISOString()}"><b>${l.day}</b><span>${MON_S[l.mon]}</span><small>${WD[l.wd]}</small></time>
        <div class="show__place"><strong>${s.city}</strong><span>${s.venue}</span></div>
        <div class="show__badge">${badge(s)}</div>
        <div class="show__acts">${acts(s)}</div></li>`;
    }).join("");
    // FLIP: rows glide to their new places, the chosen one rises to the top.
    if (reduced) return;
    for (const el of $$(".show", list)) {
      const was = before.get(el.dataset.i);
      if (was == null) continue;
      const dy = was - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 1) el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tickets]"), r = e.target.closest("[data-remind]");
    if (t) tickets(shows[t.dataset.tickets]);
    if (r) remind(r.dataset.remind === "" ? target() : shows[r.dataset.remind]);
  });

  // ---- countdown -----------------------------------------------------------
  // site.digits draws numbers its own way (pixel squares on artist-2); only touch the DOM when a value changes.
  const put = (el, v) => { if (el.dataset.v === v) return; el.dataset.v = v; site.digits ? site.digits(el, v) : (el.textContent = v); };
  const target = () => (mine?.show && !mine.show.past ? mine.show : nextShow(shows));
  function tick() {
    const s = target();
    if (!s) { $("[data-cd-label]").textContent = "Тур завершён. Спасибо, что были с нами"; return; }
    const c = countdown(s.start);
    for (const k of "dhms") put($(`[data-cd-${k}]`), String(c[k]).padStart(2, "0"));
    $("[data-cd-label]").textContent = (s.live ? "Идёт сейчас · " : mine?.show === s ? "Ваш концерт · " : "Ближайший концерт · ") + `${s.city}, ${dateShort(s)}`;
  }
  tick();
  setInterval(tick, 1000);

  // ---- nearest to you ------------------------------------------------------
  const sel = $("[data-city]"), out = $("[data-near-out]");
  sel.innerHTML = `<option value="">Выберите город</option>` + Object.keys(CITIES).sort((a, b) => a.localeCompare(b, "ru")).map((c) => `<option>${c}</option>`).join("");
  function setMine(at, from, scroll = true) {
    const n = nearest(shows, CITIES, at);
    if (!n) { out.textContent = "Все концерты тура уже прошли."; return; }
    mine = { ...n, from };
    const s = n.show;
    out.innerHTML = `${from === "geo" ? "По геолокации" : from} → <b>${s.city}</b>, ${dateShort(s)}${n.km > 30 ? `, ${n.km.toLocaleString("ru-RU")} км от вас` : ""}. ${s.status === "soldout" ? "Билеты закончились, но можно встать в лист ожидания." : "Дата поднята наверх списка."}`;
    renderDates(); tick(); map.select(s.i, false);
    if (scroll) $("#dates").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }
  sel.addEventListener("change", () => {
    if (!sel.value) return;
    store.set(site.key + "-city", sel.value);
    setMine(CITIES[sel.value], sel.value);
  });
  $("[data-geo]").addEventListener("click", () => {
    if (!navigator.geolocation) { out.textContent = "Браузер не умеет определять местоположение, выберите город из списка."; return; }
    out.textContent = "Спрашиваем браузер…";
    navigator.geolocation.getCurrentPosition(
      (p) => { sel.value = ""; setMine({ lat: p.coords.latitude, lon: p.coords.longitude }, "geo"); },
      () => { out.textContent = "Доступ к геолокации не дали, выберите город из списка."; },
      { timeout: 10000, maximumAge: 600000 },
    );
  });

  // ---- map -----------------------------------------------------------------
  const map = buildMap(site, shows);

  // ---- tickets / remind ----------------------------------------------------
  function tickets(s) {
    if (s.status === "soldout") return remind(s, true);
    const d = $("#tickets");
    $("[data-t-show]", d).textContent = `${s.city} · ${s.venue} · ${dateLong(s)}`;
    const tiers = site.tiers;
    $("[data-t-tiers]", d).innerHTML = tiers.map((t, k) => `<label class="tier"><input type="radio" name="tier" value="${k}"${k ? "" : " checked"}><span><b>${t.name}</b><small>${t.note}</small></span><em>${rub(t.price)}</em></label>`).join("");
    const qty = $("[data-t-qty]", d), sum = () => { $("[data-t-sum]", d).textContent = rub(tiers[$("input[name=tier]:checked", d).value].price * +qty.value); };
    qty.value = 1; sum();
    d.oninput = sum;
    $("[data-t-step]", d).onclick = (e) => { const b = e.target.closest("button"); if (b) { qty.value = Math.max(1, Math.min(6, +qty.value + +b.dataset.d)); sum(); } };
    d.classList.remove("done");
    $("[data-t-pay]", d).onclick = () => d.classList.add("done");
    open("#tickets");
  }
  function remind(s, waitlist = false) {
    if (!s) return;
    const d = $("#remind");
    $("[data-r-title]", d).textContent = waitlist ? "Лист ожидания" : "Напомнить о концерте";
    $("[data-r-show]", d).textContent = `${s.city} · ${s.venue} · ${dateLong(s)}`;
    $("[data-r-lead]", d).textContent = waitlist
      ? "Билеты закончились. Если кто-то сдаст билет или появится доп. концерт, бот напишет первым."
      : "Подпишитесь на бота тура в Telegram, он напишет перед концертом.";
    d.classList.remove("done");
    $("[data-r-go]", d).onclick = () => {
      $("[data-r-when]", d).textContent = waitlist ? "как только появятся билеты" : $("input[name=when]:checked", d).value;
      d.classList.add("done");
    };
    open("#remind");
  }

  // ---- player --------------------------------------------------------------
  const audio = player(site);

  // ---- merch + cart --------------------------------------------------------
  merch(site);

  // ---- cover + reveal ------------------------------------------------------
  site.cover?.($("[data-cover]"), audio);
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { rootMargin: "0px 0px -10% 0px" });
  $$(".rv").forEach((el) => io.observe(el));

  renderDates();
  const saved = store.get(site.key + "-city");
  if (saved && CITIES[saved]) { sel.value = saved; setMine(CITIES[saved], saved, false); }
  return { shows, audio, map };
}

// ---------------------------------------------------------------------------
function buildMap(site, shows) {
  const W = 1000, cfg = site.map, box = $("[data-map]"), card = $("[data-map-card]");
  const m = fitMap(W), H = Math.ceil(m.h) + 10;
  const r = cfg.r, d = dots(m, W, cfg.step);
  const land = cfg.dot === "square"
    ? d.map(([x, y]) => `M${(x - r).toFixed(1)} ${(y - r).toFixed(1)}h${2 * r}v${2 * r}h${-2 * r}z`).join("")
    : d.map(([x, y]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join("");
  // One point per city, in tour order (a second date in the same city reuses its point).
  const pts = shows.map((s) => m.fit([CITIES[s.city].lon, CITIES[s.city].lat]));
  const seq = shows.filter((s, k) => shows.findIndex((o) => o.city === s.city) === k);
  const seqPts = seq.map((s) => pts[s.i]);
  const segLen = seqPts.map((p, k) => (k ? Math.hypot(p[0] - seqPts[k - 1][0], p[1] - seqPts[k - 1][1]) : 0));
  const total = segLen.reduce((a, b) => a + b, 0);
  const at = segLen.map((_, k) => segLen.slice(0, k + 1).reduce((a, b) => a + b, 0) / total);
  const mark = cfg.dot === "square" ? (x, y, s) => `<rect class="pt" x="${x - s}" y="${y - s}" width="${2 * s}" height="${2 * s}"/>` : (x, y, s) => `<circle class="pt" cx="${x}" cy="${y}" r="${s}"/>`;
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Карта тура: ${seq.length} городов">
    <path class="land" d="${land}"/>
    <polyline class="route" points="${seqPts.map((p) => p.join(",")).join(" ")}" pathLength="1"/>
    ${seq.map((s) => { const [x, y] = pts[s.i], lab = cfg.labels?.[s.city] ?? "r";
      const [tx, ty, anchor] = lab === "l" ? [x - 12, y + 4, "end"] : lab === "t" ? [x, y - 12, "middle"] : lab === "b" ? [x, y + 20, "middle"] : [x + 12, y + 4, "start"];
      return `<g class="city${s.past ? " was" : ""}" data-city="${s.city}" tabindex="0" role="button" aria-label="${s.city}">
        ${cfg.dot === "square" ? `<rect class="halo" x="${x - 14}" y="${y - 14}" width="28" height="28"/>` : `<circle class="halo" cx="${x}" cy="${y}" r="16"/>`}${mark(x, y, cfg.city)}<text x="${tx}" y="${ty}" text-anchor="${anchor}">${s.city}</text></g>`; }).join("")}
  </svg>`;
  const svg = $("svg", box), route = $(".route", svg);
  route.style.strokeDashoffset = 1;

  let cur = null;
  function select(i, focusCard = true) {
    const s = shows[i];
    cur = i;
    $$(".city", svg).forEach((g) => g.classList.toggle("sel", g.dataset.city === s.city));
    // Both dates of a city are listed in the card when there are two.
    const same = shows.filter((o) => o.city === s.city);
    card.innerHTML = `<button class="map-card__x" type="button" data-x aria-label="Закрыть">×</button>
      <p class="map-card__n">${String(seq.findIndex((o) => o.city === s.city) + 1).padStart(2, "0")} / ${String(seq.length).padStart(2, "0")}</p>
      <h3>${s.city}</h3>
      ${same.map((o) => `<div class="map-card__row${o.past ? " past" : ""}"><p>${dateLong(o)}</p><p class="map-card__venue">${o.venue}</p>
        ${o.past ? `<span class="badge badge--past">прошёл</span>` : o.status ? `<span class="badge badge--${o.status}">${STATUS[o.status]}</span>` : ""}
        ${o.past ? "" : `<div class="map-card__acts"><button class="btn btn--sm" type="button" data-tickets="${o.i}">${o.status === "soldout" ? "Лист ожидания" : "Билеты"}</button><button class="btn btn--ghost btn--sm" type="button" data-remind="${o.i}">Напомнить</button></div>`}</div>`).join("")}`;
    card.hidden = false;
    card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
    if (focusCard && matchMedia("(max-width: 760px)").matches) card.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }
  card.addEventListener("click", (e) => { if (e.target.closest("[data-x]")) { card.hidden = true; $$(".city", svg).forEach((g) => g.classList.remove("sel")); } });

  // Taps land on the nearest city within reach: points in European Russia are too close for 44px targets.
  svg.addEventListener("click", (e) => {
    const rect = svg.getBoundingClientRect(), k = W / rect.width;
    const x = (e.clientX - rect.left) * k, y = (e.clientY - rect.top) * k;
    let best = null, bd = 30 * k;
    for (const s of seq) { const p = pts[s.i], dd = Math.hypot(p[0] - x, p[1] - y); if (dd < bd) { bd = dd; best = s; } }
    if (best) select(nextOf(best.city));
  });
  svg.addEventListener("keydown", (e) => {
    const g = e.target.closest(".city");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(nextOf(g.dataset.city)); }
  });
  // For a city with two dates, open on the upcoming one.
  const nextOf = (city) => (shows.find((s) => s.city === city && !s.past) ?? shows.find((s) => s.city === city)).i;

  // Light the tour up in order when the map scrolls into view.
  let played = false;
  const run = () => {
    if (played) return; played = true;
    const gs = $$(".city", svg), step = reduced ? 0 : 260;
    seq.forEach((s, k) => setTimeout(() => {
      gs[k].classList.add("lit");
      route.style.strokeDashoffset = 1 - at[k];
      if (k === seq.length - 1 && cur == null) select(nextShow(shows)?.i ?? s.i, false);
    }, 400 + k * step));
  };
  // Observe the tall section, not the svg: see memory note on IntersectionObserver traps.
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: 0.3 }).observe($("#map"));
  return { select, run };
}

// ---------------------------------------------------------------------------
// Web Audio synth: every demo track is generated in the browser, nothing is downloaded.
function player(site) {
  const A = { ctx: null, k: 0, playing: false, level: 0, t0: 0, step: 0, bus: null };
  const tracks = site.tracks;
  const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const ol = $("[data-tracks]");
  ol.innerHTML = tracks.map((t, k) => `<li><button type="button" data-track="${k}"><span class="tr__n">${String(k + 1).padStart(2, "0")}</span><span class="tr__t">${t.title}</span><span class="tr__d">${fmt(t.dur)}</span></button></li>`).join("");

  let noise, analyser, freq, wave, delay;
  function ensure() {
    if (A.ctx) return;
    const ctx = (A.ctx = new AudioContext());
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const ch = noise.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    const comp = ctx.createDynamicsCompressor(), master = ctx.createGain();
    master.gain.value = 0.7;
    analyser = ctx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = 0.78;
    freq = new Uint8Array(analyser.frequencyBinCount); wave = new Uint8Array(analyser.fftSize);
    A.master = master;
    master.connect(comp).connect(analyser).connect(ctx.destination);
    delay = ctx.createDelay(1); const fb = ctx.createGain(), wet = ctx.createGain();
    fb.gain.value = 0.35; wet.gain.value = 0.3;
    delay.connect(fb).connect(delay); delay.connect(wet).connect(master);
  }
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

  function hit(v, t, sym, out) {
    const ctx = A.ctx, g = ctx.createGain();
    g.connect(out);
    if (v.send) { const s = ctx.createGain(); s.gain.value = v.send; g.connect(s).connect(delay); }
    const vol = (v.gain ?? 1) * (sym === "X" || sym === "o" ? 1.25 : 1);
    if (v.type === "kick") {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(v.from ?? 150, t); o.frequency.exponentialRampToValueAtTime(v.to ?? 42, t + 0.11);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + (v.dec ?? 0.32));
      o.connect(g); o.start(t); o.stop(t + 0.4);
    } else if (v.type === "noise") {
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
      src.buffer = noise; f.type = v.filter ?? "highpass"; f.frequency.value = v.freq ?? 7000; f.Q.value = v.q ?? 0.7;
      const dec = sym === "o" ? (v.open ?? 0.22) : (v.dec ?? 0.04);
      g.gain.setValueAtTime(vol * 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + dec);
      src.connect(f).connect(g); src.start(t, Math.random() * 0.5); src.stop(t + dec + 0.02);
    } else {
      // tone: sym is a semitone number or an array (chord)
      const notes = Array.isArray(sym) ? sym : [sym], dec = v.dec ?? 0.2, att = v.att ?? 0.004;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass"; f.Q.value = v.q ?? 1;
      f.frequency.setValueAtTime((v.cutoff ?? 2000) * (v.env ?? 3), t);
      f.frequency.exponentialRampToValueAtTime(v.cutoff ?? 2000, t + dec * 0.6);
      f.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.22 / Math.sqrt(notes.length), t + att);
      g.gain.exponentialRampToValueAtTime(0.001, t + att + dec);
      for (const n of notes) for (const det of v.detune ? [-v.detune, v.detune] : [0]) {
        const o = ctx.createOscillator();
        o.type = v.wave ?? "sawtooth"; o.frequency.value = hz(site.root + (v.oct ?? 0) * 12 + n + (v.key ?? 0)); o.detune.value = det;
        o.connect(f); o.start(t); o.stop(t + att + dec + 0.05);
      }
    }
  }

  // pattern: string ("x.x.") for drums, array (numbers / chords / null) for tones
  function stepAt(tr, n, t) {
    for (const v of tr.voices) {
      const p = v.p, sym = p[n % p.length];
      if (sym != null && sym !== "." && sym !== " ") hit(v, t, sym, A.bus);
    }
  }
  const stepDur = (tr) => 60 / tr.bpm / 4;
  function pump() {
    const tr = tracks[A.k], sd = stepDur(tr), ctx = A.ctx;
    while (A.t0 + A.step * sd < ctx.currentTime + 0.15) {
      if (A.step * sd >= tr.dur) return load((A.k + 1) % tracks.length, 0, true);
      const swing = A.step % 2 ? (tr.swing ?? 0) * sd : 0;
      stepAt(tr, A.step, A.t0 + A.step * sd + swing);
      A.step++;
    }
  }
  function load(k, from = 0, autoplay = A.playing) {
    ensure();
    const ctx = A.ctx;
    if (A.bus) { const old = A.bus; old.gain.setTargetAtTime(0, ctx.currentTime, 0.03); setTimeout(() => old.disconnect(), 400); }
    A.bus = ctx.createGain(); A.bus.connect(A.master);
    A.k = k; A.t0 = ctx.currentTime - from; A.step = Math.ceil(from / stepDur(tracks[k]));
    ui();
    if (autoplay) play(); else pause();
  }
  function play() {
    ensure();
    if (!A.bus) return load(A.k, 0, true);
    A.ctx.resume(); A.playing = true;
    clearInterval(A.timer); A.timer = setInterval(pump, 25); pump();
    document.body.classList.add("has-audio", "is-playing");
    ui();
  }
  function pause() {
    A.playing = false; clearInterval(A.timer);
    A.ctx?.suspend();
    document.body.classList.remove("is-playing");
    ui();
  }
  const pos = () => (A.ctx ? Math.max(0, A.ctx.currentTime - A.t0) : 0);

  function ui() {
    const tr = tracks[A.k];
    $$("[data-track]").forEach((b) => b.classList.toggle("on", +b.dataset.track === A.k));
    $$("[data-np]").forEach((el) => (el.textContent = tr.title));
    $$("[data-play]").forEach((b) => { b.setAttribute("aria-label", A.playing ? "Пауза" : "Слушать"); b.classList.toggle("on", A.playing); });
    $$("[data-dur]").forEach((el) => (el.textContent = fmt(tr.dur)));
  }
  ol.addEventListener("click", (e) => { const b = e.target.closest("[data-track]"); if (b) load(+b.dataset.track, 0, true); });
  $$("[data-play]").forEach((b) => b.addEventListener("click", () => (A.playing ? pause() : play())));
  $$("[data-next]").forEach((b) => b.addEventListener("click", () => load((A.k + 1) % tracks.length)));
  $$("[data-prev]").forEach((b) => b.addEventListener("click", () => load(pos() > 3 ? A.k : (A.k - 1 + tracks.length) % tracks.length)));
  const seek = $("[data-seek]");
  seek.addEventListener("input", () => load(A.k, (seek.value / 1000) * tracks[A.k].dur));
  ui();

  // Visualizer + level for the page background.
  const canvases = $$("[data-viz]");
  const root = document.documentElement;
  let lastLvl = -1;
  (function frame() {
    requestAnimationFrame(frame);
    const on = A.playing && analyser;
    if (on) { analyser.getByteFrequencyData(freq); analyser.getByteTimeDomainData(wave); }
    let lv = 0;
    if (on) { for (let i = 1; i < 7; i++) lv += freq[i]; lv = Math.max(0, lv / 6 / 255 - 0.35) / 0.65; }
    A.level += (lv - A.level) * (lv > A.level ? 0.5 : 0.12);
    if (Math.abs(A.level - lastLvl) > 0.01) { root.style.setProperty("--lvl", A.level.toFixed(3)); lastLvl = A.level; }
    for (const c of canvases) {
      const r = c.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      site.viz(c.getContext("2d"), { freq: on ? freq : null, wave: on ? wave : null, w, h, level: A.level, t: performance.now() / 1000, mini: c.hasAttribute("data-mini") });
    }
    if (A.ctx && A.bus) {
      const p = Math.min(1, pos() / tracks[A.k].dur);
      if (document.activeElement !== seek) seek.value = Math.round(p * 1000);
      $$("[data-pos]").forEach((el) => (el.textContent = fmt(pos())));
      root.style.setProperty("--prog", p.toFixed(4));
    }
  })();
  return A;
}

// ---------------------------------------------------------------------------
function merch(site) {
  const cat = site.merch, KEY = site.key + "-cart", FREE = site.freeShipping;
  let items = [];
  try { items = (JSON.parse(localStorage.getItem(KEY)) ?? []).filter((x) => cat.some((p) => p.id === x.id)); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} };
  const byId = (id) => cat.find((p) => p.id === id);
  const sizeName = (s) => (s ? `размер ${s}` : "один размер");

  $("[data-merch]").innerHTML = cat.map((p) => `<li class="item rv">
    <button class="item__btn" type="button" data-product="${p.id}" aria-label="${p.name}, ${rub(p.price)}">
      <span class="item__art">${p.art}</span>
      ${p.tag ? `<span class="item__tag">${p.tag}</span>` : ""}
      <span class="item__name">${p.name}</span><span class="item__price">${rub(p.price)}</span>
    </button></li>`).join("");

  const pd = $("#product");
  let pick = null;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-product]");
    if (!b) return;
    const p = byId(b.dataset.product), sizes = Object.keys(p.stock);
    pick = sizes.find((s) => p.stock[s] > 0);
    $("[data-p-art]", pd).innerHTML = p.art;
    $("[data-p-name]", pd).textContent = p.name;
    $("[data-p-desc]", pd).textContent = p.desc;
    $("[data-p-price]", pd).textContent = rub(p.price);
    const hasSizes = sizes[0] !== "one";
    $("[data-p-sizes]", pd).innerHTML = hasSizes ? sizes.map((s) => `<label class="size"><input type="radio" name="size" value="${s}"${s === pick ? " checked" : ""}${p.stock[s] ? "" : " disabled"}><span>${s}</span></label>`).join("") : "";
    $("[data-p-sizes]", pd).hidden = !hasSizes;
    const hint = () => { const n = p.stock[pick]; $("[data-p-stock]", pd).textContent = n ? (n <= 3 ? `Осталось ${n} шт.` : "В наличии") : "Нет в наличии"; };
    hint();
    pd.oninput = (ev) => { if (ev.target.name === "size") { pick = ev.target.value; hint(); } };
    $("[data-p-add]", pd).onclick = () => {
      items = addItem(items, cat, p.id, hasSizes ? pick : null);
      save(); render(); pd.close(); openCart();
      $$("[data-cart-count]").forEach((el) => el.animate?.([{ transform: "scale(1.6)" }, { transform: "none" }], { duration: 400, easing: "cubic-bezier(.3,1.6,.5,1)" }));
    };
    pd.showModal();
  });

  const cd = $("#cart");
  const openCart = () => { cd.classList.remove("done"); render(); cd.showModal(); };
  $$("[data-cart-open]").forEach((b) => b.addEventListener("click", openCart));
  function render() {
    const t = totals(items, cat);
    $$("[data-cart-count]").forEach((el) => { el.textContent = t.count; el.hidden = !t.count; });
    $("[data-cart-items]", cd).innerHTML = items.length
      ? items.map((x) => { const p = byId(x.id), max = p.stock[x.size ?? "one"];
          return `<li class="ci"><span class="ci__art">${p.art}</span><div class="ci__body"><p class="ci__name">${p.name}</p><p class="ci__meta">${sizeName(x.size)}</p>
            <div class="ci__row"><div class="qty" data-k="${x.id}|${x.size ?? ""}"><button type="button" data-q="-1" aria-label="Меньше">−</button><output>${x.qty}</output><button type="button" data-q="1" aria-label="Больше"${x.qty >= max ? " disabled" : ""}>+</button></div>
            <b>${rub(p.price * x.qty)}</b></div><button class="ci__rm" type="button" data-rm="${x.id}|${x.size ?? ""}">Убрать</button></div></li>`; }).join("")
      : `<li class="ci--empty">Корзина пуста. Загляните в мерч ниже.</li>`;
    $("[data-cart-sum]", cd).textContent = rub(t.sum);
    const left = FREE - t.sum;
    $("[data-ship]", cd).textContent = !t.count ? "" : left > 0 ? `До бесплатной доставки ${rub(left)}` : "Доставка бесплатная";
    cd.style.setProperty("--ship", Math.min(1, t.sum / FREE));
    $("[data-cart-go]", cd).disabled = !t.count;
  }
  cd.addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]"), rm = e.target.closest("[data-rm]");
    const key = (q?.closest("[data-k]")?.dataset.k ?? rm?.dataset.rm)?.split("|");
    if (!key) return;
    const [id, sz] = key, size = sz || null, cur = items.find((x) => x.id === id && x.size === size);
    items = rm ? items.filter((x) => x !== cur) : setQty(items, cat, id, size, cur.qty + +q.dataset.q);
    save(); render();
  });
  $("[data-cart-go]", cd).addEventListener("click", () => cd.classList.add("done"));
  render();
}

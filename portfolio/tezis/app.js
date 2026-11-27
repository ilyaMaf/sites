const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const form = $("[data-form]"), err = $("[data-err]"), done = $("[data-done]");
const f = form.elements;

// "Обсудить" on a service card: prefill the topic and take the visitor to the form.
$$("[data-topic]").forEach((b) => b.addEventListener("click", () => {
  const prefix = `Тема: ${b.dataset.topic}. `;
  if (!f.question.value.startsWith("Тема:")) f.question.value = prefix + f.question.value;
  else f.question.value = f.question.value.replace(/^Тема: [^.]*\. /, prefix);
  $("#ask").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  setTimeout(() => f.name.focus({ preventScroll: true }), reduced ? 0 : 600);
}));

export function validContact(v) {
  v = v.trim();
  if (/^@[a-z0-9_]{4,32}$/i.test(v)) return true;
  const digits = v.replace(/\D/g, "");
  return /^[\d\s()+-]+$/.test(v) && digits.length >= 10 && digits.length <= 12;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = f.question.value.replace(/^Тема: [^.]*\. /, "").trim();
  const bad = f.name.value.trim().length < 2 ? [f.name, "Напишите, как к вам обращаться"]
    : !validContact(f.contact.value) ? [f.contact, "Нужен телефон (10–11 цифр) или Telegram в виде @ник"]
    : q.length < 10 ? [f.question, "Опишите вопрос хотя бы одним предложением"]
    : !f.agree.checked ? [f.agree, "Нужно согласие на обработку данных"] : null;
  $$("input, textarea", form).forEach((i) => i.removeAttribute("aria-invalid"));
  if (bad) { bad[0].setAttribute("aria-invalid", "true"); bad[0].closest("label").after(err); err.textContent = bad[1]; bad[0].focus(); return; }
  err.textContent = "";
  form.reset();
  form.hidden = true; done.hidden = false; done.focus();
});
$("[data-again]").addEventListener("click", () => { done.hidden = true; form.hidden = false; f.name.focus(); });

const policy = $("[data-policy-dialog]");
$("[data-policy]").addEventListener("click", () => policy.showModal());
policy.addEventListener("click", (e) => { if (e.target === policy) policy.close(); });

if (!reduced && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
} else $$(".reveal").forEach((el) => el.classList.add("in"));

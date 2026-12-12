/* ==========================================================
   Tucoding — Landing Page · interacción
   ========================================================== */

// ⚙️ CONFIGURACIÓN DE CONTACTO — reemplazar con los datos reales antes de publicar.
const CONTACT = {
  email: "hola@tucoding.com",        // TODO: email real de Tucoding
  whatsapp: "",                       // TODO: número con código de país, sin "+" ni espacios (ej: "5493810000000"). Si está vacío se usa email.
};

document.documentElement.classList.add("js");

(() => {
  const navbar = document.getElementById("navbar");
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("navToggle");
  const stickyCta = document.getElementById("stickyCta");
  const hero = document.getElementById("top");
  const contact = document.getElementById("contacto");

  /* ---------- Año del footer ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Menú mobile ---------- */
  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
  };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------- Navbar al hacer scroll ---------- */
  const onScroll = () => navbar.classList.toggle("is-scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min((i % 4) * 70, 210)}ms`;
      io.observe(el);
    });

    /* ---------- Link activo en navbar ---------- */
    const links = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
    const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));

    /* ---------- CTA flotante: visible después del hero y oculto en contacto ---------- */
    let heroVisible = true, contactVisible = false;
    const updateSticky = () => stickyCta.classList.toggle("is-visible", !heroVisible && !contactVisible);
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; updateSticky(); }, { threshold: 0.1 }).observe(hero);
    new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; updateSticky(); }, { threshold: 0.05 }).observe(contact);
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Tracking de CTAs (listo para GA4 / GTM) ---------- */
  document.querySelectorAll("[data-cta]").forEach((el) => {
    el.addEventListener("click", () => {
      const payload = { event: "cta_click", cta_id: el.dataset.cta, cta_text: el.textContent.trim() };
      if (Array.isArray(window.dataLayer)) window.dataLayer.push(payload);
    });
  });

  /* ---------- Formulario de contacto ---------- */
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const checks = {
      name: data.name.trim().length > 1,
      email: isEmail(data.email.trim()),
      message: data.message.trim().length > 5,
    };

    let firstInvalid = null;
    Object.entries(checks).forEach(([field, ok]) => {
      const input = form.elements[field];
      input.closest(".field").classList.toggle("is-invalid", !ok);
      input.setAttribute("aria-invalid", String(!ok));
      if (!ok && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      status.textContent = "Revisá los campos marcados para poder contactarte.";
      status.className = "form__status is-error";
      firstInvalid.focus();
      return;
    }

    const text =
      `Hola Tucoding! Soy ${data.name.trim()} (${data.profile}).\n` +
      `Email: ${data.email.trim()}\n\n` +
      `${data.message.trim()}`;

    const url = CONTACT.whatsapp
      ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`
      : `mailto:${CONTACT.email}?subject=${encodeURIComponent("Quiero agendar una llamada — " + data.name.trim())}&body=${encodeURIComponent(text)}`;

    if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: "lead_submit", profile: data.profile });

    status.textContent = CONTACT.whatsapp
      ? "¡Listo! Te abrimos WhatsApp con tu mensaje para enviarlo."
      : "¡Listo! Te abrimos tu correo con el mensaje para enviarlo.";
    status.className = "form__status is-ok";
    window.open(url, CONTACT.whatsapp ? "_blank" : "_self");
    form.reset();
  });

  form.querySelectorAll("input, textarea").forEach((el) =>
    el.addEventListener("input", () => {
      el.closest(".field").classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    })
  );
})();

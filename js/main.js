/* ==========================================================
   Tucoding — Landing Page · interacción
   ========================================================== */

// ⚙️ CONFIGURACIÓN DE CONTACTO — reemplazar con los datos reales antes de publicar.
const CONTACT = {
  email: "hola@tucoding.com",        // TODO: email real de Tucoding
  whatsapp: "",                       // TODO: número con código de país, sin "+" ni espacios (ej: "5493810000000"). Si está vacío se usa email.
};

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

  if ("IntersectionObserver" in window) {
    /* ---------- Link activo en navbar ---------- */
    const links = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
    // Las demos están dentro de "Casos": si hay dos bloques a la vista, gana el link que va después
    const targets = new Map();
    links.forEach((l) => {
      const section = document.querySelector(l.getAttribute("href"));
      if (section) targets.set(section, l);
      if (section && section.matches(".demo")) document.querySelectorAll(".demo").forEach((d) => targets.set(d, l));
    });
    const visible = new Set();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        visible[entry.isIntersecting ? "add" : "delete"](entry.target);
      });
      if (!visible.size) return;
      const shown = [...visible].map((s) => targets.get(s));
      const active = links.filter((l) => shown.includes(l)).pop();
      links.forEach((l) => l.classList.toggle("is-active", l === active));
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach((_, s) => spy.observe(s));

    /* ---------- CTA flotante: visible después del hero y oculto en contacto ---------- */
    let heroVisible = true, contactVisible = false;
    const updateSticky = () => stickyCta.classList.toggle("is-visible", !heroVisible && !contactVisible);
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; updateSticky(); }, { threshold: 0.1 }).observe(hero);
    new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; updateSticky(); }, { threshold: 0.05 }).observe(contact);
  }

  /* ---------- Tracking de CTAs (listo para GA4 / GTM) ---------- */
  document.querySelectorAll("[data-cta]").forEach((el) => {
    el.addEventListener("click", () => {
      const payload = { event: "cta_click", cta_id: el.dataset.cta, cta_text: el.textContent.trim() };
      if (Array.isArray(window.dataLayer)) window.dataLayer.push(payload);
    });
  });

  /* ---------- Demo de LomasFight: se carga recién al abrirla ---------- */
  const demoOpen = document.getElementById("demoOpen");
  demoOpen.addEventListener("click", (e) => {
    // En pantallas chicas, o al abrir en otra pestaña, se usa la página completa
    if (e.ctrlKey || e.metaKey || e.shiftKey || !window.matchMedia("(min-width: 961px)").matches) return;
    e.preventDefault();
    const frame = document.createElement("iframe");
    frame.className = "demo__frame";
    frame.src = demoOpen.href;
    frame.title = "Demo del panel de LomasFight";
    const stage = document.getElementById("demoStage");
    stage.classList.add("is-open");
    stage.replaceChildren(frame);

    // El panel se dibuja a ancho de monitor y se escala para entrar en la columna
    const PANEL_WIDTH = 1536;
    const fit = () => {
      const scale = Math.min(1, stage.clientWidth / PANEL_WIDTH);
      frame.style.width = `${stage.clientWidth / scale}px`;
      frame.style.height = `${stage.clientHeight / scale}px`;
      frame.style.transform = `scale(${scale})`;
    };
    fit();
    new ResizeObserver(fit).observe(stage);

    frame.focus({ preventScroll: true });
    stage.scrollIntoView();
  });

  /* ---------- Video de TrainerOS: corre solo mientras está a la vista ---------- */
  const demoVideo = document.getElementById("demoVideo");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let onScreen = false;
    let stoppedByUser = false; // si lo pausa la persona, no vuelve a arrancar solo
    demoVideo.addEventListener("pause", () => { if (onScreen) stoppedByUser = true; });
    demoVideo.addEventListener("play", () => { stoppedByUser = false; });
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) demoVideo.pause();
      else if (!stoppedByUser) demoVideo.play().catch(() => {});
    }, { threshold: 0.4 }).observe(demoVideo);
  }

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
      document.getElementById(`${field}Error`).hidden = ok;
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
      const error = document.getElementById(`${el.name}Error`);
      if (error) error.hidden = true;
    })
  );

  /* ---------- Equipo: girar la card con toque o teclado (el cursor lo resuelve el CSS) ---------- */
  var members = document.querySelectorAll(".member");
  members.forEach(function (member) {
    member.querySelector(".member__toggle").addEventListener("click", function (e) {
      if (e.pointerType === "mouse") return;
      var flip = !member.classList.contains("is-flipped");
      members.forEach(function (m) {
        var on = m === member && flip;
        m.classList.toggle("is-flipped", on);
        m.querySelector(".member__toggle").setAttribute("aria-pressed", String(on));
      });
    });
  });
})();

(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  let heroVisible = true, cotizaVisible = false, footerVisible = false;
  const sticky = $("#sticky");
  const hero = $("#inicio");
  const footer = $("#footer");

  /* ---------- Imágenes: quitar shimmer al cargar ---------- */
  $$(".imgbox").forEach(box => {
    const img = $("img", box);
    if (!img) return;
    const done = () => box.classList.add("is-loaded");
    if (img.complete && img.naturalWidth > 0) done();
    else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
  });

  /* ---------- Topbar sólida al bajar ---------- */
  const topbar = $("#topbar");
  const onScrollTop = () => topbar.classList.toggle("is-solid", window.scrollY > 24);
  onScrollTop();
  window.addEventListener("scroll", onScrollTop, { passive: true });

  /* ---------- Scroll suave a secciones ---------- */
  function scrollToEl(el, offset = 0) {
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: reduce.matches ? "auto" : "smooth" });
  }
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const id = a.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      if (a.hasAttribute("data-goto-cotiza") || a.hasAttribute("data-preselect") || a.hasAttribute("data-visit")) return;
      e.preventDefault();
      scrollToEl(target, topbar.offsetHeight - 2);
      history.replaceState(null, "", "#" + id);
    });
  });

  /* ---------- Reveal ---------- */
  if ("IntersectionObserver" in window && !reduce.matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".reveal").forEach(el => io.observe(el));
  } else {
    $$(".reveal").forEach(el => el.classList.add("is-in"));
  }

  /* ---------- Spy de navegación ---------- */
  const spies = $$("[data-spy]");
  if ("IntersectionObserver" in window && spies.length) {
    const map = new Map(spies.map(a => [a.dataset.spy, a]));
    const so = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          spies.forEach(a => a.classList.remove("is-active"));
          map.get(en.target.id)?.classList.add("is-active");
        }
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- Galería: carrusel + puntos ---------- */
  const track = $("#gal-track");
  const cards = $$(".gal-card", track);
  const dotsWrap = $("#gal-dots");
  const count = $("#gal-count");
  let galIndex = 0;
  cards.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "dot"; b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "Ir a la foto " + (i + 1) + " de " + cards.length);
    b.setAttribute("aria-selected", i === 0 ? "true" : "false");
    b.addEventListener("click", () => goGal(i));
    dotsWrap.appendChild(b);
  });
  const dots = $$(".dot", dotsWrap);
  function setGal(i) {
    galIndex = i;
    dots.forEach((d, k) => d.setAttribute("aria-selected", k === i ? "true" : "false"));
    count.textContent = (i + 1) + " / " + cards.length;
  }
  function goGal(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    const left = cards[i].offsetLeft - track.offsetLeft - (parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0);
    track.scrollTo({ left, behavior: reduce.matches ? "auto" : "smooth" });
    setGal(i);
  }
  let galTick = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(galTick);
    galTick = requestAnimationFrame(() => {
      const mid = track.scrollLeft + track.clientWidth * 0.4;
      let best = 0, dist = Infinity;
      cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft - track.offsetLeft - track.scrollLeft); if (d < dist) { dist = d; best = i; } });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = cards.length - 1;
      void mid;
      if (best !== galIndex) setGal(best);
    });
  }, { passive: true });
  track.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); goGal(galIndex + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goGal(galIndex - 1); }
  });
  $("#gal-prev")?.addEventListener("click", () => goGal(galIndex - 1));
  $("#gal-next")?.addEventListener("click", () => goGal(galIndex + 1));

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbCap = $("#lb-cap");
  const lbCount = $("#lb-count");
  const photos = [
    { full: "./assets/img/foto-01.webp", w: 1200, alt: "Salón montado para XV años con pista LED, letras iluminadas y columnas LED laterales", cap: "Salón montado para XV años, con columnas LED y letras iluminadas" },
    { full: "./assets/img/foto-02.webp", w: 1200, alt: "Vals de XV años sobre la pista LED de espejo con haces de luz", cap: "Vals de XV años sobre la pista LED de espejo" },
    { full: "./assets/img/foto-03.webp", w: 960, alt: "Pista LED con letras iluminadas y corazón, mesas montadas alrededor", cap: "Letras iluminadas con el nombre, sobre la pista" },
    { full: "./assets/img/foto-04.webp", w: 720, alt: "Coreografía de XV años en la pista de espejo con bailarines y letras iluminadas", cap: "Show de XV años en la pista de espejo" },
    { full: "./assets/img/foto-05-900.webp", w: 900, alt: "Vista amplia del salón en XV años con escenario, banda en vivo y columnas LED azules", cap: "Escenario con banda en vivo y columnas LED azules" }
  ];
  let lbIndex = 0, lbOpener = null;
  function showLb(i, animate = true) {
    lbIndex = (i + photos.length) % photos.length;
    const p = photos[lbIndex];
    const apply = () => {
      lbImg.src = p.full; lbImg.alt = p.alt;
      lbImg.style.maxWidth = window.innerWidth >= 1024 ? Math.min(p.w, 1100) + "px" : "";
      lbCap.textContent = p.cap;
      lbCount.textContent = (lbIndex + 1) + " / " + photos.length;
      requestAnimationFrame(() => lbImg.classList.remove("is-swap"));
    };
    if (animate && !reduce.matches && lbImg.src) {
      lbImg.classList.add("is-swap");
      setTimeout(apply, 180);
    } else apply();
  }
  $$("[data-lightbox]").forEach(btn => btn.addEventListener("click", () => {
    lbOpener = btn;
    showLb(+btn.dataset.lightbox, false);
    document.body.classList.add("lb-open");
    if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
  }));
  function closeLb() {
    const finish = () => { lb.classList.remove("is-closing"); if (typeof lb.close === "function") lb.close(); else lb.removeAttribute("open"); document.body.classList.remove("lb-open"); lbOpener?.focus({ preventScroll: true }); };
    if (reduce.matches) finish();
    else { lb.classList.add("is-closing"); setTimeout(finish, 280); }
  }
  $("#lb-close").addEventListener("click", closeLb);
  lb.addEventListener("cancel", e => { e.preventDefault(); closeLb(); });
  lb.addEventListener("click", e => { if (e.target === lb || e.target.id === "lb-stage") closeLb(); });
  $("#lb-prev").addEventListener("click", () => showLb(lbIndex - 1));
  $("#lb-next").addEventListener("click", () => showLb(lbIndex + 1));
  lb.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); showLb(lbIndex + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); showLb(lbIndex - 1); }
  });
  let touchY = null, touchX = null;
  $("#lb-stage").addEventListener("touchstart", e => { touchY = e.touches[0].clientY; touchX = e.touches[0].clientX; }, { passive: true });
  $("#lb-stage").addEventListener("touchend", e => {
    if (touchY === null) return;
    const dy = e.changedTouches[0].clientY - touchY, dx = e.changedTouches[0].clientX - touchX;
    if (dy > 80 && Math.abs(dy) > Math.abs(dx)) closeLb();
    else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) showLb(lbIndex + (dx < 0 ? 1 : -1));
    touchY = touchX = null;
  }, { passive: true });

  /* ---------- Pestañas "Tu evento" ---------- */
  const tabs = $$("#ev-tabs .tab");
  const tabInd = $("#ev-ind");
  function moveTabInd(t) {
    tabInd.style.setProperty("--x", t.offsetLeft + "px");
    tabInd.style.setProperty("--w", t.offsetWidth + "px");
  }
  function selectTab(t, focus = false) {
    const prev = tabs.findIndex(x => x.getAttribute("aria-selected") === "true");
    const next = tabs.indexOf(t);
    if (prev === next) { if (focus) t.focus(); return; }
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute("aria-selected", on ? "true" : "false");
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute("aria-controls"));
      p.hidden = !on;
      p.classList.remove("is-enter", "is-enter-back", "is-active");
      if (on) { p.classList.add("is-active", next > prev ? "is-enter" : "is-enter-back"); }
    });
    moveTabInd(t);
    t.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce.matches ? "auto" : "smooth" });
    if (focus) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", e => {
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(tabs[n], true); }
    });
  });
  const initTabs = () => moveTabInd(tabs.find(x => x.getAttribute("aria-selected") === "true"));
  initTabs();
  document.fonts?.ready.then(initTabs);
  window.addEventListener("resize", initTabs);

  /* ---------- FAQ acordeón ---------- */
  $$(".faq-q").forEach(btn => btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const open = !item.classList.contains("is-open");
    item.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }));

  /* ================= PRE-CALIFICADOR ================= */
  const KEY = "emperador-cotiza-v1";
  const TYPES = { xv: "XV años", boda: "Boda", social: "Cumpleaños o evento social" };
  const MESES_CORTO = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const MESES_LARGO = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const state = Object.assign({ step: 1, maxStep: 1, type: null, month: null, exact: false, date: "", guests: "", unknown: false, mod: "cot" }, store.get(KEY) || {});
  const save = () => store.set(KEY, state);

  const steps = { 1: $("#cz-step-1"), 2: $("#cz-step-2"), 3: $("#cz-step-3") };
  const viewport = $("#cz-viewport");
  const stepLabel = $("#cz-step-label");
  const segs = $$(".cz-segs span");

  /* Meses: 12 meses a partir del mes actual */
  const monthsWrap = $("#months");
  const now = new Date();
  const monthList = [];
  for (let k = 0; k < 12; k++) {
    const d = new Date(now.getFullYear(), now.getMonth() + k, 1);
    monthList.push({ key: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), label: MESES_CORTO[d.getMonth()] + " " + d.getFullYear(), long: MESES_LARGO[d.getMonth()] + " " + d.getFullYear() });
  }
  if (state.month && !monthList.some(m => m.key === state.month)) state.month = null;
  monthList.forEach(m => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "month"; b.setAttribute("role", "radio");
    b.dataset.month = m.key; b.textContent = m.label;
    b.setAttribute("aria-checked", state.month === m.key && !state.exact ? "true" : "false");
    b.addEventListener("click", () => {
      state.month = m.key; state.exact = false; state.date = "";
      fechaInput.value = "";
      setExact(false);
      syncMonths(); hideErr("err-fecha"); save();
    });
    monthsWrap.appendChild(b);
  });
  function syncMonths() {
    $$(".month", monthsWrap).forEach(b => b.setAttribute("aria-checked", state.month === b.dataset.month && !state.exact ? "true" : "false"));
  }

  /* Fecha exacta */
  const exactToggle = $("#exact-toggle");
  const exactWrap = $("#exact-wrap");
  const fechaInput = $("#fecha");
  const todayISO = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  fechaInput.min = todayISO();
  function setExact(open) {
    exactWrap.classList.toggle("is-open", open);
    exactToggle.setAttribute("aria-expanded", open ? "true" : "false");
    fechaInput.tabIndex = open ? 0 : -1;
  }
  exactToggle.addEventListener("click", () => {
    const open = !exactWrap.classList.contains("is-open");
    setExact(open);
    if (open) { state.exact = true; syncMonths(); setTimeout(() => fechaInput.focus({ preventScroll: true }), reduce.matches ? 0 : 250); }
    else { state.exact = false; }
    save();
  });
  fechaInput.addEventListener("input", () => {
    state.date = fechaInput.value;
    if (state.date) { state.exact = true; state.month = null; syncMonths(); }
    hideErr("err-fecha"); save();
  });
  if (state.exact) { setExact(true); fechaInput.value = state.date || ""; } else setExact(false);

  /* Invitados */
  const invInput = $("#invitados");
  const noSabe = $("#nosabe");
  invInput.value = state.guests || "";
  noSabe.checked = !!state.unknown;
  invInput.disabled = noSabe.checked;
  invInput.addEventListener("input", () => { state.guests = invInput.value; hideErr("err-inv"); save(); });
  noSabe.addEventListener("change", () => {
    state.unknown = noSabe.checked;
    invInput.disabled = noSabe.checked;
    if (noSabe.checked) hideErr("err-inv");
    save();
  });

  /* Modalidad */
  const mods = $$(".mod");
  const modInd = $("#mod-ind");
  function moveModInd() {
    const on = mods.find(m => m.getAttribute("aria-checked") === "true");
    if (!on) return;
    modInd.style.setProperty("--y", on.offsetTop + "px");
    modInd.style.setProperty("--h", on.offsetHeight + "px");
    modInd.style.setProperty("--x", on.offsetLeft + "px");
    modInd.style.setProperty("--w", on.offsetWidth + "px");
  }
  function setMod(mod) {
    state.mod = mod;
    mods.forEach(m => m.setAttribute("aria-checked", m.dataset.mod === mod ? "true" : "false"));
    moveModInd(); save();
  }
  mods.forEach((m, i) => {
    m.addEventListener("click", () => setMod(m.dataset.mod));
    m.addEventListener("keydown", e => {
      if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        const n = mods[(i + 1) % mods.length]; setMod(n.dataset.mod); n.focus();
      }
    });
  });
  setMod(state.mod === "visita" ? "visita" : "cot");
  window.addEventListener("resize", moveModInd);

  /* Tipo de evento */
  const typeBtns = $$(".opt[data-type]");
  function syncTypes() { typeBtns.forEach(b => b.setAttribute("aria-checked", b.dataset.type === state.type ? "true" : "false")); }
  syncTypes();
  let advanceTimer = 0;
  typeBtns.forEach((b, i) => {
    b.addEventListener("click", () => {
      state.type = b.dataset.type; syncTypes(); hideErr("err-type"); save();
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(() => goStep(2), reduce.matches ? 0 : 280);
    });
    b.addEventListener("keydown", e => {
      if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        const dir = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
        typeBtns[(i + dir + typeBtns.length) % typeBtns.length].focus();
      }
    });
  });

  /* Errores */
  const showErr = id => { $("#" + id).hidden = false; };
  const hideErr = id => { $("#" + id).hidden = true; };

  /* Cambio de paso con deslizamiento */
  let current = 1;
  function goStep(n, opts = {}) {
    n = Math.max(1, Math.min(3, n));
    if (n === 3 && !(state.type && hasDate() && hasGuests())) n = state.type ? 2 : 1;
    const dir = n >= current ? 1 : -1;
    const from = steps[current], to = steps[n];
    const animate = !opts.instant && current !== n;
    const h0 = viewport.offsetHeight;
    if (from !== to) { from.classList.remove("is-active", "from-right", "from-left"); from.hidden = true; }
    to.hidden = false; to.classList.add("is-active");
    to.classList.remove("from-right", "from-left");
    if (animate && !reduce.matches) { void to.offsetWidth; to.classList.add(dir > 0 ? "from-right" : "from-left"); }
    if (animate && !reduce.matches) {
      const h1 = to.offsetHeight;
      viewport.style.height = h0 + "px";
      requestAnimationFrame(() => { viewport.style.height = h1 + "px"; });
      setTimeout(() => { viewport.style.height = ""; }, 560);
    } else viewport.style.height = "";
    current = n; state.step = n; state.maxStep = Math.max(state.maxStep || 1, n); save();
    stepLabel.textContent = "Paso " + n + " de 3";
    segs.forEach((s, i) => s.classList.toggle("is-on", i < n));
    if (n === 2) { moveModInd(); requestAnimationFrame(moveModInd); }
    if (n === 3) { renderPreview(); hideDemo(); }
    if (opts.focus !== false && !opts.instant) {
      const q = $(".cz-q", to);
      q?.focus({ preventScroll: true });
    }
    updateSticky();
  }
  const hasDate = () => (state.exact && !!state.date) || (!state.exact && !!state.month);
  const hasGuests = () => state.unknown || (Number.isInteger(+state.guests) && +state.guests > 0 && /^\d+$/.test(String(state.guests).trim()));

  /* Validación paso 2 */
  $("#ver-mensaje").addEventListener("click", () => {
    let firstBad = null;
    if (!hasDate()) {
      const e = $("#err-fecha");
      $("span", e).textContent = (state.exact && state.date && state.date < todayISO()) ? "Esa fecha ya pasó. Elige una fecha próxima." : "Elige el mes o la fecha de tu evento.";
      showErr("err-fecha");
      firstBad = state.exact ? fechaInput : $(".month", monthsWrap);
    } else if (state.exact && state.date < todayISO()) {
      $("span", $("#err-fecha")).textContent = "Esa fecha ya pasó. Elige una fecha próxima.";
      showErr("err-fecha"); firstBad = fechaInput;
    } else hideErr("err-fecha");
    if (!hasGuests()) { showErr("err-inv"); if (!firstBad) firstBad = noSabe.checked ? noSabe : invInput; }
    else hideErr("err-inv");
    if (firstBad) { firstBad.focus({ preventScroll: false }); return; }
    goStep(3);
  });
  $$("[data-back]").forEach(b => b.addEventListener("click", () => goStep(current - 1)));
  $("#btn-edit").addEventListener("click", () => goStep(2));

  /* Mensaje */
  function fechaTexto() {
    if (state.exact && state.date) {
      const [y, m, d] = state.date.split("-").map(Number);
      return d + " de " + MESES_LARGO[m - 1] + " de " + y;
    }
    const m = monthList.find(x => x.key === state.month);
    return m ? m.long : "";
  }
  function buildMessage(variant) {
    const visita = variant === "visita";
    const lines = [
      visita ? "Hola, Salón Emperador Oficial. Quiero cotizar mi evento y agendar una visita al salón." : "Hola, Salón Emperador Oficial. Quiero cotizar mi evento.",
      "Evento: " + (TYPES[state.type] || ""),
      "Fecha tentativa: " + fechaTexto(),
      "Invitados aproximados: " + (state.unknown ? "por definir" : String(state.guests).trim()),
      visita ? "Me interesa: cotización y visita (lunes a sábado, 13:30 a 21:00)" : "Me interesa: solo cotización",
      visita ? "¿Qué día y hora tienen disponible para la visita?" : "¿Me comparten las opciones vigentes?"
    ];
    return lines.join("\n");
  }
  let previewVariant = "cot";
  const preview = $("#msg-preview");
  function renderPreview(variant = state.mod === "visita" ? "visita" : "cot", animate = true) {
    previewVariant = variant;
    preview.textContent = buildMessage(variant);
    if (animate && !reduce.matches) { preview.style.animation = "none"; void preview.offsetWidth; preview.style.animation = ""; }
  }

  /* Estado de demostración (WhatsApp oficial por confirmar) */
  const demo = $("#demo-note");
  const copyBtn = $("#btn-copy");
  let demoVariant = "cot";
  function hideDemo() { demo.hidden = true; resetCopy(); }
  function resetCopy() { copyBtn.classList.remove("is-copied"); $(".btn-copy__t", copyBtn).textContent = "Copiar mensaje"; }
  function showDemo(variant) {
    demoVariant = variant;
    renderPreview(variant, variant !== previewVariant);
    resetCopy();
    demo.hidden = false;
    if (!reduce.matches) { demo.style.animation = "none"; void demo.offsetWidth; demo.style.animation = ""; }
    demo.scrollIntoView({ block: "nearest", behavior: reduce.matches ? "auto" : "smooth" });
  }
  $("#btn-wa").addEventListener("click", () => showDemo(state.mod === "visita" ? "visita" : "cot"));
  $("#btn-visita").addEventListener("click", () => showDemo("visita"));
  $("#btn-demo-close").addEventListener("click", () => { hideDemo(); renderPreview(); });
  function legacyCopy(text) {
    const active = document.activeElement;
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("aria-hidden", "true");
    ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;border:0;padding:0;";
    (copyBtn.closest("dialog") || document.body).appendChild(ta);
    let ok = false;
    try {
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand("copy");
    } catch { ok = false; }
    ta.remove();
    if (active && active.focus) active.focus({ preventScroll: true });
    return ok;
  }
  async function copyText(text) {
    // Primero el método síncrono, mientras sigue activo el gesto del usuario.
    if (legacyCopy(text)) return true;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        return await Promise.race([
          navigator.clipboard.writeText(text).then(() => true, () => false),
          new Promise(res => setTimeout(() => res(false), 700))
        ]);
      } catch { return false; }
    }
    return false;
  }
  copyBtn.addEventListener("click", async () => {
    const ok = await copyText(buildMessage(demoVariant));
    if (ok) { copyBtn.classList.add("is-copied"); $(".btn-copy__t", copyBtn).textContent = "Mensaje copiado"; }
  });

  /* Entradas al pre-calificador desde CTAs */
  const cotiza = $("#cotiza");
  function openCotiza({ type = null, visit = false, resume = false } = {}) {
    if (lb.open) { lb.close(); document.body.classList.remove("lb-open"); }
    if (type) { state.type = type; syncTypes(); hideErr("err-type"); }
    if (visit) setMod("visita");
    save();
    let target;
    if (type) target = 2;
    else if (resume) target = state.maxStep || 1;
    else target = 1;
    if (target >= 2 && !state.type) target = 1;
    if (target === 3 && !(hasDate() && hasGuests())) target = 2;
    goStep(target, { instant: false });
    scrollToEl(cotiza, topbar.offsetHeight - 2);
    history.replaceState(null, "", "#cotiza");
  }
  $$("[data-goto-cotiza]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); openCotiza({ resume: true }); }));
  $$("[data-preselect]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); openCotiza({ type: a.dataset.preselect }); }));
  $$("[data-visit]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); openCotiza({ visit: true, resume: true }); }));

  /* Restaurar paso de la sesión */
  goStep(state.step || 1, { instant: true, focus: false });

  /* ---------- Sticky móvil ---------- */
  function updateSticky() {
    const show = !heroVisible && !cotizaVisible && !footerVisible;
    sticky.classList.toggle("is-visible", show);
    sticky.setAttribute("aria-hidden", show ? "false" : "true");
    $$("a", sticky).forEach(a => { a.tabIndex = show ? 0 : -1; });
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; updateSticky(); }, { threshold: 0.15 }).observe(hero);
    new IntersectionObserver(([en]) => { cotizaVisible = en.isIntersecting; updateSticky(); }, { threshold: 0.05, rootMargin: "0px 0px -10% 0px" }).observe(cotiza);
    new IntersectionObserver(([en]) => { footerVisible = en.isIntersecting; updateSticky(); }, { threshold: 0.05 }).observe(footer);
  }

  /* ---------- Mapa: un solo iframe según ancho ---------- */
  const tpl = $("#map-tpl");
  const slotM = $("#map-slot-m"), slotD = $("#map-slot-d");
  const mqDesk = window.matchMedia("(min-width: 1024px)");
  function placeMap() {
    const target = mqDesk.matches ? slotD : slotM;
    if (target.querySelector("iframe")) return;
    const other = mqDesk.matches ? slotM : slotD;
    const existing = other.querySelector(".map");
    if (existing) { target.appendChild(existing); return; }
    const box = document.createElement("div");
    box.className = "map";
    box.appendChild(tpl.content.cloneNode(true));
    target.appendChild(box);
  }
  placeMap();
  mqDesk.addEventListener("change", placeMap);

  /* Exponer para QA */
  window.__emperador = { state, buildMessage, goStep };
})();

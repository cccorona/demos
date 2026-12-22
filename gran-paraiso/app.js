(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Image shimmer ---------- */
  $$(".ph").forEach(ph => {
    const img = $("img", ph);
    if (!img) { ph.classList.add("is-loaded"); return; }
    if (img.complete && img.naturalWidth > 0) ph.classList.add("is-loaded");
    else { img.addEventListener("load", () => ph.classList.add("is-loaded"), { once: true }); img.addEventListener("error", () => ph.classList.add("is-loaded"), { once: true }); }
  });

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce.matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add("is-in"));

  /* ---------- Top bar: hide on scroll down, show on scroll up ---------- */
  const topbar = $("#topbar");
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (y > lastY + 6 && y > 160 && !topbar.contains(document.activeElement)) topbar.classList.add("is-hidden");
    else if (y < lastY - 6 || y <= 160) topbar.classList.remove("is-hidden");
    lastY = y;
  }, { passive: true });
  topbar.addEventListener("focusin", () => topbar.classList.remove("is-hidden"));

  /* scroll spy */
  const spyLinks = $$("[data-spy]");
  if ("IntersectionObserver" in window && spyLinks.length) {
    const inBand = new Set();
    const so = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) inBand.add(e.target.id); else inBand.delete(e.target.id); });
      const cur = spyLinks.map(a => a.dataset.spy).find(id => inBand.has(id));
      spyLinks.forEach(a => { if (a.dataset.spy === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    spyLinks.forEach(a => { const s = document.getElementById(a.dataset.spy); if (s) so.observe(s); });
  }

  /* ---------- Hero Día / Noche ---------- */
  const hero = $("#inicio");
  const seg = $(".seg", hero);
  const dayImg = $(".hero-day", hero);
  let dayReady = false, pendingDay = false;
  function loadDay() {
    if (dayImg.getAttribute("src")) return;
    dayImg.srcset = dayImg.dataset.srcset;
    dayImg.src = dayImg.dataset.src;
    const done = () => { dayReady = true; seg.classList.remove("is-loading"); if (pendingDay) { pendingDay = false; setMode("dia"); } };
    if (dayImg.complete && dayImg.naturalWidth) done();
    else { dayImg.addEventListener("load", done, { once: true }); dayImg.addEventListener("error", () => { seg.classList.remove("is-loading"); }, { once: true }); }
  }
  function setMode(mode) {
    if (mode === "dia" && !dayReady) { pendingDay = true; seg.classList.add("is-loading"); loadDay(); return; }
    hero.dataset.mode = mode;
    seg.dataset.mode = mode;
    $$(".seg-btn", seg).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.set === mode)));
    $(".hero-night", hero).classList.toggle("is-on", mode === "noche");
    dayImg.classList.toggle("is-on", mode === "dia");
  }
  $$(".seg-btn", seg).forEach(b => b.addEventListener("click", () => setMode(b.dataset.set)));
  $("#hero-toggle").addEventListener("click", () => setMode(hero.dataset.mode === "noche" ? "dia" : "noche"));
  if ("requestIdleCallback" in window) requestIdleCallback(loadDay, { timeout: 2500 }); else setTimeout(loadDay, 1200);

  // swipe horizontal on photo (mobile)
  const media = $("#hero-media");
  let sx = null, sy = null;
  hero.addEventListener("touchstart", e => { const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  hero.addEventListener("touchend", e => {
    if (sx === null) return;
    const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) setMode(dx < 0 ? "dia" : "noche");
  }, { passive: true });

  /* ---------- Tabs Tu evento ---------- */
  const tablist = $(".tabs");
  const tabs = $$("[role=tab]", tablist);
  const ind = $(".tabs-ind", tablist);
  function moveInd(t) { ind.style.width = t.offsetWidth + "px"; ind.style.transform = "translateX(" + t.offsetLeft + "px)"; }
  function selectTab(t, focus) {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute("aria-selected", String(on));
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute("aria-controls"));
      p.classList.toggle("is-active", on);
      if (on) p.removeAttribute("hidden"); else p.setAttribute("hidden", "");
    });
    moveInd(t);
    if (focus) t.focus();
    const tl = tablist.getBoundingClientRect(), tr = t.getBoundingClientRect();
    if (tr.left < tl.left || tr.right > tl.right) tablist.scrollTo({ left: t.offsetLeft - 16, behavior: reduce.matches ? "auto" : "smooth" });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", e => {
      let n = null;
      if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") n = tabs[0];
      if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  const initInd = () => moveInd(tabs.find(t => t.getAttribute("aria-selected") === "true"));
  initInd();
  if (document.fonts) document.fonts.ready.then(initInd);
  window.addEventListener("resize", initInd);

  /* ---------- Galería ---------- */
  const track = $("#gal-track");
  const items = $$(".gal-item", track);
  const prev = $("#gal-prev"), next = $("#gal-next"), count = $("#gal-count");
  function galIndex() {
    const left = track.scrollLeft;
    let best = 0, bd = Infinity;
    items.forEach((it, i) => { const d = Math.abs(it.offsetLeft - track.offsetLeft - left); if (d < bd) { bd = d; best = i; } });
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = items.length - 1;
    return best;
  }
  function galUpdate() {
    if (getComputedStyle(track).display !== "flex") return;
    const i = galIndex();
    count.textContent = (i + 1) + " / " + items.length;
    prev.disabled = i === 0;
    next.disabled = i === items.length - 1;
  }
  function galGo(dir) {
    const i = Math.max(0, Math.min(items.length - 1, galIndex() + dir));
    track.scrollTo({ left: items[i].offsetLeft - track.offsetLeft, behavior: reduce.matches ? "auto" : "smooth" });
  }
  prev.addEventListener("click", () => galGo(-1));
  next.addEventListener("click", () => galGo(1));
  let raf = 0;
  track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(galUpdate); }, { passive: true });
  track.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); galGo(1); } if (e.key === "ArrowLeft") { e.preventDefault(); galGo(-1); } });
  window.addEventListener("resize", galUpdate);
  galUpdate();

  /* Lightbox */
  const lb = $("#lb"), lbImg = $("#lb-img"), lbCap = $("#lb-cap");
  $$(".gal-btn").forEach(b => b.addEventListener("click", () => {
    const img = $("img", b);
    lbImg.src = b.dataset.full; lbImg.alt = img.alt;
    lbCap.textContent = $("figcaption", b).textContent;
    if (typeof lb.showModal === "function") lb.showModal();
  }));
  $("#lb-close").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });

  /* ---------- Acordeón FAQ ---------- */
  $$(".acc-item").forEach(item => {
    const btn = $(".acc-btn", item);
    btn.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  /* ---------- Pre-calificador ---------- */
  const wiz = $("#wiz");
  const stepsEl = $("#steps");
  const steps = $$(".step", stepsEl);
  const progLabel = $("#prog-label"), progFill = $("#prog-fill");
  const dots = $$(".prog-dot", wiz);
  const KEY = "gp-cotiza-v2";
  const state = { step: 1, tipo: "", inv: "", fmode: "mes", mes: "", anio: "", fecha: "", alb: "Por definir" };
  const INV = { "menos": "Menos de 150 invitados", "150-200": "150 a 200 invitados", "200-250": "200 a 250 invitados" };

  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function restore() { try { const s = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (s) Object.assign(state, s); } catch (e) {} }

  function setHeight(animate = true) {
    const active = steps.find(s => s.classList.contains("is-active"));
    if (!active) return;
    if (!animate || reduce.matches) { stepsEl.style.transition = "none"; stepsEl.style.height = active.offsetHeight + "px"; void stepsEl.offsetHeight; stepsEl.style.transition = ""; return; }
    stepsEl.style.height = active.offsetHeight + "px";
  }

  function showStep(n, focus = true) {
    const from = state.step;
    const dir = n >= from ? 1 : -1;
    const cur = steps.find(s => s.classList.contains("is-active"));
    const nxt = steps.find(s => +s.dataset.step === n);
    if (cur && cur !== nxt) {
      cur.classList.remove("is-active");
      cur.classList.add(dir > 0 ? "to-left" : "to-right");
      cur.setAttribute("inert", "");
      setTimeout(() => cur.classList.remove("to-left", "to-right"), 600);
    }
    nxt.classList.remove("to-left", "to-right");
    if (cur !== nxt) nxt.classList.add(dir > 0 ? "from-right" : "from-left");
    void nxt.offsetWidth;
    nxt.classList.remove("from-right", "from-left");
    nxt.classList.add("is-active");
    nxt.removeAttribute("inert");
    state.step = n;
    progLabel.textContent = "Paso " + n + " de 3";
    progFill.style.width = (n / 3 * 100) + "%";
    dots.forEach(d => d.classList.toggle("is-on", +d.dataset.d <= n));
    if (n === 3) updatePreview();
    setHeight();
    save();
    if (focus) {
      const q = $(".step-q", nxt);
      if (q) q.focus({ preventScroll: true });
      const top = wiz.getBoundingClientRect().top;
      if (top < 60 || top > innerHeight * 0.5) wiz.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    }
  }

  function syncUI() {
    $$("input[name=tipo]").forEach(i => i.checked = i.value === state.tipo);
    $$("input[name=inv]").forEach(i => i.checked = i.value === state.inv);
    $$("input[name=alb]").forEach(i => i.checked = i.value === state.alb);
    buildMes(); $("#f-mes").value = state.mes; $("#f-anio").value = state.anio || ""; $("#f-fecha").value = state.fecha;
    setFMode(state.fmode, false);
    $("#note-menos").classList.toggle("is-on", state.inv === "menos");
  }

  function setFMode(m, animate = true) {
    state.fmode = m;
    const ss = $(".subseg");
    ss.dataset.fmode = m;
    $$(".subseg-btn", ss).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.fset === m)));
    $$(".field").forEach(f => { const on = f.dataset.field === m; f.classList.toggle("is-on", on); if (on) f.removeAttribute("inert"); else f.setAttribute("inert", ""); });
    clearErr("fecha");
  }
  $$(".subseg-btn").forEach(b => b.addEventListener("click", () => { setFMode(b.dataset.fset); save(); }));

  function showErr(k, msg) {
    const e = $("#err-" + k); if (msg) e.textContent = msg; e.hidden = false;
    $("#grp-" + (k === "fecha" ? "fecha" : k)).classList.add("is-error");
  }
  function clearErr(k) { $("#err-" + k).hidden = true; $("#grp-" + (k === "fecha" ? "fecha" : k)).classList.remove("is-error"); }

  $$("input[name=tipo]").forEach(i => i.addEventListener("change", () => { state.tipo = i.value; clearErr("tipo"); save(); }));
  $$("input[name=inv]").forEach(i => i.addEventListener("change", () => { state.inv = i.value; clearErr("inv"); $("#note-menos").classList.toggle("is-on", state.inv === "menos"); save(); setTimeout(() => setHeight(), 30); }));
  $$("input[name=alb]").forEach(i => i.addEventListener("change", () => { state.alb = i.value; save(); }));
  $("#f-mes").addEventListener("change", e => { state.mes = e.target.value; clearErr("fecha"); save(); });
  $("#f-anio").addEventListener("change", e => { state.anio = e.target.value; clearErr("fecha"); save(); });
  function buildMes() {
    const ms = $("#f-mes"), ys = $("#f-anio");
    if (ms.options.length > 1) return;
    MESES.forEach((m, i) => { const o = document.createElement("option"); o.value = String(i + 1); o.textContent = m.charAt(0).toUpperCase() + m.slice(1); ms.appendChild(o); });
    const y0 = new Date().getFullYear();
    for (let y = y0; y <= y0 + 3; y++) { const o = document.createElement("option"); o.value = String(y); o.textContent = String(y); ys.appendChild(o); }
  }
  $("#f-fecha").addEventListener("input", e => { state.fecha = e.target.value; clearErr("fecha"); save(); });

  const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  function fechaTexto() {
    if (state.fmode === "mes") {
      if (!state.mes || !state.anio) return "";
      return MESES[+state.mes - 1] + " de " + state.anio;
    }
    if (!state.fecha) return "";
    const [y, m, d] = state.fecha.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return DIAS[dt.getDay()] + " " + d + " de " + MESES[m - 1] + " de " + y;
  }
  function todayISO() { const t = new Date(); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); }
  $("#f-fecha").min = todayISO();

  function msgCotiza() {
    return "Hola, Gran Paraíso. Quiero cotizar mi evento.\nTipo de evento: " + state.tipo + "\nInvitados: " + (INV[state.inv] || "") + "\nFecha tentativa: " + fechaTexto() + "\nAlberca: " + state.alb + "\n¿Me comparten los paquetes vigentes y la disponibilidad?";
  }
  function hasData() { return !!(state.tipo && state.inv && fechaTexto()); }
  function msgVisita(withData) {
    if (!withData) return "Hola, Gran Paraíso. Quiero agendar un recorrido para conocer el salón. ¿Qué día y hora tienen disponible? (Martes a domingo, 9:00 a 17:00)";
    return "Hola, Gran Paraíso. Quiero agendar un recorrido para conocer el salón.\nTipo de evento: " + state.tipo + "\nInvitados: " + (INV[state.inv] || "") + "\nFecha tentativa: " + fechaTexto() + "\n¿Qué día y hora tienen disponible para la visita? (Martes a domingo, 9:00 a 17:00)";
  }
  function updatePreview() { $("#preview-msg").textContent = msgCotiza(); }

  function validate(step) {
    if (step === 1) {
      if (!state.tipo) { showErr("tipo"); $("#grp-tipo").focus?.(); $("input[name=tipo]").focus({ preventScroll: true }); return false; }
      return true;
    }
    if (step === 2) {
      let ok = true, focusEl = null;
      if (!state.inv) { showErr("inv"); ok = false; focusEl = $("input[name=inv]"); }
      const val = state.fmode === "mes" ? (state.mes && state.anio) : state.fecha;
      const now = new Date();
      const mesPasado = state.fmode === "mes" && state.mes && state.anio && (+state.anio < now.getFullYear() || (+state.anio === now.getFullYear() && +state.mes < now.getMonth() + 1));
      if (!val) { showErr("fecha", "Elige un mes o una fecha aproximada."); ok = false; focusEl = focusEl || (state.fmode === "mes" ? $("#f-mes") : $("#f-fecha")); }
      else if (mesPasado) { showErr("fecha", "Esa fecha ya pasó. Elige una fecha próxima o solo el mes."); ok = false; focusEl = focusEl || $("#f-mes"); }
      else if (state.fmode === "fecha" && state.fecha < todayISO()) { showErr("fecha", "Esa fecha ya pasó. Elige una fecha próxima o solo el mes."); ok = false; focusEl = focusEl || $("#f-fecha"); }
      if (!state.alb) state.alb = "Por definir";
      if (focusEl) focusEl.focus({ preventScroll: true });
      setHeight();
      return ok;
    }
    return true;
  }

  $$("[data-next]").forEach(b => b.addEventListener("click", () => { if (validate(state.step)) showStep(+b.dataset.next); }));
  $$("[data-back]").forEach(b => b.addEventListener("click", () => showStep(+b.dataset.back)));

  /* preset from tabs */
  const PRESET = { boda: "Boda", xv: "XV años / Graduación", familiar: "Evento familiar de día" };
  $$("[data-preset]").forEach(a => a.addEventListener("click", () => {
    state.tipo = PRESET[a.dataset.preset];
    clearErr("tipo");
    syncUI();
    if (state.step === 3) updatePreview();
    save();
  }));

  /* Demo state: WhatsApp oficial por conectar */
  function openDemo(box, msgEl, text) {
    msgEl.textContent = text;
    const wasHidden = box.hidden;
    box.hidden = false;
    if (wasHidden) { box.classList.remove("is-in"); void box.offsetWidth; box.classList.add("is-in"); }
    const btn = $(".copy-btn", box); btn.classList.remove("is-copied");
    setHeight();
    setTimeout(() => box.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "nearest" }), 60);
  }
  $("#send-cot").addEventListener("click", () => openDemo($("#demo"), $("#demo-msg"), msgCotiza()));
  $("#send-vis").addEventListener("click", () => openDemo($("#demo"), $("#demo-msg"), msgVisita(hasData())));
  $("#loc-visita").addEventListener("click", () => openDemo($("#loc-demo"), $("#loc-demo-msg"), msgVisita(false)));

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
    ta.remove(); return ok;
  }
  $$(".copy-btn").forEach(btn => btn.addEventListener("click", async () => {
    const text = $(".demo-msg", btn.closest(".demo")).textContent;
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) {}
    if (!ok) ok = fallbackCopy(text);
    btn.classList.add("is-copied");
    clearTimeout(btn._t);
    btn._t = setTimeout(() => btn.classList.remove("is-copied"), 2600);
  }));

  restore();
  if (![1, 2, 3].includes(state.step)) state.step = 1;
  if (state.step === 3 && !(state.tipo && state.inv && fechaTexto())) state.step = 1;
  if (state.step === 2 && !state.tipo) state.step = 1;
  syncUI();
  steps.forEach(s => { const on = +s.dataset.step === state.step; s.classList.toggle("is-active", on); if (on) s.removeAttribute("inert"); else s.setAttribute("inert", ""); });
  progLabel.textContent = "Paso " + state.step + " de 3";
  progFill.style.width = (state.step / 3 * 100) + "%";
  dots.forEach(d => d.classList.toggle("is-on", +d.dataset.d <= state.step));
  if (state.step === 3) updatePreview();
  setHeight(false);
  window.addEventListener("resize", () => setHeight(false));
  if (document.fonts) document.fonts.ready.then(() => setHeight(false));
  if ("ResizeObserver" in window) new ResizeObserver(() => setHeight(false)).observe(steps.find(s => s.dataset.step === "1"));

  /* ---------- Mapa diferido ---------- */
  const ifr = $(".loc-map iframe");
  if (ifr) {
    const loadMap = () => { if (!ifr.src) ifr.src = ifr.dataset.src; };
    ifr.addEventListener("load", () => ifr.closest(".ph").classList.add("is-loaded"));
    if ("IntersectionObserver" in window) {
      const mo = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { loadMap(); mo.disconnect(); } }, { rootMargin: "400px 0px" });
      mo.observe(ifr);
    } else loadMap();
  }

  /* ---------- Sticky CTA ---------- */
  const sticky = $("#sticky");
  const cotiza = $("#cotiza"), footer = $("#footer");
  let heroOut = false, cotizaIn = false, footIn = false;
  function stickyUpdate() {
    const show = heroOut && !cotizaIn && !footIn && innerWidth < 1024;
    sticky.classList.toggle("is-visible", show);
    sticky.setAttribute("aria-hidden", String(!show));
    $$("a", sticky).forEach(a => a.tabIndex = show ? 0 : -1);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; stickyUpdate(); }, { threshold: 0.05 }).observe(hero);
    new IntersectionObserver(([e]) => { cotizaIn = e.isIntersecting; stickyUpdate(); }, { threshold: 0.05 }).observe(cotiza);
    new IntersectionObserver(([e]) => { footIn = e.isIntersecting; stickyUpdate(); }, { threshold: 0 }).observe(footer);
  }
  window.addEventListener("resize", stickyUpdate);
})();

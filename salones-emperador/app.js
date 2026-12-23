/* Salón Emperador Oficial · v2 */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Desplazamiento suave a "Aparta tu fecha" ---------- */
  var apartar = $("#apartar");
  var cotiza = $("#cotiza");
  $$("[data-goto-quote]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      apartar.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
      var first = $('input[name="tipo"]:checked', cotiza) || $('input[name="tipo"]', cotiza);
      window.setTimeout(function () {
        if (currentStep === 1 && first) first.focus({ preventScroll: true });
      }, reduceMotion.matches ? 0 : 650);
      if (history.replaceState) history.replaceState(null, "", "#apartar");
    });
  });

  /* ---------- Tiempo 2: encendido de la pista ---------- */
  var pista = $("#pista");
  if ("IntersectionObserver" in window) {
    var ioPista = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { pista.classList.add("is-lit"); ioPista.disconnect(); }
      });
    }, { threshold: 0.35 });
    ioPista.observe(pista);

    var ioReveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); ioReveal.unobserve(en.target); }
      });
    }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el) { ioReveal.observe(el); });
  } else {
    pista.classList.add("is-lit");
    $$(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Tiempo 3: tira + puntos ---------- */
  var tira = $("#tira");
  var dots = $$("#dots .dot");
  var slides = $$(".slide", tira);
  function updateDots() {
    if (window.innerWidth >= 960) return;
    var left = tira.scrollLeft;
    var best = 0, bestDist = Infinity;
    slides.forEach(function (s, i) {
      var d = Math.abs(s.offsetLeft - tira.offsetLeft - left - parseFloat(getComputedStyle(tira).paddingLeft));
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (left + tira.clientWidth >= tira.scrollWidth - 4) best = slides.length - 1;
    dots.forEach(function (d, i) { d.classList.toggle("is-active", i === best); });
  }
  var ticking = false;
  tira.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { updateDots(); ticking = false; }); }
  }, { passive: true });

  /* ---------- Visor de fotos ---------- */
  var fotos = [
    { src: "./assets/img/foto-03.webp", srcset: "./assets/img/foto-03-600.webp 600w, ./assets/img/foto-03-900.webp 900w, ./assets/img/foto-03.webp 960w", alt: "Pista LED con letras iluminadas, sillas blancas con moños y mesas montadas", cap: "La pista con las letras iluminadas y las mesas listas." },
    { src: "./assets/img/foto-05.webp", srcset: "./assets/img/foto-05-600.webp 600w, ./assets/img/foto-05-900.webp 900w, ./assets/img/foto-05.webp 1269w", alt: "Vista amplia del salón con columnas LED azules, candiles, escenario con banda y mesa de dulces", cap: "Vista amplia del salón, con el escenario al fondo." },
    { src: "./assets/img/foto-01.webp", srcset: "./assets/img/foto-01-600.webp 600w, ./assets/img/foto-01-900.webp 900w, ./assets/img/foto-01.webp 1200w", alt: "Salón montado en tonos rosa con columnas LED y mesas con flores rojas", cap: "El salón montado en tonos rosa." },
    { src: "./assets/img/foto-04.webp", srcset: "./assets/img/foto-04-600.webp 570w, ./assets/img/foto-04.webp 570w", alt: "Coreografía de XV años con bailarines en la pista de espejo, con haces de luz y letras iluminadas", cap: "Coreografía de XV años en la pista." }
  ];
  var visor = $("#visor");
  var visorImg = $("#visor-img");
  var visorCap = $("#visor-cap");
  var visorCount = $("#visor-count");
  var visorIndex = 0;
  var opener = null;
  var visorOpen = false;

  function renderVisor(animate) {
    var f = fotos[visorIndex];
    visorImg.src = f.src;
    visorImg.srcset = f.srcset;
    visorImg.sizes = "100vw";
    visorImg.alt = f.alt;
    visorCap.textContent = f.cap;
    visorCount.textContent = (visorIndex + 1) + " / " + fotos.length;
    if (animate && !reduceMotion.matches) {
      visorImg.classList.remove("is-swap");
      void visorImg.offsetWidth;
      visorImg.classList.add("is-swap");
    }
  }
  function openVisor(i, btn) {
    visorIndex = i;
    opener = btn;
    renderVisor(false);
    visorOpen = true;
    document.body.classList.add("visor-open");
    if (typeof visor.showModal === "function") visor.showModal(); else visor.setAttribute("open", "");
    $("#visor-close").focus({ preventScroll: true });
    updateSticky();
  }
  function closeVisor() {
    if (!visorOpen) return;
    visorOpen = false;
    if (typeof visor.close === "function" && visor.open) visor.close(); else visor.removeAttribute("open");
    document.body.classList.remove("visor-open");
    if (opener) opener.focus({ preventScroll: true });
    updateSticky();
  }
  function stepVisor(d) {
    visorIndex = (visorIndex + d + fotos.length) % fotos.length;
    renderVisor(true);
  }
  $$("[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () { openVisor(parseInt(btn.getAttribute("data-open"), 10), btn); });
  });
  $("#visor-close").addEventListener("click", closeVisor);
  $("#visor-prev").addEventListener("click", function () { stepVisor(-1); });
  $("#visor-next").addEventListener("click", function () { stepVisor(1); });
  visor.addEventListener("cancel", function (e) { e.preventDefault(); closeVisor(); });
  visor.addEventListener("close", function () { if (visorOpen) closeVisor(); });
  visor.addEventListener("click", function (e) { if (e.target === visor || e.target.id === "visor-stage") closeVisor(); });
  document.addEventListener("keydown", function (e) {
    if (!visorOpen) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); stepVisor(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); stepVisor(1); }
    if (e.key === "Escape") { e.preventDefault(); closeVisor(); }
    if (e.key === "Tab") {
      var f = $$("button", visor);
      var idx = f.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? idx - 1 : idx + 1;
      if (next < 0) next = f.length - 1;
      if (next >= f.length) next = 0;
      f[next].focus();
    }
  });
  var touchX = null, touchY = null;
  var stage = $("#visor-stage");
  stage.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; touchY = e.changedTouches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    var dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) stepVisor(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  /* ---------- Acordeón ---------- */
  $$(".acc-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("is-open", !open);
    });
  });

  /* ---------- Pre-calificador ---------- */
  var currentStep = 1;
  var pasos = $("#pasos");
  var pasoLabel = $("#paso-label");
  var fill = $("#progreso-fill");
  var leds = $$(".progreso-leds i");
  var state = { tipo: "", fecha: "", invitados: "", pref: "Solo cotización" };
  var successShown = false;

  try {
    var saved = sessionStorage.getItem("emperador-cotiza");
    if (saved) { var s = JSON.parse(saved); Object.keys(state).forEach(function (k) { if (typeof s[k] === "string") state[k] = s[k]; }); }
  } catch (e) {}
  function persist() { try { sessionStorage.setItem("emperador-cotiza", JSON.stringify(state)); } catch (e) {} }

  // Restaurar selección
  if (state.tipo) { var r = $('input[name="tipo"][value="' + state.tipo + '"]'); if (r) r.checked = true; }
  $("#fecha").value = state.fecha;
  $("#invitados").value = state.invitados;
  var rp = $('input[name="pref"][value="' + state.pref + '"]'); if (rp) rp.checked = true;

  function stepEl(n) { return $('[data-step="' + n + '"]', pasos); }

  function showStep(n, dir) {
    var prev = stepEl(currentStep);
    var next = stepEl(n);
    prev.hidden = true;
    prev.classList.remove("is-active", "is-enter-fwd", "is-enter-back");
    next.hidden = false;
    next.classList.add("is-active");
    if (!reduceMotion.matches) {
      next.classList.remove("is-enter-fwd", "is-enter-back");
      void next.offsetWidth;
      next.classList.add(dir === "back" ? "is-enter-back" : "is-enter-fwd");
    }
    currentStep = n;
    successShown = n === 4;
    var shown = Math.min(n, 3);
    pasoLabel.textContent = n === 4 ? "Paso 3 de 3" : "Paso " + n + " de 3";
    fill.style.width = (n === 4 ? 100 : shown * 33.333) + "%";
    leds.forEach(function (l, i) { l.classList.toggle("is-on", i < (n === 4 ? 3 : shown)); });
    if (n === 3) buildMessage();
    updateSticky();
    var focusTarget = n === 3 || n === 4 ? $(".paso-q", next) : null;
    if (focusTarget && dir) focusTarget.focus({ preventScroll: true });
  }

  function buildMessage() {
    var fecha = state.fecha.trim() || "Por definir";
    var inv = state.invitados.trim() || "Por definir";
    var pref = state.pref === "Cotización y visita al salón" ? "Cotización y visita al salón (lunes a sábado, 13:30 a 21:00)" : "Solo cotización";
    var msg = "Hola, quiero cotizar en Salón Emperador Oficial (Av. 1o. de Mayo #9, Ecatepec).\n" +
      "Evento: " + state.tipo + "\n" +
      "Fecha tentativa: " + fecha + "\n" +
      "Invitados aproximados: " + inv + "\n" +
      "Me interesa: " + pref;
    $("#mensaje").textContent = msg;
    $("#enviar-wa").href = "https://wa.me/?text=" + encodeURIComponent(msg);
    return msg;
  }

  function setError(id, on, input) {
    $("#" + id).hidden = !on;
    if (input) { if (on) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
  }

  $$('input[name="tipo"]').forEach(function (r) {
    r.addEventListener("change", function () {
      state.tipo = r.value; persist();
      setError("err-tipo", false);
      $(".opciones", $("#paso-1")).classList.remove("is-error");
    });
  });
  $$('input[name="pref"]').forEach(function (r) {
    r.addEventListener("change", function () { state.pref = r.value; persist(); });
  });
  $("#fecha").addEventListener("input", function () { state.fecha = this.value; persist(); if (this.value.trim().length <= 40) setError("err-fecha", false, this); });
  $("#invitados").addEventListener("input", function () { state.invitados = this.value; persist(); if (/^\d+$/.test(this.value.trim()) || !this.value.trim()) setError("err-invitados", false, this); });

  $$("[data-next]").forEach(function (b) {
    b.addEventListener("click", function () {
      var to = parseInt(b.getAttribute("data-next"), 10);
      if (to === 2) {
        var chosen = $('input[name="tipo"]:checked');
        if (!chosen) {
          setError("err-tipo", true);
          $(".opciones", $("#paso-1")).classList.add("is-error");
          $('input[name="tipo"]').focus({ preventScroll: true });
          return;
        }
        state.tipo = chosen.value; persist();
      }
      if (to === 3) {
        var f = $("#fecha"), i = $("#invitados");
        var badF = f.value.trim().length > 40;
        var v = i.value.trim();
        var badI = v !== "" && (!/^\d+$/.test(v) || parseInt(v, 10) <= 0);
        setError("err-fecha", badF, f);
        setError("err-invitados", badI, i);
        if (badF || badI) { (badF ? f : i).focus({ preventScroll: true }); return; }
        state.fecha = f.value; state.invitados = i.value;
        var p = $('input[name="pref"]:checked'); state.pref = p ? p.value : "Solo cotización";
        persist();
      }
      showStep(to, "fwd");
      keepInView();
    });
  });
  $$("[data-back]").forEach(function (b) {
    b.addEventListener("click", function () {
      showStep(parseInt(b.getAttribute("data-back"), 10), "back");
      keepInView();
    });
  });
  function keepInView() {
    var r = cotiza.getBoundingClientRect();
    if (r.top < 0) cotiza.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  }
  cotiza.addEventListener("submit", function (e) { e.preventDefault(); });

  /* Copiar mensaje */
  var copiar = $("#copiar");
  var confirmEl = $("#confirm");
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.opacity = "0"; ta.style.top = "0";
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copied() {
    copiar.classList.add("is-copied");
    $(".copiar-txt", copiar).textContent = "Mensaje copiado";
    confirmEl.textContent = "Mensaje copiado. Pégalo en tu chat con el salón.";
    confirmEl.classList.remove("is-in"); void confirmEl.offsetWidth; confirmEl.classList.add("is-in");
    window.setTimeout(function () { showStep(4, "fwd"); keepInView(); }, reduceMotion.matches ? 300 : 1100);
  }
  function copyFailed() {
    var m = $("#mensaje");
    m.textContent = "Mantén presionado el mensaje para copiarlo.\n\n" + buildMessage();
    var range = document.createRange(); range.selectNodeContents(m);
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  }
  copiar.addEventListener("click", function () {
    var text = buildMessage();
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(copied, function () { if (fallbackCopy(text)) copied(); else copyFailed(); });
    } else if (fallbackCopy(text)) copied(); else copyFailed();
  });

  /* Enviar por WhatsApp (sin número confirmado: selector de WhatsApp sin destinatario) */
  var enviar = $("#enviar-wa");
  enviar.addEventListener("click", function () {
    buildMessage();
    $("#err-envio").hidden = true;
    window.setTimeout(function () { if (!document.hidden) { showStep(4, "fwd"); } }, 900);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && currentStep === 3 && enviar.dataset.clicked === "1") { enviar.dataset.clicked = "0"; showStep(4, "fwd"); }
  });
  enviar.addEventListener("click", function () { enviar.dataset.clicked = "1"; });

  /* ---------- Único CTA fijo ---------- */
  var sticky = $("#sticky-cta");
  var stickyLink = $("#sticky-link");
  var heroCta = $("#hero-cta");
  var heroGone = false;
  var quoteInView = false;
  var fieldFocused = false;

  function updateSticky() {
    var show = heroGone && !quoteInView && !fieldFocused && !visorOpen && !successShown;
    sticky.classList.toggle("is-visible", show);
    sticky.setAttribute("aria-hidden", show ? "false" : "true");
    stickyLink.tabIndex = show ? 0 : -1;
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      heroGone = !en[0].isIntersecting && en[0].boundingClientRect.bottom < 0;
      updateSticky();
    }, { threshold: 0 }).observe(heroCta);
    new IntersectionObserver(function (en) {
      quoteInView = en[0].isIntersecting;
      updateSticky();
    }, { threshold: 0, rootMargin: "0px 0px -20% 0px" }).observe(apartar);
  } else {
    var onScroll = function () {
      heroGone = heroCta.getBoundingClientRect().bottom < 0;
      var q = apartar.getBoundingClientRect();
      quoteInView = q.top < window.innerHeight * 0.8 && q.bottom > 0;
      updateSticky();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  cotiza.addEventListener("focusin", function (e) {
    if (e.target.matches("input[type=text]")) { fieldFocused = true; updateSticky(); }
  });
  cotiza.addEventListener("focusout", function () {
    window.setTimeout(function () {
      fieldFocused = !!(document.activeElement && document.activeElement.matches && document.activeElement.matches("#cotiza input[type=text]"));
      updateSticky();
    }, 60);
  });
  updateSticky();
})();

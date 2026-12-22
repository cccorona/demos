(() => {
  "use strict";

  const STORAGE_KEY = "gran_paraiso_precalificador_v1";
  const MONTHS_ES = {
    "01": "enero", "02": "febrero", "03": "marzo", "04": "abril",
    "05": "mayo", "06": "junio", "07": "julio", "08": "agosto",
    "09": "septiembre", "10": "octubre", "11": "noviembre", "12": "diciembre"
  };
  const DAYS_ES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  // 1. Atmósfera Viva Día / Noche
  const root = document.documentElement;
  const metaTheme = document.getElementById("meta-theme-color");
  const heroImgNoche = document.getElementById("hero-img-noche");
  const heroImgDia = document.getElementById("hero-img-dia");
  const heroCaption = document.getElementById("hero-caption-text");
  const btnDia = document.getElementById("btn-theme-dia");
  const btnNoche = document.getElementById("btn-theme-noche");

  const CAPTIONS = {
    noche: "De noche: salón iluminado y alberca como escenario.",
    dia: "De día: jardín, alberca y fachada con ventanales."
  };

  function setAtmosphere(mode) {
    const isDia = mode === "dia";
    root.setAttribute("data-theme", isDia ? "dia" : "noche");
    if (metaTheme) metaTheme.setAttribute("content", isDia ? "#F3EFE6" : "#0C0A09");
    if (heroImgDia && heroImgNoche) {
      heroImgDia.classList.toggle("is-active", isDia);
      heroImgNoche.classList.toggle("is-active", !isDia);
    }
    if (heroCaption) heroCaption.textContent = isDia ? CAPTIONS.dia : CAPTIONS.noche;
    if (btnDia && btnNoche) {
      btnDia.classList.toggle("is-selected", isDia);
      btnDia.setAttribute("aria-pressed", String(isDia));
      btnNoche.classList.toggle("is-selected", !isDia);
      btnNoche.setAttribute("aria-pressed", String(!isDia));
    }
  }

  if (btnDia) btnDia.addEventListener("click", () => setAtmosphere("dia"));
  if (btnNoche) btnNoche.addEventListener("click", () => setAtmosphere("noche"));

  const swipeZone = document.getElementById("hero-swipe-zone");
  if (swipeZone) {
    let startX = 0;
    swipeZone.addEventListener("touchstart", (e) => { startX = e.changedTouches[0].clientX; }, { passive: true });
    swipeZone.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 48) {
        const current = root.getAttribute("data-theme");
        setAtmosphere(current === "noche" ? "dia" : "noche");
      }
    }, { passive: true });
  }

  // 2. Header auto-hide + Nav active spy
  const header = document.getElementById("site-header");
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (header) {
      if (y > 120 && y > lastY + 6) header.classList.add("is-hidden");
      else if (y < lastY - 6 || y <= 80) header.classList.remove("is-hidden");
    }
    lastY = y;
  }, { passive: true });

  const navLinks = Array.from(document.querySelectorAll(".desktop-nav a"));
  const heroSectionEl = document.getElementById("inicio");
  const sections = [heroSectionEl].concat(navLinks.map((a) => document.querySelector(a.getAttribute("href")))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => link.classList.toggle("is-current", id !== "inicio" && link.dataset.nav === id));
        }
      });
    }, { rootMargin: "-30% 0px -55% 0px" });
    sections.forEach((sec) => navObs.observe(sec));
  }

  // 3. Scroll Reveal
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 4. Pestañas Tu evento con indicador spring
  const tabs = Array.from(document.querySelectorAll(".event-tab"));
  const panels = Array.from(document.querySelectorAll(".event-panel"));
  const tabBar = document.getElementById("tab-active-bar");

  function positionTabBar(activeTab) {
    if (!tabBar || !activeTab) return;
    tabBar.style.width = activeTab.offsetWidth + "px";
    tabBar.style.transform = "translateX(" + activeTab.offsetLeft + "px)";
  }

  function activateEventTab(tab, focusTab) {
    const key = tab.dataset.eventTab;
    tabs.forEach((t) => {
      const isMatch = t === tab;
      t.classList.toggle("is-active", isMatch);
      t.setAttribute("aria-selected", String(isMatch));
      t.tabIndex = isMatch ? 0 : -1;
    });
    panels.forEach((p) => {
      const isMatch = p.dataset.eventPanel === key;
      p.classList.toggle("is-active", isMatch);
      p.hidden = !isMatch;
    });
    positionTabBar(tab);
    if (focusTab) tab.focus();
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activateEventTab(tab, false));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        activateEventTab(tabs[(idx + 1) % tabs.length], true);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        activateEventTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      }
    });
  });

  window.addEventListener("resize", () => {
    const current = tabs.find((t) => t.classList.contains("is-active"));
    positionTabBar(current);
  });
  requestAnimationFrame(() => positionTabBar(tabs[0]));

  // 5. Galería horizontal
  const rail = document.getElementById("gallery-rail");
  const prevBtn = document.getElementById("gallery-prev");
  const nextBtn = document.getElementById("gallery-next");
  const prevText = document.getElementById("gallery-prev-text");
  const nextText = document.getElementById("gallery-next-text");
  const counterEl = document.getElementById("gallery-counter");
  const counterSm = document.getElementById("gallery-counter-sm");
  let currentSlide = 0;

  function getSlides() {
    return Array.from(document.querySelectorAll(".gallery-slide:not([hidden])"));
  }

  function updateGalleryUI(index) {
    const slides = getSlides();
    const total = slides.length;
    currentSlide = Math.max(0, Math.min(index, total - 1));
    const text = (currentSlide + 1) + " / " + total;
    if (counterEl) counterEl.textContent = text;
    if (counterSm) counterSm.textContent = text;
    const atStart = currentSlide <= 0;
    const atEnd = currentSlide >= total - 1;
    [prevBtn, prevText].forEach((b) => { if (b) b.disabled = atStart; });
    [nextBtn, nextText].forEach((b) => { if (b) b.disabled = atEnd; });
  }

  function scrollToSlide(index) {
    const slides = getSlides();
    if (!rail || !slides[index]) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slides[index].scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "start", block: "nearest" });
    updateGalleryUI(index);
  }

  [prevBtn, prevText].forEach((b) => { if (b) b.addEventListener("click", () => scrollToSlide(currentSlide - 1)); });
  [nextBtn, nextText].forEach((b) => { if (b) b.addEventListener("click", () => scrollToSlide(currentSlide + 1)); });

  if (rail) {
    let scrollTick = null;
    rail.addEventListener("scroll", () => {
      clearTimeout(scrollTick);
      scrollTick = setTimeout(() => {
        const slides = getSlides();
        const railLeft = rail.getBoundingClientRect().left;
        let bestIdx = 0;
        let bestDist = Infinity;
        slides.forEach((s, i) => {
          const d = Math.abs(s.getBoundingClientRect().left - railLeft - 20);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        });
        updateGalleryUI(bestIdx);
      }, 70);
    }, { passive: true });
    rail.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") scrollToSlide(currentSlide + 1);
      if (e.key === "ArrowLeft") scrollToSlide(currentSlide - 1);
    });
  }

  document.querySelectorAll(".gallery-slide img").forEach((img) => {
    img.addEventListener("error", () => {
      const slide = img.closest(".gallery-slide");
      if (slide) slide.hidden = true;
      updateGalleryUI(currentSlide);
    });
  });

  // 6. Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  let lastLightboxTrigger = null;

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg) return;
    lastLightboxTrigger = trigger;
    lightboxImg.src = trigger.dataset.lightboxSrc || "";
    lightboxImg.alt = trigger.dataset.lightboxAlt || "";
    if (lightboxCaption) lightboxCaption.textContent = trigger.dataset.lightboxCaption || "";
    lightbox.hidden = false;
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lastLightboxTrigger) lastLightboxTrigger.focus();
  }

  document.querySelectorAll(".photo-trigger").forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(btn));
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

  // 7. FAQ Acordeón
  document.querySelectorAll(".faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const item = btn.closest(".faq-item");
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (item) item.classList.toggle("is-open", !expanded);
      if (panel) panel.hidden = expanded;
    });
  });

  // 8. Pre-calificador 3 pasos
  const state = {
    step: 1,
    eventType: "",
    guests: "",
    dateMode: "month",
    month: "",
    year: "2027",
    exactDate: "",
    pool: "Por definir",
    lastAction: "cotizacion"
  };

  function saveState() {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function loadState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      Object.assign(state, JSON.parse(raw));
    } catch (e) {}
  }

  const stepEls = [
    document.getElementById("q-step-1"),
    document.getElementById("q-step-2"),
    document.getElementById("q-step-3")
  ];
  const stepTitles = [
    document.getElementById("q-step-1-title"),
    document.getElementById("q-step-2-title"),
    document.getElementById("q-step-3-title")
  ];
  const stepLabel = document.getElementById("step-indicator-label");
  const stepHint = document.getElementById("step-indicator-title");
  const progressBar = document.getElementById("progress-bar");
  const progressSegs = Array.from(document.querySelectorAll(".progress-seg"));
  const HINTS = ["Tipo de evento", "Invitados, fecha y alberca", "Tu mensaje"];

  const choiceCards = Array.from(document.querySelectorAll(".choice-card"));
  const guestBtns = Array.from(document.querySelectorAll("[data-guest-choice]"));
  const poolBtns = Array.from(document.querySelectorAll("[data-pool-choice]"));
  const modeMonthBtn = document.getElementById("mode-month");
  const modeExactBtn = document.getElementById("mode-exact");
  const wrapMonth = document.getElementById("wrap-month-field");
  const wrapExact = document.getElementById("wrap-exact-field");
  const inputMonth = document.getElementById("input-month");
  const inputYear = document.getElementById("input-year");
  const inputExactDate = document.getElementById("input-exact-date");
  const infoUnder150 = document.getElementById("info-under-150");
  const errStep1 = document.getElementById("error-step-1");
  const errGuests = document.getElementById("error-guests");
  const errDate = document.getElementById("error-date");
  const previewText = document.getElementById("message-preview-text");
  const demoBox = document.getElementById("demo-handoff-box");
  const copyBtn = document.getElementById("btn-copy-message");
  const copyLabel = document.getElementById("btn-copy-label");

  function formatDateForMessage() {
    if (state.dateMode === "month" && state.month) {
      return MONTHS_ES[state.month] + " de " + state.year;
    }
    if (state.dateMode === "exact" && state.exactDate) {
      const parts = state.exactDate.split("-").map(Number);
      const dt = new Date(parts[0], parts[1] - 1, parts[2]);
      const dayName = DAYS_ES[dt.getDay()];
      const monthName = MONTHS_ES[String(parts[1]).padStart(2, "0")];
      return dayName + " " + parts[2] + " de " + monthName + " de " + parts[0];
    }
    return "Por definir";
  }

  function buildMessage(kind) {
    const fechaTxt = formatDateForMessage();
    const guestsTxt = state.guests ? state.guests + " invitados" : "";
    if (kind === "recorrido") {
      return [
        "Hola, Gran Paraíso. Quiero agendar un recorrido para conocer el salón.",
        "Tipo de evento: " + state.eventType,
        "Invitados: " + guestsTxt,
        "Fecha tentativa: " + fechaTxt,
        "¿Qué día y hora tienen disponible para la visita? (Martes a domingo, 9:00 a 17:00)"
      ].join("\n");
    }
    return [
      "Hola, Gran Paraíso. Quiero cotizar mi evento.",
      "Tipo de evento: " + state.eventType,
      "Invitados: " + guestsTxt,
      "Fecha tentativa: " + fechaTxt,
      "Alberca: " + (state.pool || "Por definir"),
      "¿Me comparten los paquetes vigentes y la disponibilidad?"
    ].join("\n");
  }

  function renderQualifier() {
    choiceCards.forEach((c) => {
      const sel = c.dataset.eventChoice === state.eventType;
      c.classList.toggle("is-selected", sel);
      c.setAttribute("aria-checked", String(sel));
    });
    guestBtns.forEach((b) => {
      const sel = b.dataset.guestChoice === state.guests;
      b.classList.toggle("is-selected", sel);
      b.setAttribute("aria-checked", String(sel));
    });
    if (infoUnder150) infoUnder150.hidden = state.guests !== "Menos de 150";
    poolBtns.forEach((b) => {
      const sel = b.dataset.poolChoice === state.pool;
      b.classList.toggle("is-selected", sel);
      b.setAttribute("aria-checked", String(sel));
    });

    const isMonth = state.dateMode === "month";
    if (modeMonthBtn) {
      modeMonthBtn.classList.toggle("is-active", isMonth);
      modeMonthBtn.setAttribute("aria-pressed", String(isMonth));
    }
    if (modeExactBtn) {
      modeExactBtn.classList.toggle("is-active", !isMonth);
      modeExactBtn.setAttribute("aria-pressed", String(!isMonth));
    }
    if (wrapMonth) wrapMonth.hidden = !isMonth;
    if (wrapExact) wrapExact.hidden = isMonth;

    if (inputMonth && state.month) inputMonth.value = state.month;
    if (inputYear && state.year) inputYear.value = state.year;
    if (inputExactDate && state.exactDate) inputExactDate.value = state.exactDate;

    stepEls.forEach((el, i) => {
      const active = i + 1 === state.step;
      if (el) {
        el.hidden = !active;
        el.classList.toggle("is-active", active);
      }
    });
    if (stepLabel) stepLabel.textContent = "Paso " + state.step + " de 3";
    if (stepHint) stepHint.textContent = HINTS[state.step - 1];
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(state.step));
    progressSegs.forEach((seg, i) => {
      seg.classList.toggle("is-done", i + 1 < state.step);
      seg.classList.toggle("is-active", i + 1 === state.step);
    });

    if (state.step === 3 && previewText) {
      previewText.textContent = buildMessage(state.lastAction);
    }
  }

  function goToStep(stepNum, focusHeading) {
    state.step = stepNum;
    if (stepNum < 3 && demoBox) demoBox.hidden = true;
    saveState();
    renderQualifier();
    if (focusHeading && stepTitles[stepNum - 1]) stepTitles[stepNum - 1].focus();
  }

  choiceCards.forEach((card) => {
    card.addEventListener("click", () => {
      state.eventType = card.dataset.eventChoice || "";
      if (errStep1) errStep1.hidden = true;
      saveState();
      renderQualifier();
    });
  });

  const step1Next = document.getElementById("btn-step1-next");
  if (step1Next) {
    step1Next.addEventListener("click", () => {
      if (!state.eventType) {
        if (errStep1) errStep1.hidden = false;
        if (choiceCards[0]) choiceCards[0].focus();
        return;
      }
      goToStep(2, true);
    });
  }

  guestBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.guests = btn.dataset.guestChoice || "";
      if (errGuests) errGuests.hidden = true;
      saveState();
      renderQualifier();
    });
  });

  poolBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pool = btn.dataset.poolChoice || "Por definir";
      saveState();
      renderQualifier();
    });
  });

  if (modeMonthBtn) {
    modeMonthBtn.addEventListener("click", () => {
      state.dateMode = "month";
      if (errDate) errDate.hidden = true;
      saveState();
      renderQualifier();
    });
  }
  if (modeExactBtn) {
    modeExactBtn.addEventListener("click", () => {
      state.dateMode = "exact";
      if (errDate) errDate.hidden = true;
      saveState();
      renderQualifier();
    });
  }

  if (inputMonth) inputMonth.addEventListener("change", () => { state.month = inputMonth.value; if (errDate) errDate.hidden = true; saveState(); });
  if (inputYear) inputYear.addEventListener("change", () => { state.year = inputYear.value; saveState(); });
  if (inputExactDate) inputExactDate.addEventListener("change", () => { state.exactDate = inputExactDate.value; if (errDate) errDate.hidden = true; saveState(); });

  const step2Back = document.getElementById("btn-step2-back");
  if (step2Back) step2Back.addEventListener("click", () => goToStep(1, true));

  const step2Next = document.getElementById("btn-step2-next");
  if (step2Next) {
    step2Next.addEventListener("click", () => {
      let valid = true;
      if (!state.guests) {
        if (errGuests) errGuests.hidden = false;
        if (guestBtns[0]) guestBtns[0].focus();
        valid = false;
      }
      if (state.dateMode === "month") {
        if (!state.month) {
          if (errDate) { errDate.textContent = "Elige un mes o una fecha aproximada."; errDate.hidden = false; }
          if (valid && inputMonth) inputMonth.focus();
          valid = false;
        }
      } else {
        if (!state.exactDate) {
          if (errDate) { errDate.textContent = "Elige un mes o una fecha aproximada."; errDate.hidden = false; }
          if (valid && inputExactDate) inputExactDate.focus();
          valid = false;
        } else {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const parts = state.exactDate.split("-").map(Number);
          const picked = new Date(parts[0], parts[1] - 1, parts[2]);
          if (picked < today) {
            if (errDate) { errDate.textContent = "Esa fecha ya pasó. Elige una fecha próxima o solo el mes."; errDate.hidden = false; }
            if (valid && inputExactDate) inputExactDate.focus();
            valid = false;
          }
        }
      }
      if (!valid) return;
      state.lastAction = "cotizacion";
      goToStep(3, true);
    });
  }

  const editDataBtn = document.getElementById("btn-edit-data");
  if (editDataBtn) editDataBtn.addEventListener("click", () => goToStep(2, true));

  const sendWaBtn = document.getElementById("btn-send-wa");
  if (sendWaBtn) {
    sendWaBtn.addEventListener("click", () => {
      state.lastAction = "cotizacion";
      if (previewText) previewText.textContent = buildMessage("cotizacion");
      if (demoBox) demoBox.hidden = false;
      if (copyLabel) copyLabel.textContent = "Copiar mensaje";
      if (copyBtn) { copyBtn.classList.remove("is-copied"); copyBtn.focus(); }
    });
  }

  const sendVisitBtn = document.getElementById("btn-send-visit");
  if (sendVisitBtn) {
    sendVisitBtn.addEventListener("click", () => {
      state.lastAction = "recorrido";
      if (previewText) previewText.textContent = buildMessage("recorrido");
      if (demoBox) demoBox.hidden = false;
      if (copyLabel) copyLabel.textContent = "Copiar mensaje";
      if (copyBtn) { copyBtn.classList.remove("is-copied"); copyBtn.focus(); }
    });
  }

  async function copyText(text, btn, labelEl) {
    let ok = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (labelEl) labelEl.textContent = "Mensaje copiado";
    const iconSvg = btn ? btn.querySelector("svg") : null;
    const origSvg = iconSvg ? iconSvg.innerHTML : "";
    if (iconSvg) iconSvg.innerHTML = '<path d="M4.5 10.5L8.2 14.2L15.8 6.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
    if (btn) btn.classList.add("is-copied");
    setTimeout(() => {
      if (labelEl) labelEl.textContent = "Copiar mensaje";
      if (iconSvg && origSvg) iconSvg.innerHTML = origSvg;
      if (btn) btn.classList.remove("is-copied");
    }, 2800);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const txt = (previewText && previewText.textContent) || buildMessage(state.lastAction);
      copyText(txt, copyBtn, copyLabel);
    });
  }

  document.querySelectorAll("[data-preselect-event]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.eventType = btn.dataset.preselectEvent || "";
      state.step = 1;
      if (errStep1) errStep1.hidden = true;
      saveState();
      renderQualifier();
      const target = document.getElementById("cotizar");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });

  // 9. Ubicación: mapa guard + modal recorrido
  const mapGuard = document.getElementById("map-scroll-guard");
  const mapIframe = document.getElementById("location-map-iframe");
  const mapFallback = document.getElementById("map-fallback");
  if (mapGuard) mapGuard.addEventListener("click", () => mapGuard.classList.add("is-unlocked"));
  if (mapIframe) mapIframe.addEventListener("error", () => { if (mapFallback) mapFallback.hidden = false; });

  const visitModal = document.getElementById("visit-modal");
  const visitModalClose = document.getElementById("visit-modal-close");
  const visitModalBackdrop = document.getElementById("visit-modal-backdrop");
  const visitCopyBtn = document.getElementById("btn-copy-visit-modal");
  const visitCopyLabel = document.getElementById("btn-copy-visit-label");
  const visitPreview = document.getElementById("visit-modal-preview");
  const locVisitBtn = document.getElementById("btn-location-visit");

  function openVisitModal() {
    if (!visitModal) return;
    visitModal.hidden = false;
    if (visitCopyBtn) visitCopyBtn.focus();
  }
  function closeVisitModal() {
    if (!visitModal || visitModal.hidden) return;
    visitModal.hidden = true;
    if (locVisitBtn) locVisitBtn.focus();
  }
  if (locVisitBtn) locVisitBtn.addEventListener("click", openVisitModal);
  if (visitModalClose) visitModalClose.addEventListener("click", closeVisitModal);
  if (visitModalBackdrop) visitModalBackdrop.addEventListener("click", closeVisitModal);
  if (visitCopyBtn) visitCopyBtn.addEventListener("click", () => copyText((visitPreview && visitPreview.textContent) || "", visitCopyBtn, visitCopyLabel));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeLightbox(); closeVisitModal(); }
  });

  // 10. Sticky CTA Mobile
  const stickyCta = document.getElementById("sticky-cta");
  const stickyLinks = stickyCta ? Array.from(stickyCta.querySelectorAll("a")) : [];
  const heroSec = document.getElementById("inicio");
  const qualSec = document.getElementById("cotizar");
  const footerSec = document.getElementById("site-footer");

  if ("IntersectionObserver" in window && stickyCta && heroSec && qualSec && footerSec) {
    const hiddenZones = { hero: true, qual: false, footer: false };
    const syncSticky = () => {
      const show = !hiddenZones.hero && !hiddenZones.qual && !hiddenZones.footer;
      stickyCta.classList.toggle("is-visible", show);
      stickyCta.setAttribute("aria-hidden", String(!show));
      stickyLinks.forEach((a) => { a.tabIndex = show ? 0 : -1; });
    };
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.target === heroSec) hiddenZones.hero = e.isIntersecting;
        if (e.target === qualSec) hiddenZones.qual = e.isIntersecting;
        if (e.target === footerSec) hiddenZones.footer = e.isIntersecting;
      });
      syncSticky();
    }, { threshold: 0.08 });
    obs.observe(heroSec);
    obs.observe(qualSec);
    obs.observe(footerSec);
  }

  loadState();
  renderQualifier();
  updateGalleryUI(0);
})();
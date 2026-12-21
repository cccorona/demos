(() => {
  const WA_BASE = "https://wa.me/525518334705?text=";

  const BUILDER_DATA = {
    valoracion: {
      label: "Valoración facial (gratis)",
      serviceLabel: "2. Sesión",
      detailLabel: "3. ¿Qué te gustaría revisar?",
      services: ["Valoración facial sin costo (15 min)"],
      details: ["Primera vez en cabina", "Poros o puntos negros", "Piel seca o sensible", "Quiero saber qué facial me conviene"],
      buildMsg: (srv, det, time) =>
        `Hola Avilas Studio, quiero apartar mi ${srv} (${det.toLowerCase()}). Me queda mejor en horario de ${time.toLowerCase()}. ¿Tienen lugar?`
    },
    cabello: {
      label: "Cabello",
      serviceLabel: "2. Trabajo de cabello",
      detailLabel: "3. Largo aproximado de tu cabello",
      services: ["Balayage / Babylights", "Keratina / Nanoplastia", "Corte y peinado", "Extensiones de cabello", "Botox capilar"],
      details: ["Cabello corto", "Cabello medio", "Cabello largo", "Aún no sé, quiero orientación"],
      buildMsg: (srv, det, time) =>
        `Hola Avilas Studio, quiero cotizar y ver disponibilidad para ${srv} (${det.toLowerCase()}) en horario de ${time.toLowerCase()}.`,
    },
    facial: {
      label: "Facial & Spa",
      serviceLabel: "2. Tratamiento en cabina",
      detailLabel: "3. Objetivo principal",
      services: ["Hidrofacial", "Limpieza profunda facial", "Limpieza de espalda", "Masaje relajante", "Facial para hombre"],
      details: ["Limpieza e hidratación", "Piel sensible o grasa", "Relajarme y quitar tensión", "Primera vez"],
      buildMsg: (srv, det, time) =>
        `Hola Avilas Studio, quiero agendar ${srv} (enfoque: ${det.toLowerCase()}) en horario de ${time.toLowerCase()}. ¿Qué días tienen disponibles?`,
    },
    unas: {
      label: "Uñas & Maquillaje",
      serviceLabel: "2. Servicio",
      detailLabel: "3. ¿Para qué ocasión?",
      services: ["Manicura / Uñas", "Pedicura", "Maquillaje social o de novia", "Diseño de cejas con hilo", "Peinado para evento"],
      details: ["Uso diario", "Evento o fiesta", "Novia / sesión", "Solo consultar disponibilidad"],
      buildMsg: (srv, det, time) =>
        `Hola Avilas Studio, quiero cotizar ${srv} (${det.toLowerCase()}) para horario de ${time.toLowerCase()}. ¿Tienen espacio?`,
    },
    barberia: {
      label: "Barbería",
      serviceLabel: "2. Servicio de barbería",
      detailLabel: "3. ¿Cuándo te gustaría pasar?",
      services: ["Corte caballero", "Barba y perfilado", "Corte infantil", "Facial para hombre"],
      details: ["Entre semana", "Sábado", "Lo antes posible"],
      buildMsg: (srv, det, time) =>
        `Hola Avilas Studio, quiero agendar ${srv} (${det.toLowerCase()}) en horario de ${time.toLowerCase()}. ¿Tienen lugar?`,
    },
    regalo: {
      label: "Tarjeta de regalo",
      serviceLabel: "2. Modalidad",
      detailLabel: "3. ¿Qué quieres regalar?",
      services: ["Tarjeta física personalizada"],
      details: ["Facial o masaje", "Servicio de cabello", "Abierta para que elija al llegar"],
      buildMsg: (srv, det, time) =>
        `Hola Avilas Studio, quiero apartar una ${srv.toLowerCase()} (${det.toLowerCase()}) y pasar a recogerla en horario de ${time.toLowerCase()}. ¿Cómo la aparto?`,
    }
  };

  const TIMES = ["Mañana (10:00–13:00)", "Tarde (13:00–17:00)", "Noche (17:00–20:00)", "A convenir"];

  const SERVICES_CATALOG = [
    // Facial & Spa
    { cat: "facial", area: "Facial & Spa", name: "Valoración facial sin costo (15 min)", desc: "Diagnóstico en cabina para elegir el tratamiento adecuado para tu piel.", cta: "Apartar gratis →", wa: "Hola Avilas Studio, quiero apartar mi valoración facial sin costo de 15 minutos." },
    { cat: "facial", area: "Facial & Spa", name: "Hidrofacial", desc: "Limpieza, exfoliación e hidratación profunda en cabina privada.", wa: "Hola Avilas Studio, quiero cotizar y ver disponibilidad para Hidrofacial." },
    { cat: "facial", area: "Facial & Spa", name: "Limpieza profunda facial", desc: "Extracción cuidadosa con vaporizador y mascarilla calmante.", wa: "Hola Avilas Studio, quiero información y disponibilidad para Limpieza profunda facial." },
    { cat: "facial", area: "Facial & Spa", name: "Limpieza de espalda", desc: "Higiene profunda, exfoliación e hidratación para espalda.", wa: "Hola Avilas Studio, me interesa cotizar una Limpieza de espalda." },
    { cat: "facial", area: "Facial & Spa", name: "Masaje relajante", desc: "Sesión en cabina tranquila para soltar tensión acumulada.", wa: "Hola Avilas Studio, quiero agendar un Masaje relajante. ¿Qué horarios tienen?" },
    // Cabello
    { cat: "cabello", area: "Cabello", name: "Balayage, babylights y coloración", desc: "Diseño de color personalizado cuidando la salud de tu cabello.", wa: "Hola Avilas Studio, quiero cotizar Balayage o coloración de cabello." },
    { cat: "cabello", area: "Cabello", name: "Keratina marroquí y nanoplastia", desc: "Alaciado y control de frizz con brillo duradero.", wa: "Hola Avilas Studio, quiero cotizar Keratina marroquí o Nanoplastia." },
    { cat: "cabello", area: "Cabello", name: "Botox capilar y tratamientos", desc: "Nutrición intensiva para cabello procesado o reseco.", wa: "Hola Avilas Studio, me interesa cotizar Botox capilar o tratamiento hidratante." },
    { cat: "cabello", area: "Cabello", name: "Corte, secado y peinado", desc: "Corte femenino a tu estilo con acabado de salón.", wa: "Hola Avilas Studio, quiero agendar Corte y peinado." },
    { cat: "cabello", area: "Cabello", name: "Extensiones de cabello", desc: "Aplicación y asesoría de largo y tono en el estudio.", wa: "Hola Avilas Studio, quiero cotizar Extensiones de cabello." },
    // Uñas & Maquillaje
    { cat: "unas", area: "Uñas & Maquillaje", name: "Manicura y pedicura", desc: "Limpieza, cuidado de cutícula y aplicación de color o diseño.", wa: "Hola Avilas Studio, quiero agendar Manicura o Pedicura." },
    { cat: "unas", area: "Uñas & Maquillaje", name: "Maquillaje social y de novia", desc: "Preparación de piel y maquillaje de larga duración para tu evento.", wa: "Hola Avilas Studio, quiero cotizar Maquillaje social o de novia." },
    { cat: "unas", area: "Uñas & Maquillaje", name: "Diseño de cejas y depilación con hilo", desc: "Perfilado preciso con hilo para enmarcar tu mirada.", wa: "Hola Avilas Studio, quiero agendar Diseño de cejas o depilación con hilo." },
    // Barbería
    { cat: "barberia", area: "Barbería", name: "Corte caballero y barba", desc: "Corte clásico o desvanecido y perfilado de barba en estación de barbería.", wa: "Hola Avilas Studio, quiero agendar Corte de caballero o barba." },
    { cat: "barberia", area: "Barbería", name: "Corte infantil y facial caballero", desc: "Cortes para los más peques y facial diseñado para piel masculina.", wa: "Hola Avilas Studio, quiero agendar Corte infantil o Facial para caballero." }
  ];

  // --- WhatsApp Builder ---
  const state = {
    area: "cabello",
    service: BUILDER_DATA.cabello.services[0],
    detail: BUILDER_DATA.cabello.details[2],
    time: TIMES[1]
  };

  const areasEl = document.getElementById("builder-areas");
  const servicesEl = document.getElementById("builder-services");
  const detailsEl = document.getElementById("builder-details");
  const timesEl = document.getElementById("builder-times");
  const serviceLabelEl = document.getElementById("builder-service-label");
  const detailLabelEl = document.getElementById("builder-detail-label");
  const previewTextEl = document.getElementById("wa-preview-text");
  const builderCtaEl = document.getElementById("wa-builder-cta");

  function renderButtons(container, items, activeValue, onSelect) {
    container.innerHTML = "";
    items.forEach((item) => {
      const value = typeof item === "string" ? item : item.key;
      const label = typeof item === "string" ? item : item.label;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn" + (value === activeValue ? " is-selected" : "");
      btn.setAttribute("aria-pressed", value === activeValue ? "true" : "false");
      btn.textContent = label;
      btn.addEventListener("click", () => onSelect(value));
      container.appendChild(btn);
    });
  }

  function updateBuilder() {
    const cfg = BUILDER_DATA[state.area];
    serviceLabelEl.textContent = cfg.serviceLabel;
    detailLabelEl.textContent = cfg.detailLabel;

    renderButtons(
      areasEl,
      Object.entries(BUILDER_DATA).map(([key, v]) => ({ key, label: v.label })),
      state.area,
      (key) => {
        state.area = key;
        state.service = BUILDER_DATA[key].services[0];
        state.detail = BUILDER_DATA[key].details[0];
        updateBuilder();
      }
    );

    renderButtons(servicesEl, cfg.services, state.service, (val) => {
      state.service = val;
      updateBuilder();
    });

    renderButtons(detailsEl, cfg.details, state.detail, (val) => {
      state.detail = val;
      updateBuilder();
    });

    renderButtons(timesEl, TIMES, state.time, (val) => {
      state.time = val;
      updateBuilder();
    });

    const msg = cfg.buildMsg(state.service, state.detail, state.time);
    previewTextEl.textContent = msg;
    builderCtaEl.href = WA_BASE + encodeURIComponent(msg);
  }

  if (areasEl) updateBuilder();

  // --- Service Index Tabs ---
  const serviceListEl = document.getElementById("service-list");
  const tabs = Array.from(document.querySelectorAll(".menu-tab"));

  function renderServices(cat) {
    const items = cat === "todos"
      ? SERVICES_CATALOG
      : SERVICES_CATALOG.filter((s) => s.cat === cat);

    serviceListEl.innerHTML = items
      .map(
        (s) => `
        <li class="service-row">
          <div class="service-info">
            ${cat === "todos" ? `<span class="service-area-tag">${s.area}</span>` : ""}
            <h3 class="service-title">${s.name}</h3>
            <p class="service-desc">${s.desc}</p>
          </div>
          <a class="service-cta" href="${WA_BASE}${encodeURIComponent(s.wa)}" target="_blank" rel="noopener noreferrer">
            ${s.cta || "Cotizar por WhatsApp →"}
          </a>
        </li>`
      )
      .join("");
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const cat = tab.dataset.cat;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderServices(cat);
    });
  });

  if (serviceListEl) renderServices("facial");

  // --- Floating WhatsApp visibility ---
  const waFloat = document.getElementById("wa-float");
  if (waFloat) {
    const toggleFloat = () => {
      waFloat.classList.toggle("is-visible", window.scrollY > 420);
    };
    window.addEventListener("scroll", toggleFloat, { passive: true });
    toggleFloat();
  }
})();

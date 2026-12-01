/* Demo conceptual CC-2026-008. Nada se envía a un servidor.
   whatsappNumber vacío: solo vista previa. Formato válido: 52 y 10 dígitos. */
const CONFIG = {
  whatsappNumber: "",
  businessName: "Hacienda La Purísima (Sur 25 #81)",
  demo: true,
};

const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function validWhatsapp(value) {
  if (value == null) return "";
  const digits = String(value).replace(/\D/g, "");
  return /^52\d{10}$/.test(digits) ? digits : "";
}

function formatDate(value) {
  if (!value) return "por definir";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return "por definir";
  const month = MONTHS[Number(match[2]) - 1];
  const day = Number(match[3]);
  if (!month || day < 1 || day > 31) return "por definir";
  return day + " de " + month + " de " + match[1];
}

function visibleFocusable(root) {
  return [...root.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")]
    .filter((el) => !el.disabled && el.getClientRects().length > 0);
}

let lastFocus = null;

function setPageInert(on) {
  document.querySelectorAll("[data-inert]").forEach((el) => {
    el.inert = on;
  });
}

function openModal(modal) {
  lastFocus = document.activeElement;
  modal.hidden = false;
  setPageInert(true);
  document.body.classList.add("no-scroll");
  const items = visibleFocusable(modal);
  (items[0] || modal.querySelector("[role='dialog']")).focus();

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal(modal);
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = visibleFocusable(modal);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  modal._onKey = onKey;
  document.addEventListener("keydown", onKey);
}

function closeModal(modal) {
  if (modal.hidden) return;
  modal.hidden = true;
  document.removeEventListener("keydown", modal._onKey);
  if (!document.querySelector(".modal:not([hidden])")) {
    setPageInert(false);
    document.body.classList.remove("no-scroll");
  }
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function openPreview(text) {
  document.getElementById("preview-text").textContent = text;
  document.getElementById("preview-status").textContent = "";
  openModal(document.getElementById("preview"));
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (fallbackError) {
      return false;
    }
  }
}

function buildMessage() {
  const tipo = document.getElementById("tipo").value;
  const fecha = formatDate(document.getElementById("fecha").value);
  const raw = document.getElementById("invitados").value.trim();
  const invitados = raw === "" ? "por definir" : String(Number(raw));
  const nombre = document.getElementById("nombre").value.replace(/\s+/g, " ").trim() || "por definir";
  return (
    "Hola, quiero solicitar una cotización en Hacienda La Purísima (Sur 25 #81). Evento: " + tipo +
    ". Fecha tentativa: " + fecha +
    ". Invitados aprox.: " + invitados +
    ". Nombre: " + nombre + "."
  );
}

function deliver(message) {
  const text = (CONFIG.demo ? "[Demo de CC Studio] " : "") + message;
  const number = validWhatsapp(CONFIG.whatsappNumber);
  if (!number) {
    openPreview(text);
    return;
  }
  const url = "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
  window.open(url, "_blank", "noopener,noreferrer");
}

function measureChrome() {
  const band = document.getElementById("band");
  const nav = document.querySelector(".nav");
  const bandH = band.hidden ? 0 : band.getBoundingClientRect().height;
  document.documentElement.style.setProperty("--band-h", bandH + "px");
  document.documentElement.style.setProperty("--nav-h", nav.getBoundingClientRect().height + "px");
}

function closeMenu() {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav__toggle");
  nav.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Abrir menú");
}

if (!CONFIG.demo) {
  document.querySelectorAll("[data-review-only]").forEach((el) => el.remove());
}

document.getElementById("dismiss-band").addEventListener("click", () => {
  document.getElementById("band").hidden = true;
  measureChrome();
});

document.querySelector(".nav__toggle").addEventListener("click", () => {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav__toggle");
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  if (open) {
    const first = nav.querySelector(".menu a");
    if (first) first.focus();
  }
});

document.querySelectorAll(".menu a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.querySelector(".nav").classList.contains("is-open")) {
    closeMenu();
    document.querySelector(".nav__toggle").focus();
  }
});

const form = document.getElementById("quote-form");
const tipoError = document.getElementById("tipo-error");
const invitadosError = document.getElementById("invitados-error");

document.querySelectorAll(".type").forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.getAttribute("data-tipo");
    document.getElementById("tipo").value = value;
    document.querySelectorAll(".type").forEach((el) => {
      const on = el === button;
      el.classList.toggle("is-selected", on);
      el.setAttribute("aria-pressed", on ? "true" : "false");
    });
    tipoError.hidden = true;
    document.getElementById("pick-status").textContent = "Elegiste " + value + " para la cotización.";
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const tipo = document.getElementById("tipo").value;
  const raw = document.getElementById("invitados").value.trim();
  let valid = true;
  tipoError.hidden = true;
  invitadosError.hidden = true;
  document.getElementById("tipo").removeAttribute("aria-invalid");
  document.getElementById("invitados").removeAttribute("aria-invalid");

  if (!tipo) {
    tipoError.hidden = false;
    document.getElementById("tipo").setAttribute("aria-invalid", "true");
    valid = false;
  }
  if (raw !== "" && (!/^\d+$/.test(raw) || Number(raw) < 1)) {
    invitadosError.hidden = false;
    document.getElementById("invitados").setAttribute("aria-invalid", "true");
    valid = false;
  }
  if (!valid) {
    (tipo ? document.getElementById("invitados") : document.getElementById("tipo")).focus();
    return;
  }
  deliver(buildMessage());
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal(modal);
  });
  modal.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => closeModal(modal));
  });
});

document.getElementById("preview-copy").addEventListener("click", async () => {
  const text = document.getElementById("preview-text").textContent;
  const ok = await copyText(text);
  const status = document.getElementById("preview-status");
  if (ok) {
    status.textContent = "Mensaje copiado.";
    return;
  }
  status.textContent = "No se pudo copiar solo. El mensaje quedó seleccionado.";
  const node = document.getElementById("preview-text");
  const range = document.createRange();
  range.selectNodeContents(node);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
});

const gallery = [...document.querySelectorAll("[data-gallery]")];
let galleryIndex = 0;

function renderGallery() {
  document.getElementById("lb-count").textContent = (galleryIndex + 1) + " de " + gallery.length;
  document.getElementById("lb-prev").disabled = galleryIndex === 0;
  document.getElementById("lb-next").disabled = galleryIndex === gallery.length - 1;
}

function stepGallery(delta) {
  galleryIndex = Math.max(0, Math.min(gallery.length - 1, galleryIndex + delta));
  renderGallery();
}

gallery.forEach((item, index) => {
  item.addEventListener("click", () => {
    galleryIndex = index;
    renderGallery();
    openModal(document.getElementById("lightbox"));
  });
});

document.getElementById("lb-prev").addEventListener("click", () => stepGallery(-1));
document.getElementById("lb-next").addEventListener("click", () => stepGallery(1));
document.getElementById("lightbox").addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") stepGallery(1);
  if (event.key === "ArrowLeft") stepGallery(-1);
});

const track = document.getElementById("espacios-track");

function scrollSpaces(direction) {
  const card = track.querySelector(".space");
  const styles = window.getComputedStyle(track);
  const gap = parseFloat(styles.columnGap || styles.gap || "12") || 12;
  const delta = card.getBoundingClientRect().width + gap;
  track.scrollBy({ left: direction * delta, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function updateSpaces() {
  const max = track.scrollWidth - track.clientWidth - 4;
  document.getElementById("prev-space").disabled = track.scrollLeft <= 4;
  document.getElementById("next-space").disabled = track.scrollLeft >= max;
}

document.getElementById("prev-space").addEventListener("click", () => scrollSpaces(-1));
document.getElementById("next-space").addEventListener("click", () => scrollSpaces(1));
track.addEventListener("scroll", updateSpaces);
track.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    scrollSpaces(1);
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    scrollSpaces(-1);
  }
});

const dock = document.querySelector(".dock");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      dock.classList.toggle("is-hidden", entry.isIntersecting);
    });
  }, { threshold: 0.35 });
  observer.observe(document.getElementById("quote-form"));
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  });
});

updateSpaces();
measureChrome();
window.addEventListener("resize", () => {
  measureChrome();
  updateSpaces();
});
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureChrome);

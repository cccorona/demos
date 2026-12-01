/* Cotización por WhatsApp. Misma regla en las tres demos:
   whatsappNumber vacío o demo true → no se arma ninguna URL.
   Número 52 y 10 dígitos, con demo false → abre wa.me.
   El mensaje no lleva prefijo. */
const CONFIG = {
  whatsappNumber: "",
  demo: true,
};

const MAPS = "https://www.google.com/maps/search/?api=1&query=La%20Loma%20Garden%20Events%20Carretera%20San%20Ram%C3%B3n%20km%200.5%20Huixquilucan";

const form = document.querySelector("#form");
const fecha = document.querySelector("#fecha");
const sinFecha = document.querySelector("#sin-fecha");
const errorBox = document.querySelector("#form-error");
const sheet = document.querySelector("#sheet");
const sheetMsg = document.querySelector("#sheet-msg");
const copyBtn = document.querySelector("#copy");
const dock = document.querySelector(".dock");
const pano = document.querySelector("#pano");
const track = document.querySelector("#pano-track");
const hint = document.querySelector("#pano-hint");
const shareBtn = document.querySelector("#share");
const shareNote = document.querySelector("#share-note");
const motionOK = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = window.matchMedia("(min-width: 960px)");

sinFecha.addEventListener("change", () => {
  fecha.disabled = sinFecha.checked;
  if (sinFecha.checked) fecha.value = "";
});

function validWhatsapp(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return /^52\d{10}$/.test(digits) ? digits : "";
}

function formatFecha() {
  if (sinFecha.checked || !fecha.value) return "aún no sé";
  const [y, m, d] = fecha.value.split("-");
  if (!y || !m || !d) return "aún no sé";
  return d + "/" + m + "/" + y;
}

function checked(name) {
  const el = form.querySelector('input[name="' + name + '"]:checked');
  return el ? el.value : "";
}

function showError(text) {
  errorBox.hidden = !text;
  errorBox.textContent = text || "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const tipo = checked("tipo");
  const preferencia = checked("preferencia");
  const nombre = document.querySelector("#nombre").value.trim().replace(/\s+/g, " ");
  const n = parseInt(document.querySelector("#invitados").value, 10);
  if (!tipo) return showError("Elige el tipo de evento.");
  if (!sinFecha.checked && !fecha.value) return showError("Indica una fecha o marca que aún no la sabes.");
  if (!Number.isFinite(n) || n < 1) return showError("Indica los invitados aproximados.");
  if (!preferencia) return showError("Elige aire libre, bajo techo o las dos.");
  if (!nombre) return showError("Escribe tu nombre.");
  showError("");
  const message = "Hola, me interesa La Loma Garden Events para un evento. Tipo: " + tipo + ". Fecha: " + formatFecha() + ". Invitados aprox.: " + n + ". Preferencia: " + preferencia + ". Soy " + nombre + ".";
  const number = validWhatsapp(CONFIG.whatsappNumber);
  if (!number || CONFIG.demo) {
    sheetMsg.textContent = message;
    copyBtn.textContent = "Copiar mensaje";
    if (!sheet.open) sheet.showModal();
    return;
  }
  const url = "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
  window.open(url, "_blank", "noopener");
});

copyBtn.addEventListener("click", async () => {
  const text = sheetMsg.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  copyBtn.textContent = "Mensaje copiado";
});

document.querySelector("#sheet-close").addEventListener("click", () => sheet.close());

shareBtn.addEventListener("click", async () => {
  const payload = {
    title: "La Loma Garden Events",
    text: "La Loma Garden Events, Carretera San Ramón km 0.5, Col. San Ramón, Huixquilucan",
    url: MAPS,
  };
  if (navigator.share) {
    try {
      await navigator.share(payload);
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(MAPS);
    shareNote.textContent = "Enlace copiado.";
  } catch (err) {
    shareNote.textContent = MAPS;
  }
});

let panX = 0;
let dragging = false;

function overflow() {
  return Math.max(0, track.scrollWidth - pano.clientWidth);
}

function setPan(x) {
  const max = overflow();
  panX = Math.max(-max, Math.min(0, x));
  track.style.transform = "translateX(" + panX + "px)";
}

function armPan() {
  if (wide.matches) {
    track.style.animation = "none";
    track.style.transform = "";
    pano.classList.remove("is-pan");
    return;
  }
  const max = overflow();
  if (motionOK || pano.dataset.dragged) {
    track.style.animation = "none";
    pano.classList.remove("is-pan");
    if (!pano.dataset.dragged) setPan(-Math.round(max * 0.72));
    if (hint) hint.hidden = true;
    return;
  }
  track.style.animation = "";
  track.style.transform = "";
  pano.style.setProperty("--pan", "-" + max + "px");
  pano.classList.add("is-pan");
}

pano.addEventListener("pointerdown", (event) => {
  if (wide.matches) return;
  dragging = true;
  pano.dataset.x = String(event.clientX);
  pano.dataset.y = String(event.clientY);
  pano.dataset.origin = String(panX);
  pano.dataset.lock = "";
});

pano.addEventListener("pointermove", (event) => {
  if (!dragging || wide.matches) return;
  const dx = event.clientX - Number(pano.dataset.x);
  const dy = event.clientY - Number(pano.dataset.y);
  if (!pano.dataset.lock) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      dragging = false;
      return;
    }
    pano.dataset.lock = "x";
    pano.dataset.dragged = "1";
    pano.setPointerCapture(event.pointerId);
    const computed = getComputedStyle(track).transform;
    if (computed && computed !== "none") {
      const match = computed.match(/matrix\(([^)]+)\)/);
      panX = match ? parseFloat(match[1].split(",")[4]) : panX;
      pano.dataset.origin = String(panX);
    }
    track.style.animation = "none";
    pano.classList.remove("is-pan");
    if (hint) hint.hidden = true;
  }
  setPan(Number(pano.dataset.origin) + dx);
});

function endDrag() { dragging = false; }
pano.addEventListener("pointerup", endDrag);
pano.addEventListener("pointercancel", endDrag);

pano.addEventListener("keydown", (event) => {
  if (wide.matches) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  track.style.animation = "none";
  pano.classList.remove("is-pan");
  const step = Math.round(pano.clientWidth * 0.4);
  setPan(panX + (event.key === "ArrowLeft" ? step : -step));
});

if ("IntersectionObserver" in window) {
  let formOn = false;
  let heroOn = true;
  const syncDock = () => dock.classList.toggle("is-hidden", formOn || heroOn);
  new IntersectionObserver(([entry]) => {
    heroOn = entry.isIntersecting;
    syncDock();
  }, { threshold: 0.5 }).observe(document.querySelector(".hero .btn"));
  new IntersectionObserver(([entry]) => {
    formOn = entry.isIntersecting;
    syncDock();
  }, { threshold: 0.3 }).observe(document.querySelector("#cotizar"));
  syncDock();
}

window.addEventListener("resize", armPan);
window.addEventListener("load", armPan);
armPan();

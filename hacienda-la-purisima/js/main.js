/* Cotización por WhatsApp. Misma regla en las tres demos:
   whatsappNumber vacío o demo true → no se arma ninguna URL.
   Número 52 y 10 dígitos, con demo false → abre wa.me.
   El mensaje no lleva prefijo. */
const CONFIG = {
  whatsappNumber: "",
  demo: true,
};

const form = document.querySelector("#form");
const fecha = document.querySelector("#fecha");
const sinFecha = document.querySelector("#sin-fecha");
const errorBox = document.querySelector("#form-error");
const sheet = document.querySelector("#sheet");
const sheetMsg = document.querySelector("#sheet-msg");
const copyBtn = document.querySelector("#copy");
const dock = document.querySelector(".dock");
const frame = document.querySelector("#compare");
const day = document.querySelector("#compare-day");
const dayImg = document.querySelector("#compare-day-img");
const range = document.querySelector("#compare-range");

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
  const capilla = checked("capilla");
  const visita = checked("visita");
  const nombre = document.querySelector("#nombre").value.trim().replace(/\s+/g, " ");
  const n = parseInt(document.querySelector("#invitados").value, 10);
  if (!tipo) return showError("Elige el tipo de evento.");
  if (!sinFecha.checked && !fecha.value) return showError("Indica una fecha o marca que aún no la sabes.");
  if (!Number.isFinite(n) || n < 1) return showError("Indica los invitados aproximados.");
  if (!capilla) return showError("Indica si quieres ceremonia en la capilla.");
  if (!visita) return showError("Indica si quieres visitar el lugar.");
  if (!nombre) return showError("Escribe tu nombre.");
  showError("");
  const parking = document.querySelector("#estacionamiento").checked ? " Pido info de estacionamiento." : "";
  const message = "Hola, me interesa Hacienda La Purísima (Sur 25 #81). Evento: " + tipo + ". Fecha: " + formatFecha() + ". Invitados aprox.: " + n + ". Ceremonia en capilla: " + capilla + ". Visita: " + visita + "." + parking + " Soy " + nombre + ".";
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

function layoutCompare() {
  dayImg.style.width = frame.clientWidth + "px";
  dayImg.style.height = frame.clientHeight + "px";
  day.style.width = range.value + "%";
}

range.addEventListener("input", layoutCompare);
window.addEventListener("resize", layoutCompare);
window.addEventListener("load", layoutCompare);
layoutCompare();

const jumps = [...document.querySelectorAll("[data-jump]")];
const stops = ["parada-1", "parada-2", "parada-3", "parada-4", "parada-5", "parada-6", "visita"].map((id) => document.getElementById(id));

if ("IntersectionObserver" in window) {
  const watch = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      jumps.forEach((link) => {
        if (link.dataset.jump === entry.target.id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-40% 0px -45% 0px", threshold: 0.01 });
  stops.forEach((stop) => watch.observe(stop));

  const quoteWatch = new IntersectionObserver(([entry]) => {
    dock.classList.toggle("is-hidden", entry.isIntersecting);
  }, { threshold: 0.25 });
  quoteWatch.observe(document.querySelector("#visita"));
}

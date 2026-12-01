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
const invitados = document.querySelector("#invitados");
const errorBox = document.querySelector("#form-error");
const sheet = document.querySelector("#sheet");
const sheetMsg = document.querySelector("#sheet-msg");
const copyBtn = document.querySelector("#copy");
const dock = document.querySelector(".dock");
const chapters = [...document.querySelectorAll(".chapter")];
const segs = [...document.querySelectorAll(".stories-bar span")];

sinFecha.addEventListener("change", () => {
  fecha.disabled = sinFecha.checked;
  if (sinFecha.checked) fecha.value = "";
});

document.querySelector("#minus").addEventListener("click", () => nudge(-10));
document.querySelector("#plus").addEventListener("click", () => nudge(10));

function nudge(delta) {
  const current = parseInt(invitados.value, 10);
  const base = Number.isFinite(current) ? current : 0;
  const next = Math.max(0, base + delta);
  invitados.value = next ? String(next) : "";
}

function validWhatsapp(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return /^52\d{10}$/.test(digits) ? digits : "";
}

function formatFecha() {
  if (sinFecha.checked || !fecha.value) return "por definir";
  const [y, m, d] = fecha.value.split("-");
  if (!y || !m || !d) return "por definir";
  return d + "/" + m + "/" + y;
}

function showError(text) {
  errorBox.hidden = !text;
  errorBox.textContent = text || "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const tipo = (form.querySelector('input[name="tipo"]:checked') || {}).value || "";
  const nombre = document.querySelector("#nombre").value.trim().replace(/\s+/g, " ");
  const n = parseInt(invitados.value, 10);
  if (!tipo) return showError("Elige qué celebras.");
  if (!sinFecha.checked && !fecha.value) return showError("Indica una fecha o marca que aún no la tienes.");
  if (!Number.isFinite(n) || n < 1) return showError("Indica los invitados aproximados.");
  if (!nombre) return showError("Escribe tu nombre.");
  showError("");
  const message = "Hola, quiero cotizar en Salón Brindis. Evento: " + tipo + ". Fecha: " + formatFecha() + ". Invitados aprox.: " + n + ". Soy " + nombre + ".";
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

if ("IntersectionObserver" in window) {
  const chapterWatch = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const index = chapters.indexOf(entry.target);
      segs.forEach((seg, i) => seg.classList.toggle("is-done", i <= index));
    });
  }, { threshold: 0.55 });
  chapters.forEach((chapter) => chapterWatch.observe(chapter));

  const quoteWatch = new IntersectionObserver(([entry]) => {
    dock.classList.toggle("is-hidden", entry.isIntersecting);
  }, { threshold: 0.28 });
  quoteWatch.observe(document.querySelector("#cotizar"));
}

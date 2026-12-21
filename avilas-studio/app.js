(() => {
  // 1. Acordeón accesible en Servicios (primera categoría abierta por defecto)
  const accList = document.querySelector("[data-accordion]");
  if (accList) {
    const items = Array.from(accList.querySelectorAll(".acc-item"));
    items.forEach((item) => {
      const btn = item.querySelector(".acc-trigger");
      const panel = item.querySelector(".acc-panel");
      if (!btn || !panel) return;

      btn.addEventListener("click", () => {
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        // Cerrar los demás para mantener el scroll ágil en móvil
        items.forEach((other) => {
          const ob = other.querySelector(".acc-trigger");
          const op = other.querySelector(".acc-panel");
          if (!ob || !op) return;
          if (other === item) {
            const next = !isOpen;
            ob.setAttribute("aria-expanded", String(next));
            op.hidden = !next;
            other.classList.toggle("is-open", next);
          } else {
            ob.setAttribute("aria-expanded", "false");
            op.hidden = true;
            other.classList.remove("is-open");
          }
        });
      });
    });
  }

  // 2. Copiar el número de teléfono
  const copyBtn = document.getElementById("copy-phone-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const phone = copyBtn.getAttribute("data-phone") || "+52 55 1833 4705";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(phone);
          copyBtn.textContent = "Copiado";
          setTimeout(() => {
            copyBtn.textContent = "Copiar";
          }, 2200);
        }
      } catch {
        // Sin acceso al portapapeles: el número sigue visible junto al botón.
      }
    });
  }
})();

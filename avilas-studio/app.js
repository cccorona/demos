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

  // 2. Feedback visual y accesible al tocar opciones de Agenda en un toque
  const feedbackEl = document.getElementById("wa-feedback");
  const quickRows = document.querySelectorAll(".quick-row");
  quickRows.forEach((row) => {
    row.addEventListener("click", () => {
      quickRows.forEach((r) => r.classList.remove("is-selected"));
      row.classList.add("is-selected");
      const label = row.getAttribute("data-wa-label") || "tu mensaje";
      if (feedbackEl) {
        feedbackEl.innerHTML =
          'Abriendo WhatsApp para <strong>' +
          label +
          '</strong>… Si no se abre, escríbenos al <strong>+52 55 1833 4705</strong>.';
      }
    });
  });

  // 3. Copiar teléfono como respaldo
  const copyBtn = document.getElementById("copy-phone-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const phone = copyBtn.getAttribute("data-phone") || "+52 55 1833 4705";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(phone);
          copyBtn.textContent = "Número copiado";
          setTimeout(() => {
            copyBtn.textContent = "Copiar número";
          }, 2200);
        }
      } catch {
        if (feedbackEl) {
          feedbackEl.innerHTML = "Número de WhatsApp y teléfono: <strong>+52 55 1833 4705</strong>";
        }
      }
    });
  }
})();

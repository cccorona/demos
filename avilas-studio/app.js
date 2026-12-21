(() => {
  // Mobile menu
  const menuBtn = document.querySelector(".menu-btn");
  const mobileMenu = document.getElementById("menu-movil");
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
    };
    menuBtn.addEventListener("click", () => {
      const open = menuBtn.getAttribute("aria-expanded") === "true";
      mobileMenu.hidden = open;
      menuBtn.setAttribute("aria-expanded", String(!open));
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileMenu.hidden) closeMenu();
    });
  }

  // Service category tabs
  const filters = [...document.querySelectorAll(".filter")];
  const cards = [...document.querySelectorAll(".svc-card")];
  if (filters.length && cards.length) {
    const applyFilter = (cat) => {
      filters.forEach((btn) => {
        const active = btn.dataset.filter === cat;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      cards.forEach((card) => {
        card.hidden = cat !== "todos" && card.dataset.cat !== cat;
      });
    };
    filters.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter || "facial"));
    });
  }

  // Native dialog lightbox for Lookbook
  const dialog = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-cap");
  const lbClose = dialog ? dialog.querySelector(".lb-close") : null;
  if (dialog && lbImg && lbCap) {
    document.querySelectorAll(".gal-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.getAttribute("data-full");
        const cap = btn.getAttribute("data-caption") || "";
        if (!src) return;
        lbImg.src = src;
        lbImg.alt = cap;
        lbCap.textContent = cap;
        if (typeof dialog.showModal === "function") dialog.showModal();
      });
    });
    if (lbClose) lbClose.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
  // Show compact floating WhatsApp button on mobile after scrolling past the hero
  const waFloat = document.querySelector(".wa-float");
  if (waFloat) {
    const syncFloat = () => {
      waFloat.classList.toggle("is-visible", window.scrollY > 360);
    };
    window.addEventListener("scroll", syncFloat, { passive: true });
    syncFloat();
  }
})();

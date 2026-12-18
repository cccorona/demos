(() => {
  // Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Class category filter
  const filterBtns = Array.from(document.querySelectorAll(".filter-pill"));
  const classCards = Array.from(document.querySelectorAll(".class-card"));
  function applyClassFilter(filter) {
    filterBtns.forEach((b) => {
      const active = (b.dataset.filter || "all") === filter;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    classCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !match);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyClassFilter(btn.dataset.filter || "all");
    });
  });

  // Phones open on the signature Cardio & Bici set (data-filter="cardio").
  // Desktop keeps "Todas (10)" from the markup.
  if (window.innerWidth < 640) {
    applyClassFilter("cardio");
  }

  // "Ver las 10 clases" must reveal every discipline, even on mobile.
  document.querySelectorAll('a[href="#clases"]').forEach((link) => {
    const label = (link.textContent || "").replace(/\s+/g, " ").trim();
    if (label !== "Ver las 10 clases") return;
    link.addEventListener("click", () => {
      applyClassFilter("all");
    });
  });

  // Gallery Lightbox
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let currentIdx = 0;

  function openLightbox(idx) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    currentIdx = (idx + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIdx];
    lightboxImg.src = item.dataset.full || "";
    lightboxImg.alt = item.querySelector("img")?.alt || "Foto de Angel Fit";
    lightboxCaption.textContent = item.dataset.caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener("click", () => openLightbox(idx));
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => openLightbox(currentIdx - 1));
  lightboxNext?.addEventListener("click", () => openLightbox(currentIdx + 1));

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightbox(currentIdx - 1);
    if (e.key === "ArrowRight") openLightbox(currentIdx + 1);
  });
})();

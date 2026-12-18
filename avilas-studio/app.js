(function () {
  "use strict";
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Menú móvil
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu-movil");
  function closeMenu() {
    if (!menu || !menuBtn) return;
    menu.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menú");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menu.hidden = open;
      menuBtn.setAttribute("aria-expanded", String(!open));
      menuBtn.setAttribute("aria-label", open ? "Abrir menú" : "Cerrar menú");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Filtros de servicios: en móvil (<640px) arranca en "Facial & Spa"; en >=640px arranca en "Todos".
  var filters = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".svc"));
  function applyFilter(name) {
    filters.forEach(function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-filter") === name));
    });
    cards.forEach(function (c) {
      var show = name === "todos" || c.getAttribute("data-cat") === name;
      c.hidden = !show;
    });
  }
  filters.forEach(function (b) {
    b.addEventListener("click", function () { applyFilter(b.getAttribute("data-filter")); });
  });
  var desktop = window.matchMedia("(min-width: 640px)");
  applyFilter(desktop.matches ? "todos" : "facial");

  // Lightbox
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lastFocus = null;
  document.querySelectorAll(".gal-item").forEach(function (item) {
    item.addEventListener("click", function () {
      if (!lb || typeof lb.showModal !== "function") return;
      lastFocus = item;
      lbImg.src = item.getAttribute("data-full");
      lbImg.alt = item.getAttribute("data-alt") || "";
      lb.showModal();
    });
  });
  if (lb) {
    lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("close", function () { if (lastFocus) lastFocus.focus(); });
  }
})();

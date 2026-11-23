// Barra de navegación compartida. Cada página dice cuál está activa con <body data-nav="...">
(function () {
  const items = [
    { id: "armario", href: "armario.html", label: "Armario",
      svg: '<path d="M12 6a2 2 0 1 1 2 2c-1 .4-2 1-2 2v1M12 11l9 6a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 17l9-6z"/>' },
    { id: "tiendas", href: "inicio.html", label: "Tiendas",
      svg: '<path d="M5 8h14l-1 12H6L5 8zM9 8a3 3 0 0 1 6 0"/>' },
    { id: "market", href: "marketplace.html", label: "Marketplace",
      svg: '<rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12M8 12l3 3 4-5"/>' },
    { id: "ia", href: "#", label: "Ideas IA",
      svg: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>' },
    { id: "perfil", href: "#", label: "Perfil",
      svg: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18c1.5-2.5 3.2-3.5 5.5-3.5s4 1 5.5 3.5"/>' }
  ];

  const activo = document.body.dataset.nav;
  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.innerHTML = items.map(i =>
    `<a href="${i.href}" class="${i.id === activo ? "activo" : ""}" aria-label="${i.label}">
       <svg viewBox="0 0 24 24">${i.svg}</svg>
     </a>`
  ).join("");
  document.body.appendChild(nav);
})();
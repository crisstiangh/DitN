/* ===========================================================
   app.js  ·  se carga en TODAS las páginas (en el <head>)
   1) Aplica las preferencias de accesibilidad guardadas
   2) Dibuja la barra de navegación inferior
   3) Abre la ficha de una prenda al tocarla (data-prenda="id")
   =========================================================== */
(function () {
  const KEY = "dn-prefs";
  let p = { tema: "oscuro", dalt: "", escala: 1 };
  try { p = Object.assign(p, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}

  const raiz = document.documentElement;
  function aplicar() {
    raiz.dataset.tema = p.tema;
    if (p.dalt) raiz.dataset.dalt = p.dalt; else delete raiz.dataset.dalt;
    raiz.style.setProperty("--escala", p.escala);
    // Tamaño de interfaz -> cuántas columnas se ven en las cuadrículas: 1 = normal (3 col), 2 = grande (2 col), 3 = muy grande (lista)
    raiz.dataset.tam = p.escala < 1.1 ? "1" : (p.escala < 1.25 ? "2" : "3");
  }
  aplicar();

  // Lo usa la pantalla de Ajustes: DN.set("tema", "claro")
  window.DN = {
    prefs: () => Object.assign({}, p),
    set(clave, valor) {
      p[clave] = valor;
      try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
      aplicar();
    }
  };

  const items = [
    { id: "armario", href: "armario.html",     txt: "Inicio",   ico: "ico-armario" },
    { id: "tiendas", href: "inicio.html",      txt: "Compra",   ico: "ico-bolsa" },
    { id: "market",  href: "marketplace.html", txt: "Re-venta", ico: "ico-reventa" },
    { id: "ia",      href: "asistente.html",   txt: "IA",       ico: "ico-ia" },
    { id: "perfil",  href: "ajustes.html",     txt: "Perfil",   ico: "ico-perfil" }
  ];

  // Refracción del cristal (Chrome); en otros navegadores se ignora sin problema
  const svg = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lg-refrac" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4" result="ruido"/>
    <feGaussianBlur in="ruido" stdDeviation="2" result="suave"/>
    <feDisplacementMap in="SourceGraphic" in2="suave" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;

  // Cambio de pantalla con transición: la pantalla se desvanece y después se navega
  function ir(url) {
    if (raiz.classList.contains("saliendo")) return;
    raiz.classList.add("saliendo");
    setTimeout(() => { window.location.href = url; }, 170);
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    const a = e.target.closest("a[href]");
    if (!a) return;
    const h = a.getAttribute("href");
    if (!h || h.startsWith("#") || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    ir(a.href);
  });
  window.addEventListener("pageshow", (e) => { if (e.persisted) raiz.classList.remove("saliendo"); });

  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("afterbegin", svg);
    const activo = document.body.dataset.nav;
    if (activo !== "ninguno") {
      const nav = document.createElement("nav");
      nav.className = "nav";
      const idx = items.findIndex(i => i.id === activo);
      nav.innerHTML = '<i class="burbuja"></i>' + items.map(i =>
        `<a href="${i.href}" class="${i.id === activo ? "activo" : ""}" aria-label="${i.txt}">
           <img src="img/${i.ico}.png" alt=""><span>${i.txt}</span>
         </a>`).join("");
      // La burbuja se desliza desde el icono de la pantalla anterior hasta el actual
      let prev = idx;
      try { const g = sessionStorage.getItem("dn-nav"); if (g !== null && g !== "") prev = Number(g); } catch (e) {}
      nav.style.setProperty("--i", prev);
      document.body.appendChild(nav);
      requestAnimationFrame(() => requestAnimationFrame(() => nav.style.setProperty("--i", idx)));
      try { sessionStorage.setItem("dn-nav", idx); } catch (e) {}
    }
    // Tocar una prenda con data-prenda abre su ficha
    document.addEventListener("click", (e) => {
      const el = e.target.closest("[data-prenda]");
      if (el) { ir("prenda.html?id=" + el.dataset.prenda); return; }
      // Prenda de catálogo de una tienda -> pantalla de compra: data-comprar="zara:z-bolso"
      const cp = e.target.closest("[data-comprar]");
      if (cp) { const [tienda, id] = cp.dataset.comprar.split(":"); ir("comprar.html?t=" + tienda + "&p=" + id); return; }
      // Prenda nueva de una tienda: data-tienda="zara:z-bolso" -> catálogo de la tienda
      const t = e.target.closest("[data-tienda]");
      if (t) { const [tienda, id] = t.dataset.tienda.split(":"); ir("marca.html?t=" + tienda + (id ? "&p=" + id : "")); }
    });
  });
})();

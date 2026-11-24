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

  document.addEventListener("DOMContentLoaded", () => {
    const activo = document.body.dataset.nav;
    if (activo !== "ninguno") {
      const nav = document.createElement("nav");
      nav.className = "nav";
      nav.innerHTML = items.map(i =>
        `<a href="${i.href}" class="${i.id === activo ? "activo" : ""}" aria-label="${i.txt}">
           <img src="img/${i.ico}.png" alt=""><span>${i.txt}</span>
         </a>`).join("");
      document.body.appendChild(nav);
    }
    // Tocar una prenda con data-prenda abre su ficha
    document.addEventListener("click", (e) => {
      const el = e.target.closest("[data-prenda]");
      if (el) window.location.href = "prenda.html?id=" + el.dataset.prenda;
    });
  });
})();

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

  // Ruta del motor Liquid Glass (js/liquidglass/).
  const LG_URL = (document.currentScript && document.currentScript.src)
    ? new URL("liquidglass/components.js", document.currentScript.src).href : null;

  const items = [
    { id: "armario", href: "armario.html",     txt: "Inicio",   ico: "ico-armario" },
    { id: "tiendas", href: "inicio.html",      txt: "Compra",   ico: "ico-bolsa" },
    { id: "market",  href: "marketplace.html", txt: "Re-venta", ico: "ico-reventa" },
    { id: "ia",      href: "asistente.html",   txt: "IA",       ico: "ico-ia" },
    { id: "perfil",  href: "ajustes.html",     txt: "Perfil",   ico: "ico-perfil" }
  ];

  /* El motor del cristal y los iconos se piden en cuanto carga este script, antes de que exista el menú,
     para que en cada pantalla el menú nazca ya completo (sin iconos que aparecen tarde ni cambio de aspecto). */
  const lgCarga = LG_URL ? import(LG_URL) : Promise.reject(new Error("sin ruta"));
  lgCarga.catch(() => {});
  const precarga = items.map(i => { const im = new Image(); im.src = new URL("img/" + i.ico + ".png", document.baseURI).href; return im; });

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

  /* ---------------------------------------------------------------
     Carrusel horizontal (los "···" del prototipo)
     carrusel(elemento, elementoPuntos) -> el elemento contiene .pagina
     Se desliza con el dedo; con el ratón también se puede arrastrar.
     Devuelve { actualizar(), ir(0) } para cuando cambia el contenido.
     --------------------------------------------------------------- */
  window.carrusel = function (el, puntos) {
    const paginas = () => Math.max(1, Math.round(el.scrollWidth / Math.max(1, el.clientWidth)));
    const actual = () => Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    function pintarPuntos() {
      if (!puntos) return;
      const n = paginas(), a = actual();
      puntos.hidden = n < 2;
      puntos.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i === a ? "on" : ""}" data-p="${i}"></i>`).join("");
    }
    let raf = 0;
    el.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pintarPuntos); }, { passive: true });
    if (puntos) puntos.addEventListener("click", (e) => {
      const i = e.target.closest("i"); if (i) el.scrollTo({ left: Number(i.dataset.p) * el.clientWidth, behavior: "smooth" });
    });
    // Arrastrar con el ratón (en el móvil ya funciona el dedo)
    let abajo = false, x0 = 0, s0 = 0, movido = false, p0 = 0, dxU = 0;
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      abajo = true; movido = false; x0 = e.clientX; s0 = el.scrollLeft; p0 = actual(); dxU = 0; el.style.scrollSnapType = "none"; el.classList.add("arrastrando-c");
    });
    window.addEventListener("pointermove", (e) => {
      if (!abajo) return;
      const dx = e.clientX - x0; dxU = dx; if (Math.abs(dx) > 5) movido = true;
      el.scrollLeft = s0 - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!abajo) return;
      abajo = false; el.style.scrollSnapType = ""; el.classList.remove("arrastrando-c");
      const destino = Math.max(0, Math.min(paginas() - 1, Math.abs(dxU) > 50 ? p0 + (dxU < 0 ? 1 : -1) : p0));
      el.scrollTo({ left: destino * el.clientWidth, behavior: "smooth" });
    });
    el.addEventListener("click", (e) => { if (movido) { e.stopPropagation(); e.preventDefault(); movido = false; } }, true);
    window.addEventListener("resize", pintarPuntos);
    pintarPuntos();
    return { actualizar: pintarPuntos, ir: (i) => { el.scrollLeft = i * el.clientWidth; pintarPuntos(); } };
  };

  /* El menú se crea en cuanto existe el <body>, antes del primer pintado, para que en cada pantalla
     esté ya presente desde el primer fotograma (si se creara en DOMContentLoaded aparecería un instante tarde). */
  let menuCreado = false;
  function construirMenu() {
    if (menuCreado || !document.body) return;
    menuCreado = true;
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

      /* Menú flotante Liquid Glass (solo iconos). Se ve en todos los temas salvo alto contraste,
         que conserva la barra clásica de arriba (el CSS muestra una u otra según el tema). */
      const lg = document.createElement("lg-navbar");
      lg.className = "navlg";
      lg.setAttribute("aria-label", "Navegación principal");
      lg.setAttribute("refraction", "12"); lg.setAttribute("blur", "1");
      lg.innerHTML = items.map((i, n) =>
        `<a href="${i.href}" aria-label="${i.txt}"${n === prev ? ' aria-current="page"' : ""}><img src="img/${i.ico}.png" alt="" decoding="sync" draggable="false"></a>`).join("");
      document.body.appendChild(lg);

      /* Un único deslizamiento: al hacer clic la píldora se desliza aquí y, cuando ha llegado, se cambia de
         pantalla; la pantalla nueva ya nace con la píldora en su sitio (por eso se guarda el destino). */
      lg.addEventListener("click", (e) => {
        const a = e.target.closest("a[href]");
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || typeof lg.setCurrent !== "function") return;
        e.preventDefault(); e.stopPropagation();
        try { sessionStorage.setItem("dn-nav", lg.links.indexOf(a)); } catch (err) {}
        setTimeout(() => ir(a.href), 110);
      });

      // Respuesta visual al pulsar (el cristal en sí solo se mueve al hacer clic)
      lg.addEventListener("pointerdown", (e) => { const a = e.target.closest("a"); if (a) a.classList.add("pulsado"); });
      const soltar = () => lg.querySelectorAll("a.pulsado").forEach(a => a.classList.remove("pulsado"));
      window.addEventListener("pointerup", soltar);
      window.addEventListener("pointercancel", soltar);

      // Carga del motor. Si falla (sin conexión, abierto como archivo...) queda el cristal CSS y sigue funcionando.
      const sinMotor = () => {
        lg.classList.add("sin-motor");
        lg.querySelectorAll("a").forEach((a, n) => { if (n === idx) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      };
      if (LG_URL) {
        lgCarga
          .then(() => customElements.whenDefined("lg-navbar"))
          .then(() => import(LG_URL.replace("components.js", "liquid-glass.js")))
          .then((motor) => {
            // La píldora de cristal solo se desplaza al hacer clic: se ignora el movimiento por hover/foco
            const mover = lg.moveTo.bind(lg), fijar = lg.setCurrent.bind(lg);
            let clic = false;
            lg.moveTo = (i, inmediato) => { if (clic || inmediato) mover(i, inmediato); };
            lg.setCurrent = (i) => { clic = true; try { fijar(i); } finally { clic = false; } };
            // Resorte sin rebote (amortiguación crítica): la píldora llega a su sitio y se queda quieta
            if (motor.createSpring && lg.xs) {
              lg.xs = motor.createSpring(lg.x, (val, vel) => { lg.x = val; lg.v = vel; lg.render(); }, { stiffness: 380, damping: 39 });
              mover(lg.current, true);
            }
            if (lg.glass) lg.glass.update({ refraction: 6, bezel: 0.55, specular: 0.95, specularWidth: 1.8 });

            /* Arranque en dos fases: hasta que el componente está colocado y estable se muestra el cristal CSS
               (clase "listo" ausente) y se cambia de golpe; así no se ven sus primeros fotogramas en frío. */
            let buenos = 0, intentos = 0;
            const comprobar = () => {
              const cristal = lg.querySelector(".lg-surface__glass");
              const bien = lg.glass && lg.links[lg.current]
                && Math.abs(lg.x - lg.links[lg.current].offsetLeft) < 1
                && getComputedStyle(lg.copy).clipPath !== "none"
                && cristal && getComputedStyle(cristal).backdropFilter !== "none";
              buenos = bien ? buenos + 1 : 0;
              if (buenos >= 2 || ++intentos > 40) {
                lg.classList.add("listo");
                // Al llegar por otra vía (p. ej. "atrás"), la píldora se desliza desde la pestaña anterior
                if (prev !== idx) requestAnimationFrame(() => lg.setCurrent(idx));
              } else requestAnimationFrame(comprobar);
            };
            requestAnimationFrame(comprobar);
          })
          .catch(sinMotor);
      } else sinMotor();
    }
  }
  if (document.body) construirMenu();
  else {
    const vigia = new MutationObserver(() => { if (document.body) { vigia.disconnect(); construirMenu(); } });
    vigia.observe(raiz, { childList: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("afterbegin", svg);
    construirMenu();   // por si el observador no llegó a tiempo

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

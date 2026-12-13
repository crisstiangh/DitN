    /* =====================================================================
       Asistente IA (todo de pega, sin servidor)
       Estados de la zona de voz:  reposo → escuchando → procesando → respuesta
       - Tocar una prenda la selecciona ("Pantalón seleccionado")
       - Micrófono: mantener pulsado y soltar, o tocar (escucha ~2,5 s)
       - Opciones rápidas: Cambia esto · Algo más abrigado · Para una cena · Pedir opinión
       ===================================================================== */

    // Ficha de cada prenda: c = color (daltonismo) · t = tipo · g = género del tipo · d = cómo la nombra el asistente
    const P = {
      "abrigo-negro.png":      { c: "Negro",         t: "chaqueta",   g: "f",  d: "una chaqueta acolchada negra" },
      "americana-azul.png":    { c: "Azul marino",   t: "americana",  g: "f",  d: "una americana azul marino" },
      "sudadera-negra.png":    { c: "Negro",         t: "sudadera",   g: "f",  d: "una sudadera negra" },
      "sudadera-turquesa.png": { c: "Turquesa",      t: "sudadera",   g: "f",  d: "una sudadera turquesa" },
      "jersey-rayas.png":      { c: "Azul y marrón", t: "jersey",     g: "m",  d: "un jersey de rayas" },
      "camiseta-negra.png":    { c: "Negro",         t: "camiseta",   g: "f",  d: "una camiseta negra" },
      "camiseta-blanca.png":   { c: "Blanco",        t: "camiseta",   g: "f",  d: "una camiseta blanca" },
      "pantalon-azul.png":     { c: "Azul claro",    t: "pantalón",   g: "m",  d: "un vaquero claro" },
      "vaquero.png":           { c: "Azul",          t: "vaquero",    g: "m",  d: "un vaquero azul" },
      "pantalon-gris.png":     { c: "Gris",          t: "pantalón",   g: "m",  d: "uno de chándal gris" },
      "pantalon-negro.png":    { c: "Negro",         t: "pantalón",   g: "m",  d: "uno negro ancho" },
      "chino-marino.png":      { c: "Azul marino",   t: "pantalón",   g: "m",  d: "uno chino azul marino" },
      "zapatillas.png":        { c: "Blanco",        t: "zapatillas", g: "fp", d: "unas zapatillas blancas" },
      "zapas-oferta.png":      { c: "Negro",         t: "zapatillas", g: "fp", d: "unas zapatillas negras" }
    };
    // Lo que puede proponer el asistente para cada hueco (0 abrigo · 1 parte de arriba · 2 pantalón · 3 calzado)
    const ALTERNATIVAS = [
      ["abrigo-negro.png", "americana-azul.png", "sudadera-negra.png"],
      ["jersey-rayas.png", "camiseta-blanca.png", "camiseta-negra.png", "sudadera-turquesa.png"],
      ["pantalon-azul.png", "chino-marino.png", "pantalon-negro.png", "vaquero.png", "pantalon-gris.png"],
      ["zapatillas.png", "zapas-oferta.png"]
    ];
    // Combinaciones de "Generar otra opción"
    const outfits = [
      ["abrigo-negro.png", "jersey-rayas.png", "pantalon-azul.png", "zapatillas.png"],
      ["americana-azul.png", "camiseta-negra.png", "vaquero.png", "zapatillas.png"],
      ["sudadera-turquesa.png", "camiseta-blanca.png", "pantalon-gris.png", "zapas-oferta.png"]
    ];
    // Precarga: así el cambio de prenda no parpadea
    Object.keys(P).forEach(f => { const i = new Image(); i.src = "img/" + f; });

    const art = (g) => ({ m: "el", f: "la", mp: "los", fp: "las" }[g]);
    const fin = (g, base) => base + ({ m: "o", f: "a", mp: "os", fp: "as" }[g]);   // seleccionad-o/-a/-as, nuev-o/-a/-as
    const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    const asis = document.getElementById("asis");
    const grid = document.getElementById("grid");
    const piezas = [...grid.querySelectorAll(".pieza")];
    const ayuda = document.getElementById("ayuda");
    const mic = document.getElementById("mic");
    const oyTit = document.getElementById("oyTit"), oyFrase = document.getElementById("oyFrase");
    const rMsg = document.getElementById("rMsg"), rDet = document.getElementById("rDet");
    const chipCambia = document.querySelector('[data-accion="cambia"]');

    let n = 0;                          // combinación de "Generar otra opción"
    let actual = outfits[0].slice();    // lo que se ve ahora mismo
    let sel = null;                     // hueco seleccionado (0-3) o null
    let estado = "reposo";
    let antes = null, selAntes = null;  // para "Deshacer"
    let nuevos = [];                    // huecos cambiados en la última respuesta
    let timers = [];
    const espera = (ms, fn) => timers.push(setTimeout(fn, ms));
    const pararTimers = () => { timers.forEach(clearTimeout); timers = []; };

    const AYUDA = "Toca una prenda y habla, o elige una opción";
    function decir(txt, error) { ayuda.textContent = txt; ayuda.classList.toggle("aviso-err", !!error); }

    function ponEstado(e) {
      estado = e;
      asis.dataset.estado = e;
      mic.disabled = e === "procesando";
    }

    // ---- Pintar prendas, selección y etiquetas
    function pintar() {
      piezas.forEach((pz, i) => {
        const f = actual[i], d = P[f], pr = pz.querySelector(".pr"), img = pr.querySelector("img");
        if (!img.src.endsWith("img/" + f)) img.src = "img/" + f;
        img.alt = mayus(d.t);
        pr.dataset.color = d.c;
        const esSel = sel === i, esNuevo = nuevos.includes(i);
        pz.classList.toggle("sel", esSel);
        pz.classList.toggle("nuevo", esNuevo);
        pz.classList.toggle("apagada", sel !== null && !esSel && !esNuevo);
        pr.setAttribute("aria-pressed", esSel ? "true" : "false");
        const etq = pz.querySelector(".etq");
        etq.textContent = esNuevo ? mayus(d.t) + " " + fin(d.g, "nuev") : esSel ? mayus(d.t) + " " + fin(d.g, "seleccionad") : "";
      });
      chipCambia.classList.toggle("activo", sel !== null);
    }

    function seleccionar(i) {
      if (estado === "escuchando" || estado === "procesando") return;
      if (estado === "respuesta") cerrarRespuesta();
      nuevos = [];
      sel = sel === i ? null : i;
      pintar();
      decir(sel === null ? AYUDA : "Di «cámbialo» o toca el micrófono");
    }
    piezas.forEach((pz, i) => {
      const pr = pz.querySelector(".pr");
      pr.addEventListener("click", () => seleccionar(i));
      pr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); seleccionar(i); } });
    });

    // ---- Lo que "entiende" el asistente: devuelve el cambio a aplicar
    function siguiente(hueco) {
      const lista = ALTERNATIVAS[hueco];
      let k = lista.indexOf(actual[hueco]);
      for (let paso = 1; paso <= lista.length; paso++) {
        const cand = lista[(k + paso + lista.length) % lista.length];
        if (cand !== actual[hueco]) return cand;
      }
      return actual[hueco];
    }
    const conQue = (hueco) => { const ref = hueco === 0 ? 2 : 0, d = P[actual[ref]]; return art(d.g) + " " + d.t; };

    function plan(accion) {
      if (accion === "cambia" && sel !== null) {
        const h = sel, nuevo = siguiente(h), viejo = P[actual[h]];
        return {
          buscando: `Buscando ${{ m: "un", f: "una", mp: "unos", fp: "unas" }[viejo.g]} ${viejo.t} que ${viejo.g.endsWith("p") ? "combinen" : "combine"} con tu outfit`,
          cambios: { [h]: nuevo },
          msg: `He cambiado ${art(viejo.g)} ${viejo.t} por ${P[nuevo].d}`,
          det: `Combina con ${conQue(h)} y los 13 ºC de hoy`
        };
      }
      if (accion === "abrigado") {
        if (actual[0] !== "abrigo-negro.png")
          return { buscando: "Buscando algo más abrigado para 13 ºC", cambios: { 0: "abrigo-negro.png" },
                   msg: `He cambiado ${art(P[actual[0]].g)} ${P[actual[0]].t} por ${P["abrigo-negro.png"].d}`, det: "Más calentito para los 13 ºC de hoy" };
        const arriba = actual[1] === "jersey-rayas.png" ? "sudadera-turquesa.png" : "jersey-rayas.png";
        return { buscando: "Buscando algo más abrigado para 13 ºC", cambios: { 1: arriba },
                 msg: `He cambiado ${art(P[actual[1]].g)} ${P[actual[1]].t} por ${P[arriba].d}`, det: "Una capa más para los 13 ºC de hoy" };
      }
      if (accion === "cena") {
        const meta = ["americana-azul.png", "camiseta-blanca.png", "pantalon-negro.png", actual[3]];
        if (meta.every((f, i) => f === actual[i])) meta[3] = actual[3] === "zapas-oferta.png" ? "zapatillas.png" : "zapas-oferta.png";
        const cambios = {}; meta.forEach((f, i) => { if (f !== actual[i]) cambios[i] = f; });
        return { buscando: "Buscando un look para cenar", cambios,
                 msg: "Te he preparado un look para cenar", det: "Americana azul marino y pantalón negro" };
      }
      // Micrófono sin prenda elegida: otra combinación completa
      const sig = outfits[(n + 1) % outfits.length];
      const cambios = {}; sig.forEach((f, i) => { if (f !== actual[i]) cambios[i] = f; });
      return { buscando: "Buscando otra combinación para hoy", cambios, msg: "Te propongo otra combinación para hoy", det: "Pensada para los 13 ºC de hoy", outfit: (n + 1) % outfits.length };
    }

    // ---- Flujo de voz
    let accionPend = null, tEscucha = 0;
    function escuchar(accion, frase, duracion) {
      pararTimers(); pararVoz();
      if (estado === "respuesta") cerrarRespuesta();
      accionPend = accion;
      ponEstado("escuchando");
      oyTit.textContent = "ESCUCHANDO…";
      oyFrase.textContent = frase;
      decir("Suelta cuando termines de hablar");
      tEscucha = performance.now();
      if (duracion) espera(duracion, procesar);
    }
    function noEntendido() {
      pararTimers();
      ponEstado("reposo");
      decir("No te he entendido. Inténtalo otra vez o toca una opción", true);
    }
    function procesar() {
      pararTimers();
      const pl = plan(accionPend);
      ponEstado("procesando");
      oyTit.textContent = "PENSANDO…";
      oyFrase.textContent = "Barajando opciones...";
      decir(pl.buscando);
      espera(1500, () => responder(pl));
    }
    function responder(pl) {
      antes = actual.slice(); selAntes = sel;
      Object.entries(pl.cambios).forEach(([h, f]) => { actual[h] = f; });
      if (pl.outfit !== undefined) n = pl.outfit;
      nuevos = Object.keys(pl.cambios).map(Number);
      sel = null;
      pintar();
      rMsg.textContent = pl.msg;
      rDet.textContent = pl.det;
      ponEstado("respuesta");
      asis.classList.remove("silencio");
      decir("Respondiendo por voz");
      hablar(pl.msg + ". " + pl.det + ".", () => {
        asis.classList.add("silencio");
        decir(AYUDA);
        espera(5000, () => { if (estado === "respuesta") cerrarRespuesta(); });
      });
    }
    function cerrarRespuesta() {
      pararTimers(); pararVoz(); vozFin = null;
      asis.classList.remove("silencio");
      ponEstado("reposo");
      nuevos = [];
      pintar(); decir(sel === null ? AYUDA : "Di «cámbialo» o toca el micrófono");
    }

    // ---- Voz del asistente (si el navegador la tiene; si no, se simula)
    let vozFin = null;
    function hablar(txt, alAcabar) {
      vozFin = alAcabar;
      const fallback = () => espera(2800, () => { const f = vozFin; vozFin = null; f && f(); });
      try {
        if (!("speechSynthesis" in window)) return fallback();
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = "es-ES"; u.rate = 1.05;
        u.onend = u.onerror = () => { const f = vozFin; vozFin = null; f && f(); };
        speechSynthesis.cancel(); speechSynthesis.speak(u);
        espera(9000, () => { if (vozFin) { pararVoz(); const f = vozFin; vozFin = null; f(); } }); // por si el navegador no avisa
      } catch (e) { fallback(); }
    }
    function pararVoz() { try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {} }
    window.addEventListener("pagehide", pararVoz);

    document.getElementById("silenciar").addEventListener("click", () => {
      vozFin = null; pararTimers(); pararVoz();
      asis.classList.add("silencio");
      decir("Respuesta silenciada");
    });
    document.getElementById("deshacer").addEventListener("click", () => {
      if (!antes) return;
      actual = antes; antes = null;
      vozFin = null; pararTimers(); pararVoz();
      asis.classList.remove("silencio");
      ponEstado("reposo");
      nuevos = []; sel = selAntes;
      pintar();
      decir(sel === null ? AYUDA : "Di «cámbialo» o toca el micrófono");
    });

    // ---- Micrófono: mantener y soltar, o tocar
    let pulsado = false, tPulsa = 0;
    mic.addEventListener("pointerdown", (e) => {
      if (mic.disabled) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      try { mic.setPointerCapture(e.pointerId); } catch (er) {}
      if (estado === "escuchando") {                 // segundo toque: si apenas has hablado, no se entiende
        if (performance.now() - tEscucha < 1200) noEntendido(); else procesar();
        return;
      }
      pulsado = true; tPulsa = performance.now();
      escuchar(sel !== null ? "cambia" : "mic", sel !== null ? "Cambia esto…" : "¿Qué me pongo hoy?…", 2600);
    });
    const soltar = () => {
      if (!pulsado) return;
      pulsado = false;
      if (estado === "escuchando" && performance.now() - tPulsa > 450) {   // lo has mantenido: al soltar, procesa
        if (performance.now() - tEscucha < 900) noEntendido(); else procesar();
      }
    };
    mic.addEventListener("pointerup", soltar);
    mic.addEventListener("pointercancel", soltar);
    mic.addEventListener("contextmenu", (e) => e.preventDefault());
    mic.addEventListener("keydown", (e) => {   // teclado: Enter/Espacio = tocar
      if ((e.key === "Enter" || e.key === " ") && !mic.disabled) {
        e.preventDefault();
        if (estado === "escuchando") procesar();
        else escuchar(sel !== null ? "cambia" : "mic", sel !== null ? "Cambia esto…" : "¿Qué me pongo hoy?…", 2600);
      }
    });

    // ---- Opciones rápidas
    document.getElementById("chips").addEventListener("click", (e) => {
      const b = e.target.closest("[data-accion]");
      if (!b || estado === "procesando") return;
      const a = b.dataset.accion;
      if (a === "cambia" && sel === null) { decir("Toca primero la prenda que quieres cambiar", true); return; }
      escuchar(a, b.textContent.trim() + "…", 1100);
    });
    // Pedir opinión: se lleva el outfit que se ve ahora
    document.getElementById("chipOp").addEventListener("click", () => {
      try {
        sessionStorage.setItem("dn-opinion-outfit", JSON.stringify(actual.map(f => [f, P[f].c])));
        sessionStorage.removeItem("dn-opinion");          // cada vez que pides opinión empieza una petición nueva
      } catch (e) {}
    });

    // ---- Generar otra opción (como antes) y Guardar
    document.getElementById("generar").addEventListener("click", () => {
      pararTimers(); pararVoz(); vozFin = null; asis.classList.remove("silencio");
      ponEstado("reposo");
      n = (n + 1) % outfits.length;
      sel = null; nuevos = []; antes = null;
      grid.style.opacity = 0; grid.style.transform = "scale(.94)";
      setTimeout(() => {
        actual = outfits[n].slice();
        pintar();
        grid.style.opacity = 1; grid.style.transform = "none";
      }, 200);
      decir(AYUDA);
    });
    const guardar = document.getElementById("guardar");
    guardar.addEventListener("click", () => {
      // El outfit que se ve ahora mismo se guarda en "Outfits guardados" con el nombre que elijas
      const prendas = actual.map(f => [f, P[f].c]);
      pedirNombreOutfit(prendas, "Outfit de 13º", (nombre) => {
        guardar.textContent = "¡Guardado!"; guardar.disabled = true;
        toast("Outfit «" + nombre + "» guardado");
        setTimeout(() => (window.location.href = "armario.html"), 900);
      });
    });

    pintar();

    // Vienes de "Pedir opinión" con una sugerencia (p. ej. "Cambia los zapatos"): se aplica aquí
    try {
      const c = JSON.parse(sessionStorage.getItem("dn-asis-cambio"));
      sessionStorage.removeItem("dn-asis-cambio");
      if (c && c.hueco >= 0 && c.hueco < 4) {
        const o = JSON.parse(sessionStorage.getItem("dn-opinion-outfit"));
        if (Array.isArray(o) && o.length === 4 && o.every(x => P[x[0]])) { actual = o.map(x => x[0]); pintar(); }
        sel = c.hueco; pintar();
        setTimeout(() => escuchar("cambia", (c.frase || "Cambia esto").split(",")[0] + "…", 1300), 700);
      }
    } catch (e) {}


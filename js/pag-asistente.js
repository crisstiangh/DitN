    /* =====================================================================
       Asistente IA (todo de pega, sin servidor)
       Estados de la zona de voz:  reposo → escuchando → procesando → respuesta
       - Tocar una prenda la selecciona ("Pantalón seleccionado")
       - Micrófono: mantener pulsado y soltar, o tocar. Usa el reconocimiento de voz del
         navegador si existe (Chrome, Edge, Safari); si no, simula lo que has dicho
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
      pararTimers(); if (typeof pararRec === "function") pararRec();
      ponEstado("reposo");
      decir("No te he entendido. Inténtalo otra vez o toca una opción", true);
      hablar("No te he entendido. Inténtalo otra vez.");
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

    // ---- Voz del asistente: lee en voz alta las respuestas (síntesis de voz del navegador).
    //      Si el navegador no tiene voz, se simula el tiempo de habla y todo sigue funcionando.
    const TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    let vozES = null;
    function elegirVoz() {            // una voz en español (mejor de España); si no hay, la del sistema con lang es-ES
      try {
        const vs = speechSynthesis.getVoices();
        vozES = vs.find(v => /^es[-_]ES/i.test(v.lang) && v.localService) || vs.find(v => /^es[-_]ES/i.test(v.lang))
             || vs.find(v => /^es/i.test(v.lang)) || null;
      } catch (e) {}
    }
    if (TTS) { elegirVoz(); try { speechSynthesis.addEventListener("voiceschanged", elegirVoz); } catch (e) {} }
    // Safari (iPhone) solo deja hablar si la primera frase se lanza dentro de un toque:
    // en el primer toque del micrófono o de una opción se "desbloquea" con una frase vacía.
    let vozDesbloqueada = false;
    function desbloquearVoz() {
      if (!TTS || vozDesbloqueada) return;
      vozDesbloqueada = true;
      try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "es-ES"; speechSynthesis.speak(u); } catch (e) {}
    }
    ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, desbloquearVoz, { capture: true, passive: true }));

    let vozFin = null;
    function hablar(txt, alAcabar) {
      vozFin = alAcabar || null;
      const acabar = () => { const f = vozFin; vozFin = null; f && f(); };
      const duracion = Math.max(3000, txt.length * 85);          // por si el navegador no avisa al terminar
      if (!TTS) { espera(Math.min(duracion, 3500), acabar); return; }
      try {
        if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt.replace(/(\d+)\s*º\s*C/g, "$1 grados"));   // "13 ºC" -> "13 grados"
        u.lang = "es-ES"; if (vozES) u.voice = vozES;
        u.rate = 1.05; u.pitch = 1; u.volume = 1;
        u.onend = () => { if (vozFin === alAcabar) acabar(); };
        u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled" && vozFin === alAcabar) acabar(); };
        // Chrome a veces pierde la frase si se lanza justo después de cancel(): un instante de margen
        setTimeout(() => {
          try { speechSynthesis.speak(u); if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) {}
        }, 60);
        espera(duracion + 2500, () => { if (vozFin === alAcabar && vozFin) { pararVoz(); acabar(); } });
      } catch (e) { espera(3000, acabar); }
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

    // ---- Micrófono REAL (Web Speech API: Chrome, Edge y Safari). Si el navegador no lo tiene
    //      (p. ej. Firefox) o no das permiso, se usa la simulación de antes.
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let vozReal = !!SR && window.isSecureContext;
    let rec = null, oido = "", errVoz = "";

    const sinTildes = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    // Qué prenda nombras: 0 abrigo · 1 parte de arriba · 2 pantalón · 3 calzado
    const HUECOS = [
      [0, /chaqueta|abrigo|americana|cazadora|plumifero|blazer/],
      [1, /jersey|camiseta|sudadera|camisa|parte de arriba|top\b/],
      [2, /pantalon|vaquero|chino|tejano|jean/],
      [3, /zapatilla|zapato|calzado|deportiva|bota/]
    ];
    // Convierte lo que has dicho en una acción del asistente
    function interpretar(frase) {
      const t = sinTildes(frase);
      if (!t.trim()) return null;
      let hueco = null;
      for (const [h, re] of HUECOS) if (re.test(t)) { hueco = h; break; }
      if (/deshac|como estaba|vuelve atras|el de antes/.test(t)) return { a: "deshacer" };
      if (/opinion|pregunta|amig/.test(t)) return { a: "opinion" };
      if (/guarda/.test(t)) return { a: "guardar" };
      if (/abrig|frio|fresco|calent/.test(t)) return { a: "abrigado" };
      if (/cena|cenar|elegante|arreglad|boda|fiesta/.test(t)) return { a: "cena" };
      if (/cambia|cambiar|camb|otro|otra|no me gusta|quita|pon(me)? /.test(t) || hueco !== null) {
        if (hueco !== null) return { a: "cambia", hueco };
        if (sel !== null) return { a: "cambia", hueco: sel };
        if (/otra opcion|otro outfit|otra cosa|otro conjunto|otra combinacion/.test(t)) return { a: "mic" };
        return { a: "falta-prenda" };
      }
      if (/que me pongo|sorprend|genera|recomienda|propon/.test(t)) return { a: "mic" };
      return null;
    }

    function pararRec() { if (rec) { const r = rec; rec = null; try { r.onend = null; r.abort(); } catch (e) {} } }

    function escucharVoz() {
      pararTimers(); pararVoz(); pararRec();
      if (estado === "respuesta") cerrarRespuesta();
      oido = ""; errVoz = "";
      ponEstado("escuchando");
      oyTit.textContent = "ESCUCHANDO…";
      oyFrase.textContent = sel !== null ? "Di qué quieres hacer con la prenda…" : "Habla ahora…";
      decir("Habla ahora. Suelta o toca otra vez cuando termines");
      tEscucha = performance.now();
      try {
        rec = new SR();
        rec.lang = "es-ES"; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
        rec.onresult = (e) => {
          let t = "";
          for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
          oido = t.trim();
          if (oido) oyFrase.textContent = oido.charAt(0).toUpperCase() + oido.slice(1) + "…";
        };
        rec.onerror = (e) => { errVoz = e.error || "error"; };
        rec.onend = () => { rec = null; if (estado === "escuchando") terminarVoz(); };
        rec.start();
        espera(10000, () => { if (rec) try { rec.stop(); } catch (e) {} });   // por si no se calla nunca
      } catch (e) {
        rec = null; vozReal = false;            // el navegador no deja: seguimos con la simulación
        escuchar(sel !== null ? "cambia" : "mic", sel !== null ? "Cambia esto…" : "¿Qué me pongo hoy?…", 2600);
      }
    }
    function terminarVoz() {
      pararTimers();
      if (errVoz === "not-allowed" || errVoz === "service-not-allowed") {
        vozReal = false; ponEstado("reposo");
        decir("Sin permiso para el micrófono: actívalo en el navegador o usa las opciones", true);
        return;
      }
      if (errVoz === "network" || errVoz === "audio-capture") {
        ponEstado("reposo");
        decir(errVoz === "network" ? "Sin conexión para reconocer la voz. Usa las opciones" : "No encuentro ningún micrófono. Usa las opciones", true);
        return;
      }
      const r = interpretar(oido);
      if (!r) { noEntendido(); return; }
      oyFrase.textContent = oido.charAt(0).toUpperCase() + oido.slice(1);
      if (r.a === "falta-prenda") { ponEstado("reposo"); decir("¿Qué prenda? Tócala o di su nombre, p. ej. «cambia el pantalón»", true); hablar("¿Qué prenda quieres cambiar?"); return; }
      if (r.a === "deshacer") { ponEstado("reposo"); if (antes) document.getElementById("deshacer").click(); else decir("No hay nada que deshacer"); return; }
      if (r.a === "opinion") { ponEstado("reposo"); document.getElementById("chipOp").click(); return; }
      if (r.a === "guardar") { ponEstado("reposo"); document.getElementById("guardar").click(); return; }
      if (r.a === "cambia") { sel = r.hueco; nuevos = []; pintar(); }
      accionPend = r.a;
      procesar();
    }

    // ---- Micrófono: mantener y soltar, o tocar (igual con voz real o simulada)
    let pulsado = false, tPulsa = 0;
    mic.addEventListener("pointerdown", (e) => {
      if (mic.disabled) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      try { mic.setPointerCapture(e.pointerId); } catch (er) {}
      if (estado === "escuchando") {                 // segundo toque: termina de escuchar
        if (rec) { try { rec.stop(); } catch (er) {} return; }
        if (performance.now() - tEscucha < 1200) noEntendido(); else procesar();
        return;
      }
      pulsado = true; tPulsa = performance.now();
      if (vozReal) escucharVoz();
      else escuchar(sel !== null ? "cambia" : "mic", sel !== null ? "Cambia esto…" : "¿Qué me pongo hoy?…", 2600);
    });
    const soltar = () => {
      if (!pulsado) return;
      pulsado = false;
      if (estado === "escuchando" && performance.now() - tPulsa > 450) {   // lo has mantenido: al soltar, termina
        if (rec) { try { rec.stop(); } catch (er) {} return; }
        if (performance.now() - tEscucha < 900) noEntendido(); else procesar();
      }
    };
    mic.addEventListener("pointerup", soltar);
    mic.addEventListener("pointercancel", soltar);
    mic.addEventListener("contextmenu", (e) => e.preventDefault());
    mic.addEventListener("keydown", (e) => {   // teclado: Enter/Espacio = tocar
      if ((e.key === "Enter" || e.key === " ") && !mic.disabled) {
        e.preventDefault();
        if (estado === "escuchando") { if (rec) { try { rec.stop(); } catch (er) {} } else procesar(); }
        else if (vozReal) escucharVoz();
        else escuchar(sel !== null ? "cambia" : "mic", sel !== null ? "Cambia esto…" : "¿Qué me pongo hoy?…", 2600);
      }
    });
    window.addEventListener("pagehide", pararRec);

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
      pararTimers(); pararRec(); pararVoz(); vozFin = null; asis.classList.remove("silencio");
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


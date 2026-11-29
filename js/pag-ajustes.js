    const NOMBRES = { protanopia: "Protanopía", deuteranopia: "Deuteranopía", tritanopia: "Tritanopía" };
    const sw = (id) => document.getElementById(id);

    // ---- Panel de accesibilidad ----
    sw("btnAcc").addEventListener("click", () => sw("acc").classList.toggle("abierto"));

    function pintarAjustes() {
      const p = DN.prefs();
      sw("swClaro").classList.toggle("on", p.tema === "claro");
      sw("swCont").classList.toggle("on", p.tema === "contraste");
      sw("valorDalt").textContent = (p.dalt ? NOMBRES[p.dalt] : "Desactivado") + " ›";
      document.querySelectorAll("#tam button").forEach(b => b.classList.toggle("on", Number(b.dataset.e) === Number(p.escala)));
    }
    sw("swClaro").addEventListener("click", () => { DN.set("tema", DN.prefs().tema === "claro" ? "oscuro" : "claro"); pintarAjustes(); });
    sw("swCont").addEventListener("click",  () => { DN.set("tema", DN.prefs().tema === "contraste" ? "oscuro" : "contraste"); pintarAjustes(); });
    sw("tam").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { DN.set("escala", Number(b.dataset.e)); pintarAjustes(); } });

    // ---- Daltonismo ----
    const fondo = sw("fondo"), hoja = sw("hoja");
    const cerrar = () => { fondo.classList.remove("visible"); pintarAjustes(); };
    fondo.addEventListener("click", (e) => { if (e.target === fondo) cerrar(); });
    sw("filaDalt").addEventListener("click", () => { vistaOpciones(); fondo.classList.add("visible"); });

    function vistaOpciones() {
      const act = DN.prefs().dalt;
      hoja.innerHTML = `
        <h3>Daltonismo</h3>
        <button class="opcion-dalt ${act === "protanopia" ? "on" : ""}" data-d="protanopia">Protanopía<small>Dificultad con el rojo</small></button>
        <button class="opcion-dalt ${act === "deuteranopia" ? "on" : ""}" data-d="deuteranopia">Deuteranopía<small>Dificultad con el verde</small></button>
        <button class="opcion-dalt ${act === "tritanopia" ? "on" : ""}" data-d="tritanopia">Tritanopía<small>Dificultad con el azul-amarillo</small></button>
        <p class="test-ayuda">¿No sabes cuál elegir?</p>
        <button class="btn btn-azul-s" id="hacerTest">Hacer test rápido (30s)</button>`;
      hoja.querySelectorAll(".opcion-dalt").forEach(b => b.addEventListener("click", () => {
        DN.set("dalt", DN.prefs().dalt === b.dataset.d ? "" : b.dataset.d);   // tocar otra vez lo desactiva
        vistaOpciones();
      }));
      sw("hacerTest").addEventListener("click", () => test(0, 0));
    }

    // Test de placas (Ishihara) de 3 preguntas
    const placas = [
      { img: "test-29.jpg", ok: "29", opc: ["70", "29", "No veo número"] },
      { img: "test-74.jpg", ok: "74", opc: ["74", "21", "No veo número"] },
      { img: "test-12.jpg", ok: "12", opc: ["17", "No veo número", "12"] }
    ];
    function test(i, aciertos) {
      if (i >= placas.length) return resultado(aciertos);
      const pl = placas[i];
      hoja.innerHTML = `
        <h3>Test rápido · ${i + 1}/3</h3>
        <p class="test-ayuda">¿Qué número ves?</p>
        <img class="test-plano" src="img/${pl.img}" alt="Placa de color">
        <div class="test-resp">${pl.opc.map(o => `<button data-o="${o}">${o}</button>`).join("")}</div>`;
      hoja.querySelectorAll(".test-resp button").forEach(b => b.addEventListener("click", () =>
        test(i + 1, aciertos + (b.dataset.o === pl.ok ? 1 : 0))));
    }
    function resultado(aciertos) {
      const normal = aciertos === placas.length;
      hoja.innerHTML = `
        <div class="test-res">
          <h3>${normal ? "Sin daltonismo detectado" : "Perfil recomendado:"}</h3>
          ${normal ? "" : `<p style="font-size:1.5rem;font-weight:700;margin:6px 0 10px;">Deuteranopía</p>
            <p class="test-ayuda" style="margin-bottom:16px;">Se activarán etiquetas de color y patrones visuales para ayudarte a combinar prendas sin confusiones.</p>`}
          ${normal ? "" : `<button class="btn btn-verde" id="aplicar">Aplicar ajuste ahora</button>`}
          <button class="btn btn-glass" id="repetir" style="border-color:rgba(255,255,255,.3)">Repetir test</button>
        </div>`;
      if (!normal) sw("aplicar").addEventListener("click", () => { DN.set("dalt", "deuteranopia"); cerrar(); });
      sw("repetir").addEventListener("click", () => test(0, 0));
    }


    // ===================== Perfil, QR, Mis prendas, Mis ventas =====================
    function abrir(html) { hoja.innerHTML = html; fondo.classList.add("visible"); }

    function pintarPerfil() {
      const p = cargarPerfil();
      sw("pNombre").textContent = p.nombre;
      if (p.foto) sw("pFoto").src = p.foto;
      const extra = [p.ciudad, p.bio].filter(Boolean).join(" · ");
      sw("pExtra").hidden = !extra; sw("pExtra").textContent = extra;
      sw("nPrendas").textContent = cargarArmario().armario.length;
      sw("nGuard").textContent = cargarGuardadas().length;
      sw("nVentas").textContent = ventas.length;
    }

    // ---- QR grande
    sw("btnQR").addEventListener("click", () => {
      const p = cargarPerfil();
      abrir(`<div class="qr-vista">
        <h3>Mi código QR</h3>
        <div class="qr-caja"><img src="img/codigo-qr.png" alt="Código QR de ${p.nombre}"></div>
        <b style="font-size:1.125rem;">${p.nombre}</b>
        <p style="opacity:.75;margin:4px 0 16px;font-size:.9375rem;">Escanéalo para ver mi perfil en Dress it Now</p>
        <button class="btn btn-azul-s" id="qrCerrar">Cerrar</button></div>`);
      sw("qrCerrar").addEventListener("click", cerrar);
    });

    // ---- Mis ventas (datos de ejemplo, 18 ventas)
    const COMPRADORES = ["Lucía M.", "Carlos P.", "Ana R.", "Javier S.", "Marta L.", "Pablo G."];
    const ventas = Array.from({ length: 18 }, (_, i) => {
      const prod = PRODUCTOS[i % 9];
      const d = new Date(2026, 10, 26 - i * 5);
      return { nombre: prod.nombre, img: prod.img, comprador: COMPRADORES[i % COMPRADORES.length],
               precio: Math.round(prod.precio * (0.5 + ((i * 7) % 4) * 0.08) * 100) / 100,
               fecha: `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}` };
    });
    const euros = (n) => n.toFixed(2).replace(".", ",") + " €";

    document.querySelector('[data-v="ventas"]').addEventListener("click", () => {
      const total = ventas.reduce((s, v) => s + v.precio, 0);
      abrir(`<h3>Mis ventas</h3>
        <div class="resumen-v"><div><b>${ventas.length}</b><span>ventas</span></div><div><b>${euros(total)}</b><span>ingresado</span></div></div>
        <div class="lista-v">${ventas.map(v => `
          <div class="fila-v"><div class="pr"><img src="img/${v.img}" alt=""></div>
            <div class="info"><b>${v.nombre}</b><span>Vendido a ${v.comprador} · ${v.fecha}</span></div>
            <b class="mas-pos">+${euros(v.precio)}</b></div>`).join("")}</div>`);
    });

    // ---- Mis prendas (las de Mi armario)
    document.querySelector('[data-v="prendas"]').addEventListener("click", () => {
      const prendas = cargarArmario().armario;
      abrir(`<h3>Mis prendas (${prendas.length})</h3>
        <div class="rejilla-p">${prendas.map(p => `<div class="pr" data-color="${p[1]}"><img src="img/${p[0]}" alt=""></div>`).join("")}</div>
        <a href="armario.html" class="btn btn-azul-s" style="margin-top:14px;">Editar en Mi armario</a>`);
    });

    // ---- Editar perfil
    sw("btnEditar").addEventListener("click", () => {
      const p = cargarPerfil(); let foto = p.foto;
      abrir(`<h3>Editar perfil</h3>
        <div class="foto-edit"><img id="fotoPrev" src="${foto || "img/perfil-pedro.jpg"}" alt="">
          <label class="btn-mini" style="display:inline-block;">Cambiar foto<input type="file" id="fotoInput" accept="image/*" hidden></label></div>
        <div class="form-p">
          <label for="eNombre">Nombre completo</label><input class="campo" id="eNombre" value="${p.nombre}" maxlength="40">
          <label for="eUsuario">Usuario</label><input class="campo" id="eUsuario" value="${p.usuario}" maxlength="20">
          <label for="eCiudad">Ciudad</label><input class="campo" id="eCiudad" value="${p.ciudad}" maxlength="30" placeholder="Opcional">
          <label for="eBio">Sobre mí</label><textarea class="campo" id="eBio" maxlength="60" placeholder="Una frase sobre tu estilo">${p.bio}</textarea>
        </div>
        <p class="error" id="ePerfilErr"></p>
        <button class="btn btn-verde" id="eGuardar">Guardar cambios</button>
        <button class="btn btn-glass" id="eCancelar" style="margin-top:10px;border:1px solid rgba(255,255,255,.25);">Cancelar</button>`);

      // La foto se reduce a 240 px para que quepa en el navegador
      sw("fotoInput").addEventListener("change", (e) => {
        const f = e.target.files[0]; if (!f) return;
        const lector = new FileReader();
        lector.onload = () => {
          const im = new Image();
          im.onload = () => {
            const c = document.createElement("canvas"), t = 240, r = Math.min(im.width, im.height);
            c.width = c.height = t;
            c.getContext("2d").drawImage(im, (im.width - r) / 2, (im.height - r) / 2, r, r, 0, 0, t, t);
            foto = c.toDataURL("image/jpeg", 0.85); sw("fotoPrev").src = foto;
          };
          im.src = lector.result;
        };
        lector.readAsDataURL(f);
      });
      sw("eCancelar").addEventListener("click", cerrar);
      sw("eGuardar").addEventListener("click", () => {
        const nombre = sw("eNombre").value.trim();
        if (!nombre) { sw("ePerfilErr").textContent = "El nombre no puede estar vacío"; return; }
        const nuevo = { nombre, usuario: sw("eUsuario").value.trim() || "pedro", ciudad: sw("eCiudad").value.trim(), bio: sw("eBio").value.trim(), foto };
        try { localStorage.setItem("dn-perfil", JSON.stringify(nuevo)); localStorage.setItem("usuario", nuevo.usuario); } catch (e) { sw("ePerfilErr").textContent = "No se pudo guardar la foto (es demasiado grande)"; return; }
        pintarPerfil(); cerrar(); toast("Perfil actualizado");
      });
    });


    // ===================== Sistema de tallas =====================
    const tc = sw("tc"), mainA = sw("mainA");
    let T = cargarTallas(), vista = "medidas", pila = [], paso = 0, resp = [], gen = "h";

    const FLECHA = '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>';
    const idxActual = () => T.letra != null ? T.letra : calcIdxTalla(T.pecho, T.cintura, T.cadera);
    const textoTalla = () => { const i = idxActual(); return `${T.sis} ${NUM_TALLA[T.sis][i]} · ${LETRAS_TALLA[i]}`; };

    // Conversión de medidas: guardamos todo en cm y lo mostramos según el sistema
    const enPulg = (cm) => (cm / 2.54).toFixed(1);
    function altura(cm) { if (T.sis === "EU") return Math.round(cm) + " cm"; const p = Math.round(cm / 2.54); return `${Math.floor(p / 12)}' ${p % 12}''`; }
    const medida = (cm) => T.sis === "EU" ? Math.round(cm) + " cm" : enPulg(cm) + " in";
    function leer(campo, txt) {
      const n = txt.replace(",", ".");
      if (campo === "h" && T.sis !== "EU") { const m = n.match(/(\d+)\D+(\d+)?/); return m ? (Number(m[1]) * 12 + Number(m[2] || 0)) * 2.54 : null; }
      const v = parseFloat(n); if (!(v > 0)) return null;
      return T.sis === "EU" ? v : v * 2.54;
    }

    function cab(titulo, atras = true) {
      return `<div class="tc-cab">${atras ? `<button class="tc-back" data-tc="atras" aria-label="Volver">${FLECHA}</button>` : ""}${titulo}</div>`;
    }

    function pintarTc(animarTalla) {
      if (vista === "medidas") {
        tc.innerHTML = cab("Sistema de tallas") + `
          <div class="tc-seg">${["EU", "US", "UK"].map(s => `<button class="${T.sis === s ? "on" : ""}" data-sis="${s}">${s}</button>`).join("")}</div>
          ${[["h", "Altura", T.h], ["pecho", "Pecho", T.pecho], ["cintura", "Cintura", T.cintura], ["cadera", "Cadera", T.cadera]].map(([k, n, v]) =>
            `<div class="tc-fila"><span>${n}</span><input data-m="${k}" value="${k === "h" ? altura(v) : medida(v)}" inputmode="decimal" aria-label="${n}"></div>`).join("")}
          <div class="tc-talla ${animarTalla ? "nuevo" : ""}" id="tcTalla">Tu talla: ${textoTalla()}</div>
          <hr>
          <p class="tc-q">¿No sabes tus medidas?</p>
          <button class="tc-btn" data-tc="test">Hacer cuestionario rapido</button>
          <button class="tc-btn" data-tc="como">Imagen: ¿Cómo medir?</button>
          <button class="tc-btn fuerte" data-tc="guardar">Guardar en el perfil</button>`;
      } else if (vista === "test") {
        const P = [
          { q: "¿Que talla de camiseta sueles comprar normalmente?", sub: "Elige la talla de la prenda que mas uses tiendas como Zara", op: ["XS", "S", "M", "L", "XL"] },
          { q: "¿Cómo te queda esa prenda con esa talla?", img: "test-prenda-holgada.jpg", op: ["Ajustada", "Perfecta", "Holgada"] },
          { q: "¿Cómo te gusta llevar tus prendas favoritas?", img: "test-ajustado-oversize.jpg", op: ["Ceñida", "Normal", "Oversize"] }
        ][paso];
        tc.innerHTML = cab(`Test de ajuste de talla ${paso + 1}/3`) + `
          <div class="tc-pregunta">${P.q}</div>
          ${P.sub ? `<p class="tc-sub">${P.sub}</p>` : ""}
          ${P.img ? `<img class="tc-img" src="img/${P.img}" alt="">` : ""}
          <div class="tc-opciones">${P.op.map(o => `<button class="tc-btn" data-op="${o}">${o}</button>`).join("")}</div>`;
      } else if (vista === "resultado") {
        tc.innerHTML = cab("Resultado del test", false) + `
          <div class="tc-res"><div class="tic"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
            <b>Perfil recomendado:</b><br><span class="pastilla">${T.sis} ${NUM_TALLA[T.sis][resTalla]} · ${LETRAS_TALLA[resTalla]}</span>
            <p>Se mostrará tu talla recomendada<br>en cada prenda y se convertirán<br>las tallas de los anuncios a<br>tu sistema (${T.sis}).</p>
            <button class="tc-btn" data-tc="aplicar">Guardar ajuste ahora</button>
            <button class="tc-btn sec" data-tc="repetir">Repetir test</button></div>`;
      } else if (vista === "como") {
        tc.innerHTML = cab("Sistema de tallas") + `
          <div class="tc-seg"><button class="${gen === "h" ? "on" : ""}" data-gen="h">Hombre</button><button class="${gen === "m" ? "on" : ""}" data-gen="m">Mujer</button></div>
          <img class="tc-img" style="max-height:300px" src="img/como-medir-${gen === "h" ? "hombre" : "mujer"}.jpg" alt="Cómo medir">
          <button class="tc-btn" data-tc="tabla">Ver tabla de tallas</button>`;
      } else if (vista === "tabla") {
        tc.innerHTML = cab("Sistema de tallas") + `
          <button class="tc-btn tc-tabla-tit">Tabla de tallas</button><hr>
          <div class="tc-seg"><button class="${gen === "h" ? "on" : ""}" data-gen="h">Hombre</button><button class="${gen === "m" ? "on" : ""}" data-gen="m">Mujer</button></div>
          <img class="tc-img" style="max-height:none" src="img/guia-tallas-${gen === "h" ? "hombre" : "mujer"}.jpg" alt="Guía de tallas (UE)">`;
      }
    }
    let resTalla = 2;

    function irA(v) { pila.push(vista); vista = v; pintarTc(); }
    function cerrarTallas() { mainA.classList.remove("modo-tallas"); pila = []; vista = "medidas"; }

    sw("btnTallas").addEventListener("click", () => { T = cargarTallas(); vista = "medidas"; pila = []; mainA.classList.add("modo-tallas"); pintarTc(); window.scrollTo({ top: 0, behavior: "smooth" }); });

    tc.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.sis) { T.sis = b.dataset.sis; pintarTc(true); return; }
      if (b.dataset.gen) { gen = b.dataset.gen; pintarTc(); return; }
      if (b.dataset.op) {                        // respuestas del test
        resp[paso] = b.dataset.op;
        if (paso < 2) { paso++; pintarTc(); return; }
        // talla base + ajuste por cómo te queda + cómo te gusta llevarla
        const base = LETRAS_TALLA.indexOf(resp[0]);
        const queda = { Ajustada: 1, Perfecta: 0, Holgada: -1 }[resp[1]], gusto = { "Ceñida": -1, Normal: 0, Oversize: 1 }[resp[2]];
        resTalla = Math.max(0, Math.min(5, base + queda + gusto));
        vista = "resultado"; pintarTc(); return;
      }
      switch (b.dataset.tc) {
        case "atras": if (pila.length) { vista = pila.pop(); pintarTc(); } else cerrarTallas(); break;
        case "test": paso = 0; resp = []; irA("test"); break;
        case "como": irA("como"); break;
        case "tabla": irA("tabla"); break;
        case "repetir": paso = 0; resp = []; vista = "test"; pintarTc(); break;
        case "aplicar": T.letra = resTalla; T.guardado = true; guardarTallas(T); pila = []; vista = "medidas"; pintarTc(true); toast("Talla guardada en tu perfil"); break;
        case "guardar": T.guardado = true; guardarTallas(T); toast("Talla " + textoTalla() + " guardada en tu perfil"); break;
      }
    });

    // Editar una medida recalcula "Tu talla" (y quita la talla fijada por el test)
    tc.addEventListener("change", (e) => {
      const inp = e.target.closest("[data-m]"); if (!inp) return;
      const cm = leer(inp.dataset.m, inp.value);
      if (cm) { T[inp.dataset.m] = cm; T.letra = null; }
      pintarTc(true);
    });
    pintarPerfil();
    pintarAjustes();
  

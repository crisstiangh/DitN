    /* =====================================================================
       Escáner (todo de pega)
       Vistas en la misma página (sin recargar, para que no haya fundidos):
       elige → qr | ia | barras.  El botón "atrás" del móvil vuelve a "elige".
       ===================================================================== */
    const esc = document.getElementById("esc");
    let timers = [];
    const espera = (ms, fn) => timers.push(setTimeout(fn, ms));
    const parar = () => { timers.forEach(clearTimeout); timers = []; };

    // Título con tu nombre: "¿Cómo prefieres que lo hagamos Pedro?"
    const nombre = cargarPerfil().nombre.split(" ")[0];
    document.getElementById("escTit").innerHTML = `¿Cómo prefieres<br>que lo hagamos ${nombre}?`;

    // Últimos outfits guardados: las 6 primeras prendas de tus outfits más recientes
    const prendasUlt = [];
    cargarArmario().outfits.forEach(o => o.p.forEach(p => { if (prendasUlt.length < 6) prendasUlt.push(p); }));
    document.getElementById("ultimos").innerHTML = prendasUlt.map(([f, c]) =>
      `<div class="pr" data-color="${c}"><img src="img/${f}" alt=""></div>`).join("");

    function vista(v, apilar) {
      parar();
      esc.dataset.vista = v === "qr" || v === "barras" ? "codigo" : v;
      if (apilar) { try { history.pushState({ v }, ""); } catch (e) {} }
      window.scrollTo(0, 0);
      if (v === "qr" || v === "barras") empezarCodigo(v);
      if (v === "ia") empezarIA();
    }
    document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => vista(b.dataset.ir, true)));
    document.querySelectorAll("[data-atras]").forEach(b => b.addEventListener("click", () => history.back()));
    window.addEventListener("popstate", (e) => vista((e.state && e.state.v) || "elige"));

    // ---- QR y código de barras: busca y rellena los campos uno a uno
    const MODOS = {
      qr:     { foto: "escaner-qr.jpg",     ico: "ico-qr.png",     modo: "Escanear QR",      busca: "Buscando…",
                campos: [["c-marca", "NIKE"], ["c-tipo", "Camiseta"], ["c-color", "Azul"]], ref: "camiseta-nike.jpg", color: "Azul" },
      barras: { foto: "escaner-barras.jpg", ico: "ico-barras.png", modo: "Código de barras", busca: "Identificando…",
                campos: [["c-marca", "Zara"], ["c-tipo", "Sudadera"], ["c-color", "Negro"]], ref: "sudadera-negra.png", color: "Negro" }
    };
    let modo = MODOS.qr;
    const codGuardar = document.getElementById("codGuardar");
    const codBusca = document.getElementById("codBusca"), codTxt = document.getElementById("codTxt");
    const codRef = document.getElementById("codRef");
    function empezarCodigo(v) {
      modo = MODOS[v];
      document.getElementById("codFoto").src = "img/" + modo.foto;
      document.getElementById("codIco").src = "img/" + modo.ico;
      document.getElementById("codModo").textContent = modo.modo;
      codTxt.textContent = modo.busca; codBusca.classList.remove("hecho");
      codRef.querySelector("img").src = "img/" + modo.ref;
      codRef.dataset.color = modo.color;
      codRef.classList.add("vacia");
      codGuardar.disabled = true; codGuardar.textContent = "Guardar el outfit";
      modo.campos.forEach(([id]) => { const s = document.getElementById(id); s.selectedIndex = 0; s.classList.add("cargando"); });
      modo.campos.forEach(([id, valor], n) => espera(900 + n * 450, () => {
        const s = document.getElementById(id);
        s.value = valor; s.classList.remove("cargando");
        if (n === modo.campos.length - 1) {
          codTxt.textContent = "Prenda identificada"; codBusca.classList.add("hecho");
          codRef.classList.remove("vacia");
          codGuardar.disabled = false;
        }
      }));
    }
    codGuardar.addEventListener("click", () => {
      anadirPrenda(modo.ref, document.getElementById("c-color").value || modo.color);
      codGuardar.textContent = "¡Guardado!"; codGuardar.disabled = true;
      toast("Añadida a tu armario: " + document.getElementById("c-tipo").value.toLowerCase());
      setTimeout(() => (window.location.href = "armario.html"), 800);
    });

    // ---- Cámara IA (como antes): la IA "rellena" los campos poco a poco
    const campos = [["a-tipo", 1], ["a-marca", 1], ["a-c1", 1], ["a-c2", 1]];
    const btn = document.getElementById("btnGuardar");
    function empezarIA() {
      btn.disabled = true; btn.textContent = "Guardar el outfit";
      document.querySelectorAll(".ev-ia .fila-an select").forEach(s => { s.selectedIndex = 0; s.classList.add("cargando"); });
      campos.forEach(([id, i], n) => {
        espera(600 + n * 450, () => {
          const s = document.getElementById(id);
          s.selectedIndex = i; s.classList.remove("cargando");
          if (n === campos.length - 1) btn.disabled = false;
        });
      });
    }
    btn.addEventListener("click", () => {
      // La prenda escaneada se añade a Mi armario (la primera)
      anadirPrenda("camiseta-azul.jpg", document.getElementById("a-c1").value === "Navy Blue" ? "Azul marino" : document.getElementById("a-c1").value);
      btn.textContent = "¡Guardado en tu armario!"; btn.disabled = true; toast("Camiseta añadida a tu armario");
      setTimeout(() => (window.location.href = "armario.html"), 800);
    });

    // Arranque: escaner.html?modo=qr|ia|barras abre directamente ese modo
    const inicial = new URLSearchParams(location.search).get("modo");
    try { history.replaceState({ v: "elige" }, ""); } catch (e) {}
    if (MODOS[inicial] || inicial === "ia") vista(inicial, true); else vista("elige");

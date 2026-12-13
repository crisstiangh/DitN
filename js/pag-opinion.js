    /* =====================================================================
       Pedir opinión (todo de pega, sin servidor)
       Vistas en la misma página (sin recargar):  crear → resultados → responder
       El outfit llega desde el Asistente por sessionStorage ("dn-opinion-outfit")
       ===================================================================== */
    const op = document.getElementById("op");
    const tit = document.getElementById("opTit");
    const volver = document.getElementById("opVolver");

    let outfit = [["abrigo-negro.png", "Negro"], ["jersey-rayas.png", "Azul y marrón"], ["pantalon-azul.png", "Azul claro"], ["zapatillas.png", "Blanco"]];
    try { const o = JSON.parse(sessionStorage.getItem("dn-opinion-outfit")); if (Array.isArray(o) && o.length === 4) outfit = o; } catch (e) {}
    let guardado = {};
    try { guardado = JSON.parse(sessionStorage.getItem("dn-opinion")) || {}; } catch (e) {}
    const guardarEstado = () => { try { sessionStorage.setItem("dn-opinion", JSON.stringify(guardado)); } catch (e) {} };

    document.getElementById("fotos").innerHTML = outfit.map(([f, c]) => `<div class="pr" data-color="${c}"><img src="img/${f}" alt=""></div>`).join("");

    const perfil = cargarPerfil();
    const nombreCorto = perfil.nombre.split(" ").slice(0, 2).join(" ");
    document.getElementById("deNombre").textContent = nombreCorto + " · caduca en 23 h";
    if (perfil.foto) document.getElementById("deFoto").src = perfil.foto;
    document.getElementById("enviarCom").textContent = "Enviar comentario a " + perfil.nombre.split(" ")[0];

    // ---- Vistas
    const TITULOS = { crear: "Pedir opinión", resultados: "Pedir opinión", responder: "Te piden opinión" };
    function vista(v, apilar) {
      op.dataset.vista = v;
      tit.textContent = TITULOS[v];
      if (apilar) { try { history.pushState({ v }, ""); } catch (e) {} }
      window.scrollTo(0, 0);
      if (v === "responder") document.getElementById("dePreg").textContent = guardado.pregunta || pregunta.value;
    }
    window.addEventListener("popstate", (e) => vista((e.state && e.state.v) || (guardado.enviado ? "resultados" : "crear")));
    volver.addEventListener("click", (e) => {
      if (op.dataset.vista === "responder") { e.preventDefault(); history.back(); }
    });

    // ---- Crear
    const pregunta = document.getElementById("pregunta");
    const enviar = document.getElementById("enviar");
    const PUBLICO = {
      amigos: { total: 8, boton: "Enviar a 8 personas", resp: [
        { n: "Lucía", c: "#7b2d8e", r: "si", t: "Me encanta el jersey con esa chaqueta" },
        { n: "Marcos", c: "#0f6b63", r: "no", t: "Cambia los zapatos, mejor unos oscuros", accion: "Probar otros zapatos", hueco: 3 },
        { n: "Irene", c: "#8e2236", r: "si", t: "Perfecto para la cena del sábado" }] },
      pareja: { total: 1, boton: "Enviar a Marta", resp: [
        { n: "Marta", c: "#8e2236", r: "si", t: "¡Vas genial! Me encanta la chaqueta" }] },
      enlace: { total: 0, boton: "Copiar enlace y enviar", resp: [
        { n: "Alguien con el enlace", c: "#3b4655", r: "no", t: "Yo probaría con otro pantalón", accion: "Probar otro pantalón", hueco: 2 }] }
    };
    let publico = guardado.publico || "amigos";
    if (guardado.pregunta) pregunta.value = guardado.pregunta;
    const filasP = [...document.querySelectorAll("#publico .op-fila")];
    function marcarPublico() {
      filasP.forEach(f => f.setAttribute("aria-checked", f.dataset.p === publico ? "true" : "false"));
      enviar.textContent = PUBLICO[publico].boton;
    }
    document.getElementById("publico").addEventListener("click", (e) => {
      const f = e.target.closest(".op-fila"); if (!f) return;
      publico = f.dataset.p; marcarPublico();
    });
    const swCad = document.getElementById("swCad");
    swCad.addEventListener("click", () => {
      const on = !swCad.classList.contains("on");
      swCad.classList.toggle("on", on); swCad.setAttribute("aria-checked", on ? "true" : "false");
    });

    enviar.addEventListener("click", () => {
      guardado = { pregunta: pregunta.value.trim() || "¿Qué os parece?", publico, enviado: true, caduca: swCad.classList.contains("on") };
      guardarEstado();
      if (publico === "enlace") {
        try { navigator.clipboard && navigator.clipboard.writeText(location.href.replace(/[^/]*$/, "") + "opinion.html?ver=amigo"); } catch (e) {}
        toast("Enlace copiado");
      } else toast(publico === "pareja" ? "Enviado a Marta" : "Enviado a 8 personas");
      vista("resultados", true);
      llegarRespuestas(true);
    });

    // ---- Resultados: las respuestas "llegan" poco a poco
    const lista = document.getElementById("comentarios");
    const vacio = document.getElementById("vacio");
    const accionCom = document.getElementById("accionCom");
    let elegido = null, timers = [];
    function pintarConteo(k) {
      const P = PUBLICO[guardado.publico || publico], rs = P.resp.slice(0, k);
      const si = rs.filter(r => r.r === "si").length, no = rs.length - si;
      const total = P.total || Math.max(1, rs.length);
      document.getElementById("nSi").textContent = si + " me gusta";
      document.getElementById("nNo").textContent = no + " cámbialo";
      document.getElementById("nResp").textContent = P.total ? `${rs.length} de ${P.total} han respondido` : `${rs.length} ${rs.length === 1 ? "ha respondido" : "han respondido"}`;
      document.getElementById("bSi").style.width = (si / total * 100) + "%";
      document.getElementById("bNo").style.width = (no / total * 100) + "%";
    }
    function fila(r, i) {
      return `<button class="op-fila glass com" role="radio" aria-checked="false" data-i="${i}">
          <i class="op-av" style="background:${r.c}">${r.n.charAt(0)}</i>
          <span><b>${r.n}</b><small>${r.t}</small></span><i class="radio"></i></button>`;
    }
    function elegir(i) {
      const P = PUBLICO[guardado.publico || publico];
      elegido = i;
      lista.querySelectorAll(".com").forEach(c => c.setAttribute("aria-checked", Number(c.dataset.i) === i ? "true" : "false"));
      const r = P.resp[i];
      accionCom.hidden = false;
      accionCom.textContent = r.accion || "Dar las gracias a " + r.n;
    }
    function llegarRespuestas(animar) {
      timers.forEach(clearTimeout); timers = [];
      const P = PUBLICO[guardado.publico || publico];
      lista.querySelectorAll(".com").forEach(c => c.remove());
      vacio.hidden = false; accionCom.hidden = true; elegido = null;
      pintarConteo(0);
      P.resp.forEach((r, i) => {
        const poner = () => {
          vacio.hidden = true;
          lista.insertAdjacentHTML("beforeend", fila(r, i));
          pintarConteo(i + 1);
          // Se marca sola la primera respuesta que propone un cambio (si no has elegido otra)
          if (elegido === null && r.accion) elegir(i);
          if (elegido === null && i === P.resp.length - 1) elegir(0);
        };
        if (animar) timers.push(setTimeout(poner, 900 + i * 900)); else poner();
      });
      if (!animar) lista.classList.add("sin-anim");
    }
    lista.addEventListener("click", (e) => { const c = e.target.closest(".com"); if (c) elegir(Number(c.dataset.i)); });

    accionCom.addEventListener("click", () => {
      const r = PUBLICO[guardado.publico || publico].resp[elegido]; if (!r) return;
      if (r.hueco !== undefined) {
        // Vuelve al Asistente con esa prenda elegida para cambiarla
        try { sessionStorage.setItem("dn-asis-cambio", JSON.stringify({ hueco: r.hueco, frase: r.t })); } catch (e) {}
        window.location.href = "asistente.html";
      } else toast("Le has dado las gracias a " + r.n);
    });
    document.getElementById("guardarOp").addEventListener("click", () => {
      pedirNombreOutfit(outfit, "Cena del sábado", (nombre) => {
        toast("Outfit «" + nombre + "» guardado");
        setTimeout(() => (window.location.href = "armario.html"), 900);
      });
    });
    document.getElementById("verAmigo").addEventListener("click", () => vista("responder", true));

    // ---- Te piden opinión
    const reacs = [...document.querySelectorAll(".reac")];
    document.querySelector(".op-reac").addEventListener("click", (e) => {
      const b = e.target.closest(".reac"); if (!b) return;
      reacs.forEach(x => x.setAttribute("aria-checked", x === b ? "true" : "false"));
    });
    document.getElementById("queCambia").addEventListener("click", (e) => {
      const b = e.target.closest(".tab"); if (!b) return;
      const ya = b.classList.contains("activa");
      document.querySelectorAll("#queCambia .tab").forEach(t => t.classList.remove("activa"));
      if (!ya) b.classList.add("activa");
    });
    document.getElementById("enviarCom").addEventListener("click", () => {
      const r = reacs.find(x => x.getAttribute("aria-checked") === "true");
      if (!r) { toast("Elige primero tu reacción"); return; }
      toast("Así lo recibirá " + perfil.nombre.split(" ")[0] + " (vista previa)");
      document.getElementById("comentario").value = "";
      setTimeout(() => history.back(), 700);
    });

    // ---- Arranque
    marcarPublico();
    const verAmigo = new URLSearchParams(location.search).get("ver") === "amigo";
    if (verAmigo) vista("responder");
    else if (guardado.enviado) { vista("resultados"); llegarRespuestas(false); }
    else vista("crear");
    try { history.replaceState({ v: op.dataset.vista }, ""); } catch (e) {}

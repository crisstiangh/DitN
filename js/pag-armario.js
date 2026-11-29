    /* =========================================================
       Mi armario: pantalla personalizable
       - Mantener pulsado (0,6 s) en cualquier sitio  -> modo edición
       - Arrastrar un bloque                            -> cambia el orden
       - Papelera (🗑) quita el bloque; el "+" de abajo lo recupera
       - Lápiz (✎)  edita las prendas del bloque: arrastrar para ordenar y × para quitar
       Todo se guarda en el navegador (localStorage).
       ========================================================= */
    const NOMBRES = { armario: "Mi armario", escanear: "Escanear prenda", ideas: "Ideas para hoy", outfits: "Outfits guardados" };
    let st = cargarArmario();
    const guardar = () => guardarArmario(st);

    const app = document.getElementById("app");
    const cont = document.getElementById("bloques");
    let editando = false, itemsDe = null;   // itemsDe = bloque cuyas prendas se están editando

    // ---------- dibujar ----------
    const SVG_PAPELERA = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
    const SVG_LAPIZ = '<svg viewBox="0 0 24 24"><path d="M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3"/></svg>';

    const pr = (arr, id) => arr.map((p, k) =>
      `<div class="pr" data-k="${k}" data-color="${p[1]}"><img src="img/${p[0]}" alt=""><button class="x-item" data-quitar="${id}:${k}" aria-label="Quitar">×</button></div>`).join("");

    const SVG_BORRAR = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
    const tarjetaOutfit = (o, k) => `
      <article class="of glass" data-k="${k}">
        <div class="of-img">${o.p.map(p => `<div class="pr" data-color="${p[1]}"><img src="img/${p[0]}" alt=""></div>`).join("")}</div>
        <div class="of-info"><b>${o.n}</b><span>${fechaBonita(o.f)}</span></div>
        <button class="of-borrar" data-borrar="${k}" aria-label="Eliminar outfit «${o.n}»">${SVG_BORRAR}</button>
        <button class="x-item" data-quitar="outfits:${k}" aria-label="Quitar">×</button>
      </article>`;

    const tarjetaCombo = (c, k) => `
      <article class="combo glass">
        <div class="combo-cab"><b>${c.n}</b><button class="btn-mini" data-combo="${k}">Guardar outfit</button></div>
        <div class="combo-fila">${c.p.map(p => `<div class="pr" data-color="${p[1]}"><img src="img/${p[0]}" alt=""></div>`).join("")}</div>
      </article>`;

    function contenido(id) {
      if (id === "armario") return `
        <div class="glass armario">
          <h2>Mi armario</h2>
          <div class="fila-prendas" data-grid="armario">${pr(st.armario, "armario")}</div>
          <img class="puntos-mas" src="img/ico-puntos.png" alt="">
          <button class="chevron circulo" id="btnChevron" aria-label="Ver más / ver menos"><img src="img/ico-chevron.png" alt=""></button>
        </div>`;
      if (id === "escanear") return `
        <h3 class="sub">Escanear prenda</h3>
        <a href="escaner.html" class="escanear glass" aria-label="Escanear prenda"><img src="img/ico-escanear.png" alt=""></a>`;
      if (id === "ideas") return `
        <h3 class="sub">Ideas para hoy</h3>
        <div class="pila-t pila-ideas ${app.classList.contains("exp-ideas") ? "abierta" : ""}" data-pila="ideas">${COMBOS.map(tarjetaCombo).join("")}</div>
        <button class="mas-ideas circulo" id="btnIdeas" aria-label="Ver más ideas"><img src="img/ico-mas.png" alt=""></button>`;
      return `
        <h3 class="sub">Outfits guardados</h3>
        ${st.outfits.length
          ? `<div class="pila-t pila-outfits ${app.classList.contains("exp-outfits") ? "abierta" : ""}" data-pila="outfits" data-grid="outfits">${st.outfits.map(tarjetaOutfit).join("")}</div>`
          : '<p class="vacio-pila">Aún no tienes outfits guardados. Guárdalos desde «Ideas para hoy» o desde el Asistente IA.</p>'}
        ${st.outfits.length > 1 ? '<button class="chevron-of circulo" id="btnOutfits" aria-label="Apilar outfits"><img src="img/ico-chevron.png" alt=""></button>' : ""}`;
    }

    function render() {
      cont.innerHTML = st.orden.map(id => `
        <section class="bloque b-${id}" data-b="${id}">
          <div class="eb-grupo">
            ${id !== "escanear" && id !== "ideas" ? `<button class="eb ${itemsDe === id ? "on" : ""}" data-lapiz="${id}" aria-label="Editar prendas">${SVG_LAPIZ}</button>` : ""}
            <button class="eb" data-papelera="${id}" aria-label="Quitar bloque">${SVG_PAPELERA}</button>
          </div>
          ${contenido(id)}
        </section>`).join("");

      document.getElementById("ocultos").innerHTML = st.ocultos.map(id =>
        `<button class="oculto-btn" data-volver="${id}"><i><img src="img/ico-mas.png" alt=""></i>${NOMBRES[id]}</button>`).join("");
      document.getElementById("ocultos").classList.toggle("hay", st.ocultos.length > 0);

      if (itemsDe) { const g = cont.querySelector(`[data-b="${itemsDe}"] [data-grid]`); if (g) g.classList.add("items-edit"); }
      if (!st.orden.length) cont.innerHTML = '<p class="vacio-arm">No hay nada aquí. Pulsa un "+" de abajo para añadir bloques.</p>';
      enlazarPrendas();
      // Armario: la flechita despliega todas las prendas
      const ch = document.getElementById("btnChevron");
      if (ch) ch.addEventListener("click", () => { app.classList.toggle("expandido"); window.scrollTo({ top: 0, behavior: "smooth" }); });
      // Ideas y Outfits: el + / la flecha apilan y desapilan las tarjetas
      ["btnIdeas:ideas", "btnOutfits:outfits"].forEach(par => {
        const [bid, id] = par.split(":"), b = document.getElementById(bid);
        if (b) b.addEventListener("click", (e) => { e.stopPropagation(); alternarPila(id); });
      });
    }

    // ---------- apilar / desapilar tarjetas ----------
    // Cada tarjeta viaja desde su sitio en la pila hasta su sitio en la lista (y al revés)
    const PILA = [{ x: 0, y: 0, r: 0 }, { x: 12, y: 9, r: 4 }, { x: -6, y: 17, r: -3.5 }];
    function alternarPila(id, abrir) {
      const pila = cont.querySelector(`.pila-t[data-pila="${id}"]`); if (!pila) return;
      const clase = id === "ideas" ? "exp-ideas" : "exp-outfits";
      const cartas = [...pila.children];
      if (abrir === undefined) abrir = !pila.classList.contains("abierta");
      if (abrir === pila.classList.contains("abierta")) return;
      const antes = cartas.map(c => c.offsetTop);
      pila.classList.toggle("abierta", abrir); app.classList.toggle(clase, abrir);
      const despues = cartas.map(c => c.offsetTop);
      cartas.forEach((c, i) => {
        const dy = antes[i] - despues[i], p = PILA[Math.min(i, 2)];
        const apilada = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`;
        const kf = abrir ? [{ transform: `translateY(${dy}px) ${apilada}` }, { transform: "none" }]
                         : [{ transform: `translateY(${dy}px)` }, { transform: apilada }];
        c.animate(kf, { duration: 520, delay: i * 35, easing: "cubic-bezier(.3,1.25,.4,1)", fill: "backwards" });
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    // Tocar una pila plegada la abre (fuera del modo edición)
    app.addEventListener("click", (e) => {
      const pila = e.target.closest(".pila-t");
      if (pila && !pila.classList.contains("abierta") && !editando && !e.target.closest("button")) alternarPila(pila.dataset.pila, true);
    });

    // ---------- modo edición ----------
    function entrarEdicion() { editando = true; app.classList.add("editando"); }
    function salirEdicion()  { editando = false; itemsDe = null; app.classList.remove("editando"); render(); }
    document.getElementById("btnListo").addEventListener("click", salirEdicion);
    document.getElementById("btnReset").addEventListener("click", () => {
      st = armarioDefecto(); guardar(); itemsDe = null; render();
    });

    // Pulsación larga en cualquier parte de la pantalla
    let timer = null, x0 = 0, y0 = 0, bloquearClick = false;
    app.addEventListener("pointerdown", (e) => {
      if (editando) return;
      x0 = e.clientX; y0 = e.clientY;
      timer = setTimeout(() => { entrarEdicion(); bloquearClick = true; if (navigator.vibrate) navigator.vibrate(30); }, 600);
    });
    const cancelar = () => clearTimeout(timer);
    app.addEventListener("pointermove", (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancelar(); });
    app.addEventListener("pointerup", cancelar);
    app.addEventListener("pointercancel", cancelar);
    app.addEventListener("contextmenu", (e) => e.preventDefault());
    // El clic que sigue a la pulsación larga no debe abrir enlaces
    document.addEventListener("click", (e) => {
      if (bloquearClick) { bloquearClick = false; e.preventDefault(); e.stopPropagation(); return; }
      if (editando && e.target.closest("a")) e.preventDefault();
    }, true);

    // Botones de edición (papelera, lápiz, ×, +)
    app.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.papelera) {
        const id = b.dataset.papelera;
        st.orden = st.orden.filter(x => x !== id); st.ocultos.push(id);
        if (itemsDe === id) itemsDe = null;
        guardar(); render();
      } else if (b.dataset.volver) {
        const id = b.dataset.volver;
        st.ocultos = st.ocultos.filter(x => x !== id); st.orden.push(id);
        guardar(); render();
      } else if (b.dataset.borrar !== undefined) {
        const k = Number(b.dataset.borrar), quitado = st.outfits.splice(k, 1)[0];
        guardar();
        if (st.outfits.length < 2) app.classList.remove("exp-outfits");
        render();
        toast("Outfit «" + quitado.n + "» eliminado", { accion: "Deshacer", fn: () => { st.outfits.splice(k, 0, quitado); guardar(); render(); } });
      } else if (b.dataset.lapiz) {
        itemsDe = itemsDe === b.dataset.lapiz ? null : b.dataset.lapiz;
        if (itemsDe === "outfits") app.classList.add("exp-outfits");   // para editar hay que ver las tarjetas sueltas
        render();
      } else if (b.dataset.combo !== undefined) {
        const c = COMBOS[Number(b.dataset.combo)];
        pedirNombreOutfit(c.p, c.n, (n) => { st = cargarArmario(); render(); toast("Outfit «" + n + "» guardado"); });
      } else if (b.dataset.quitar) {
        const [id, k] = b.dataset.quitar.split(":");
        st[id].splice(Number(k), 1); guardar(); render();
      }
    });

    // ---------- arrastrar para ordenar (bloques y prendas) ----------
    function ordenable(contenedor, sel, activo, alSoltar) {
      contenedor.addEventListener("pointerdown", (e) => {
        if (!editando || !activo(e)) return;
        if (e.target.closest("button")) return;
        const el = e.target.closest(sel);
        if (!el || el.parentElement !== contenedor) return;
        e.stopPropagation();
        const r0 = el.getBoundingClientRect();
        const gx = e.clientX - r0.left, gy = e.clientY - r0.top;
        let movido = false;
        const mover = (ev) => {
          if (!movido && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return;
          if (!movido) { movido = true; el.classList.add("arrastrando"); }
          el.style.transform = "none";
          const r = el.getBoundingClientRect();
          el.style.transform = `translate(${ev.clientX - gx - r.left}px, ${ev.clientY - gy - r.top}px)`;
          const objetivo = [...contenedor.children].find(h => h !== el && h.matches(sel) && (() => {
            const b = h.getBoundingClientRect();
            return ev.clientX > b.left && ev.clientX < b.right && ev.clientY > b.top && ev.clientY < b.bottom;
          })());
          if (objetivo) {
            const hijos = [...contenedor.children];
            if (hijos.indexOf(objetivo) > hijos.indexOf(el)) objetivo.after(el); else objetivo.before(el);
          }
        };
        const soltar = () => {
          window.removeEventListener("pointermove", mover);
          window.removeEventListener("pointerup", soltar);
          window.removeEventListener("pointercancel", soltar);
          if (movido) { el.classList.remove("arrastrando"); el.style.transform = ""; alSoltar(); }
        };
        window.addEventListener("pointermove", mover);
        window.addEventListener("pointerup", soltar);
        window.addEventListener("pointercancel", soltar);
      });
    }

    // Bloques: reordenar toda la pantalla
    ordenable(cont, ".bloque", () => true, () => {
      st.orden = [...cont.children].filter(c => c.dataset.b).map(c => c.dataset.b);
      guardar(); render();
    });
    // Prendas dentro de un bloque (armario y outfits, con el lápiz activo): se engancha en cada render()
    function enlazarPrendas() {
      ["armario", "outfits"].forEach(id => {
        const g = cont.querySelector(`.b-${id} [data-grid]`);
        if (!g) return;
        ordenable(g, id === "outfits" ? ".of" : ".pr", () => g.classList.contains("items-edit"), () => {
          st[id] = [...g.children].map(c => st[id][Number(c.dataset.k)]);
          guardar(); render();
        });
      });
    }

    // ---------- arranque ----------
    document.getElementById("nombre").textContent = cargarPerfil().nombre.split(" ")[0];
    cont.classList.add("anim");
    render();
    setTimeout(() => cont.classList.remove("anim"), 900);   // la animación de entrada solo la primera vez
  

    // Anuncios de segunda mano (las prendas de tienda no salen aquí)
    const lista = PRODUCTOS.filter(p => p.mkt !== false);
    const carr = document.getElementById("carr");
    const q = document.getElementById("q");
    let cat = "todo";
    const control = carrusel(carr, document.getElementById("dots"));

    // Cuántas prendas caben por página según "Tamaño de interfaz": 9 (3 col) · 6 (2 col) · lista completa
    const porPagina = () => ({ "1": 9, "2": 6 }[document.documentElement.dataset.tam] || 9999);

    function pintar() {
      const texto = q.value.trim().toLowerCase();
      const res = lista.filter(x =>
        x.nombre.toLowerCase().includes(texto) &&
        (cat === "todo" || x.cat === cat || x.cat === "u"));
      if (!res.length) { carr.innerHTML = '<div class="pagina"><p class="vacio">Sin resultados</p></div>'; control.ir(0); return; }
      const n = porPagina();
      let html = "";
      for (let i = 0; i < res.length; i += n) {
        html += `<div class="pagina rejilla">${res.slice(i, i + n).map(x => `
            <article class="prod glass" data-prenda="${x.id}">
              <span class="precio">${precioTxt(x.precio, x.moneda)}</span>
              <div class="pr" data-color="${x.color}"><img src="img/${x.img}" alt="${x.nombre}"></div>
              <p>${x.nombre}</p>
            </article>`).join("")}</div>`;
      }
      carr.innerHTML = html;
      control.ir(0);
    }

    document.getElementById("tabs").addEventListener("click", (e) => {
      const b = e.target.closest(".tab");
      if (!b) return;
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("activa"));
      b.classList.add("activa");
      cat = b.dataset.cat;
      pintar();
    });
    q.addEventListener("input", pintar);
    pintar();
  

    // Los 9 primeros productos son los del marketplace (el resto salen en otras pantallas)
    const lista = PRODUCTOS.slice(0, 9);
    const rejilla = document.getElementById("rejilla");
    const q = document.getElementById("q");
    let cat = "todo";

    function pintar() {
      const texto = q.value.trim().toLowerCase();
      const res = lista.filter(x =>
        x.nombre.toLowerCase().includes(texto) &&
        (cat === "todo" || x.cat === cat || x.cat === "u"));
      rejilla.innerHTML = res.length
        ? res.map(x => `
            <article class="prod glass" data-prenda="${x.id}">
              <span class="precio">${precioTxt(x.precio)}</span>
              <div class="pr" data-color="${x.color}"><img src="img/${x.img}" alt="${x.nombre}"></div>
              <p>${x.nombre}</p>
            </article>`).join("")
        : '<p class="vacio">Sin resultados</p>';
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
  

    let ids = cargarGuardadas();
    const guardar = () => guardarGuardadas(ids);
    const rejilla = document.getElementById("rejilla");

    function pintar() {
      const items = ids.map(buscarEnTiendas).filter(Boolean);
      rejilla.innerHTML = items.length ? items.map(({ tienda, prod }) => `
        <article class="prod glass" data-tienda="${tienda}:${prod.id}">
          <button class="corazon circulo" data-quitar="${prod.id}" aria-label="Quitar de guardadas"><img src="img/ico-corazon.png" alt=""></button>
          <div class="pr" data-color="${prod.color}"><img src="img/${prod.img}" alt="${prod.nombre}"></div>
          <p>${prod.nombre}</p>
          <div class="tienda-n">${TIENDAS[tienda].nombre} · ${precioTxt(prod.precio)}</div>
        </article>`).join("")
        : '<p class="vacio-g" style="grid-column:1/-1">Todavía no tienes prendas guardadas.<br>Explora las tiendas y guarda las que te gusten.</p>';
    }

    // Quitar una prenda guardada (el corazón no abre la tienda)
    rejilla.addEventListener("click", (e) => {
      const b = e.target.closest("[data-quitar]");
      if (!b) return;
      e.stopPropagation();
      const card = b.closest(".prod"); card.classList.add("quitando");
      setTimeout(() => { ids = ids.filter(x => x !== b.dataset.quitar); guardar(); pintar(); }, 250);
    }, true);

    pintar();
  

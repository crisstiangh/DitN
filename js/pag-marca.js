    // marca.html?t=zara&p=z-bolso  ->  catálogo de Zara con la prenda tocada la primera
    const params = new URLSearchParams(location.search);
    const slug = params.get("t") || "zara";
    const destacada = params.get("p");
    const tienda = TIENDAS[slug] || { nombre: params.get("n") || slug, logo: null, productos: [] };

    document.title = "Dress it Now - " + tienda.nombre;
    const logo = document.getElementById("logo");
    if (tienda.logo) { logo.src = "img/" + tienda.logo; logo.className = tienda.grande ? "logo-grande" : "logo-tile"; logo.alt = tienda.nombre; }
    else { logo.outerHTML = `<h1 style="color:#111;font-size:2.5rem;font-weight:800;">${tienda.nombre}</h1>`; }

    // Volver a donde veníamos (Tiendas o Prendas guardadas)
    try { if (document.referrer && new URL(document.referrer).origin === location.origin) document.getElementById("atras").href = document.referrer; } catch (e) {}

    // Seguir marca (se recuerda)
    const btn = document.getElementById("btnSeguir");
    const KEY = "dn-siguiendo";
    let sig = []; try { sig = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    function pintarSeguir() { const s = sig.includes(slug); btn.classList.toggle("siguiendo", s); btn.textContent = s ? "Siguiendo ✓" : "Seguir marca"; }
    btn.addEventListener("click", () => {
      sig = sig.includes(slug) ? sig.filter(x => x !== slug) : [...sig, slug];
      try { localStorage.setItem(KEY, JSON.stringify(sig)); } catch (e) {}
      pintarSeguir();
    });
    pintarSeguir();

    // Catálogo con filtros (tocar la pestaña activa la quita)
    let filtro = null;
    const carr = document.getElementById("carr");
    const control = carrusel(carr, document.getElementById("dots"));
    function pintar() {
      let lista = tienda.productos.slice();
      if (destacada) lista.sort((a, b) => (b.id === destacada) - (a.id === destacada));
      if (filtro === "rebajas") lista = lista.filter(p => p.antes);
      else if (filtro === "nuevo") lista = lista.filter(p => p.nuevo);
      else if (filtro === "h" || filtro === "m") lista = lista.filter(p => p.cat === filtro || p.cat === "u");
      if (!lista.length) {
        carr.innerHTML = `<div class="pagina"><p class="mc-vacio">${tienda.productos.length ? "No hay prendas con este filtro." : "Pronto habrá novedades de " + tienda.nombre + "."}</p></div>`;
        control.ir(0); return;
      }
      // Páginas de 4 prendas (2 x 2); se desliza de lado para ver más
      const tarjeta = (p) => `
        <article class="mc glass ${p.id === destacada ? "destacada" : ""}" data-comprar="${slug}:${p.id}">
          ${p.antes ? '<span class="mc-oferta">Oferta</span>' : ""}
          <div class="pr" data-color="${p.color}">
            <img src="img/${p.img}" alt="${p.nombre}">
            <span class="mc-outfits"><img src="img/ico-bolsa-mas.png" alt="">+${p.outfits} outfits</span>
          </div>
          <div class="mc-pie">
            <h4>${p.nombre}</h4>
            <div class="mc-precio">${p.antes ? `<b>${precioTxt(p.precio)}</b><s>${precioTxt(p.antes)}</s>` : `<span>${precioTxt(p.precio)}</span>`}</div>
          </div>
        </article>`;
      let html = "";
      for (let i = 0; i < lista.length; i += 4) html += `<div class="pagina mc-rejilla">${lista.slice(i, i + 4).map(tarjeta).join("")}</div>`;
      carr.innerHTML = html;
      control.ir(0);
    }
    document.getElementById("seg").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const ya = b.classList.contains("activa");
      document.querySelectorAll("#seg button").forEach(x => x.classList.remove("activa"));
      filtro = ya ? null : b.dataset.f;
      if (!ya) b.classList.add("activa");
      pintar();
    });
    pintar();
  

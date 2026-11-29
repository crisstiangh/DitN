    const id = new URLSearchParams(location.search).get("id") || "abrigo-negro";
    const p = buscarProducto(id) || PRODUCTOS[0];
    document.title = "Dress it Now - " + p.nombre;
    document.getElementById("foto").dataset.color = p.color;
    document.getElementById("foto").innerHTML = `<img src="img/${p.img}" alt="${p.nombre}">`;
    document.getElementById("nombre").textContent = p.nombre;
    document.getElementById("precio").textContent = precioTxt(p.precio);
    document.getElementById("vendedor").textContent = p.vendedor;
    document.getElementById("avatar").textContent = p.vendedor.split(" ").map(x => x[0]).join("").slice(0, 2);
    document.getElementById("negociar").href = "chat.html?id=" + p.id;

    // Talla recomendada del perfil: viene marcada con ★
    const ri = tallaRecomendadaIdx();
    if (ri !== null) {
      const r = LETRAS_TALLA[Math.min(ri, 4)];
      document.querySelectorAll(".talla").forEach(t => { t.classList.toggle("activa", t.textContent === r); t.classList.toggle("rec", t.textContent === r); });
    }
    document.getElementById("tallas").addEventListener("click", (e) => {
      const b = e.target.closest(".talla"); if (!b) return;
      document.querySelectorAll(".talla").forEach(t => t.classList.remove("activa"));
      b.classList.add("activa");
    });
    const comprar = document.getElementById("comprar");
    comprar.addEventListener("click", () => { comprar.textContent = "¡Pedido realizado!"; comprar.disabled = true; });
  

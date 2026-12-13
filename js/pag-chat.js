    const id = new URLSearchParams(location.search).get("id") || "abrigo-negro";
    const p = buscarProducto(id) || PRODUCTOS[0];
    const eur = (n) => n.toFixed(2).replace(".", ",") + (p.moneda === "GBP" ? " £" : " €");
    const pido = Math.round(p.precio * 0.4);      // lo que pide el comprador
    const contra = p.oferta || Math.round(p.precio * 0.45);   // contraoferta del vendedor
    const ini = p.vendedor.split(" ").map(x => x[0]).join("").slice(0, 2);

    document.getElementById("volver").href = "prenda.html?id=" + p.id;
    document.getElementById("foto").innerHTML = `<img src="img/${p.img}" alt="">`;
    document.getElementById("nombre").textContent = p.nombre;
    document.getElementById("precio").textContent = eur(p.precio);
    document.getElementById("avatar").textContent = ini;
    document.getElementById("vendedor").textContent = p.vendedor + " (vendedor)";
    document.querySelector(".av").textContent = ini;
    document.getElementById("m1").textContent = `Me gusta mucho, ¿me la dejas por ${pido} €?`;
    document.getElementById("m2").textContent = `Te la puedo dejar por ${contra} €`;
    // Vendedor de fuera (Figma: Prenda - Chat - Londres): pregunta por la medida y te responde en inglés
    if (p.ciudad === "Londres") {
      document.getElementById("m1").textContent = `Me gusta mucho, ¿cuánto mide el pecho del ${p.nombre.split(" ")[0].toLowerCase()}?`;
      document.getElementById("m2").textContent = `Hi, chest measures ${p.pechoV} cm`;
    }
    document.getElementById("ofertaTxt").textContent = "Oferta de " + eur(contra);

    const cuerpo = document.getElementById("cuerpo");
    const botones = document.querySelector(".oferta .botones");
    const conf = document.getElementById("conf");
    const comprar = document.getElementById("comprar");

    document.getElementById("aceptar").addEventListener("click", () => {
      botones.classList.add("oculto");
      conf.classList.remove("oculto");
      comprar.textContent = "Comprar ahora por " + eur(contra);
      comprar.classList.remove("oculto");
    });
    document.getElementById("rechazar").addEventListener("click", () => {
      botones.classList.add("oculto");
      conf.textContent = "Has rechazado la oferta";
      conf.classList.remove("oculto");
    });
    comprar.addEventListener("click", () => { comprar.textContent = "¡Pedido realizado!"; comprar.disabled = true; });

    // Mensajes de pega
    document.getElementById("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const t = document.getElementById("texto");
      if (!t.value.trim()) return;
      const d = document.createElement("div");
      d.className = "burbuja mio"; d.textContent = t.value.trim();
      cuerpo.appendChild(d); t.value = "";
    });
  

    const id = new URLSearchParams(location.search).get("id") || "abrigo-negro";
    const p = buscarProducto(id) || PRODUCTOS[0];
    document.title = "Dress it Now - " + p.nombre;
    document.getElementById("foto").dataset.color = p.color;
    document.getElementById("foto").innerHTML = `<img src="img/${p.img}" alt="${p.nombre}">`;
    document.getElementById("nombre").textContent = p.nombre;
    document.getElementById("precio").textContent = precioTxt(p.precio, p.moneda);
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

    // Vendedor de fuera (Figma: Prenda - Londres 1 y 2): su talla convertida a tu sistema y si te encaja
    if (p.ciudad && p.tallaV) {
      const T = cargarTallas();
      const idx = NUM_TALLA[p.tallaV.sis].indexOf(p.tallaV.num);
      const tuya = idx >= 0 ? T.sis + " " + NUM_TALLA[T.sis][idx] : "";
      const londres = document.getElementById("londres"), conv = document.getElementById("tallaConv");
      const txtCerrado = "Vendedor en " + p.ciudad + " →", txtAbierto = "Vendedor en " + p.ciudad + ", talla adaptada a medidas.";
      document.getElementById("londresTxt").textContent = txtCerrado;
      document.getElementById("tcTit").textContent = "Talla del vendedor: (" + p.tallaV.sis + ")";
      document.getElementById("tcConv").textContent = T.sis === p.tallaV.sis ? p.tallaV.sis + " " + p.tallaV.num + " (tu sistema)" : p.tallaV.sis + " " + p.tallaV.num + " → " + tuya;
      const dif = p.pechoV - T.pecho;
      const encaja = document.getElementById("tcEncaja");
      encaja.textContent = dif < 0 ? "Te quedará justa" : dif > 6 ? "Te quedará holgada" : "Te encaja perfecta";
      encaja.classList.toggle("aviso", dif < 0 || dif > 6);
      document.getElementById("tcPrenda").textContent = "Prenda: Pecho " + p.pechoV + " cm";
      document.getElementById("tcTu").textContent = "Tu pecho: " + Math.round(T.pecho) + " cm";
      londres.hidden = false;
      londres.addEventListener("click", () => {
        const abrir = conv.hidden;
        conv.hidden = !abrir;
        londres.setAttribute("aria-expanded", abrir ? "true" : "false");
        document.getElementById("londresTxt").textContent = abrir ? txtAbierto : txtCerrado;
        if (abrir) conv.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }


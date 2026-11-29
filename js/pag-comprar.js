    const q = new URLSearchParams(location.search);
    const slug = q.get("t") || "zara", id = q.get("p");
    const T = TIENDAS[slug], prod = T && T.productos.find(x => x.id === id) || TIENDAS.zara.productos[0];
    const tiendaNombre = (T || TIENDAS.zara).nombre;
    document.title = "Dress it Now - " + prod.nombre;
    document.getElementById("tiendaN").textContent = tiendaNombre;
    try { if (document.referrer && new URL(document.referrer).origin === location.origin) document.getElementById("atras").href = document.referrer;
          else document.getElementById("atras").href = "marca.html?t=" + slug + "&p=" + prod.id; } catch (e) {}

    // --- datos de la prenda
    document.getElementById("foto").dataset.color = prod.color;
    document.getElementById("foto").innerHTML = `<img src="img/${prod.img}" alt="${prod.nombre}">`;
    document.getElementById("nombre").textContent = prod.nombre;
    document.getElementById("outfits").textContent = "Encaja en +" + prod.outfits + " outfits tuyos";
    document.getElementById("precio").innerHTML = prod.antes
      ? `<b class="rojo">${precioTxt(prod.precio)}</b><s>${precioTxt(prod.antes)}</s>` : `<b>${precioTxt(prod.precio)}</b>`;
    if (prod.antes) { const d = document.getElementById("desc"); d.hidden = false; d.textContent = "-" + Math.round((1 - prod.precio / prod.antes) * 100) + "%"; }

    // --- colores
    const HEX = { "Negro": "#111", "Blanco": "#f4f4f4", "Gris": "#9a9a9a", "Turquesa": "#1f6b78", "Beige": "#d8c9a6", "Marrón": "#7b5a2f",
                  "Azul marino": "#1b2a4a", "Azul claro": "#8fb3da", "Azul": "#4a79b5", "Azul y marrón": "#3d4f7c" };
    const colores = [prod.color, ...["Negro", "Blanco", "Gris"].filter(c => c !== prod.color)].slice(0, 4);
    let color = prod.color, talla = null, cant = 1;
    const cont = document.getElementById("colores");
    function pintarColores() {
      cont.innerHTML = colores.map(c => `<button class="color ${c === color ? "on" : ""}" data-c="${c}" style="background:${HEX[c] || "#888"}" aria-label="${c}"></button>`).join("");
      document.getElementById("colorN").textContent = color;
    }
    cont.addEventListener("click", (e) => { const b = e.target.closest(".color"); if (b) { color = b.dataset.c; pintarColores(); } });
    pintarColores();

    // --- tallas (según el tipo de prenda)
    let tallas = ["XS", "S", "M", "L", "XL"];
    if (/zapa/.test(prod.id)) tallas = ["38", "39", "40", "41", "42", "43", "44"];
    else if (/pantalon|vaquero|bermuda/.test(prod.id)) tallas = ["38", "40", "42", "44", "46"];
    else if (/bolso/.test(prod.id)) { tallas = ["Única"]; talla = "Única"; }
    // Talla recomendada del perfil (Ajustes > Sistema de tallas)
    const recIdx = tallaRecomendadaIdx();
    let rec = null;
    if (recIdx !== null) {
      if (tallas[0] === "XS") rec = LETRAS_TALLA[Math.min(recIdx, 4)];
      else if (tallas[0] === "38" && tallas.length === 5) rec = tallas[Math.min(recIdx, 4)];
    }
    const agotada = prod.id.length % 2 === 0 && tallas.length > 1 ? tallas[tallas.length - 1] : null;   // una talla agotada de ejemplo
    const tcont = document.getElementById("tallas");
    function pintarTallas() {
      tcont.innerHTML = tallas.map(t => `<button class="talla-c ${t === talla ? "on" : ""} ${t === agotada ? "agotada" : ""} ${t === rec ? "rec" : ""}" data-t="${t}">${t}</button>`).join("");
      document.getElementById("tallaN").textContent = talla || (rec ? "★ Tu talla recomendada: " + rec : agotada ? "Elige una talla · " + agotada + " agotada" : "Elige una talla");
    }
    if (rec && rec !== agotada && !talla) talla = rec;   // la talla recomendada viene marcada
    tcont.addEventListener("click", (e) => {
      const b = e.target.closest(".talla-c"); if (!b || b.classList.contains("agotada")) return;
      talla = b.dataset.t; document.getElementById("avisoTalla").textContent = ""; pintarTallas();
    });
    pintarTallas();

    // --- cantidad
    const pintarCant = () => { document.getElementById("cant").textContent = cant; document.getElementById("comprar").textContent = "Comprar ahora · " + precioTxt(prod.precio * cant); };
    document.getElementById("menos").addEventListener("click", () => { if (cant > 1) { cant--; pintarCant(); } });
    document.getElementById("mas").addEventListener("click", () => { if (cant < 5) { cant++; pintarCant(); } });
    pintarCant();

    // --- corazón (prendas guardadas)
    const corazon = document.getElementById("btnCorazon");
    let guardadas = cargarGuardadas();
    const pintarCorazon = () => corazon.classList.toggle("on", guardadas.includes(prod.id));
    corazon.addEventListener("click", () => {
      guardadas = guardadas.includes(prod.id) ? guardadas.filter(x => x !== prod.id) : [...guardadas, prod.id];
      guardarGuardadas(guardadas); pintarCorazon(); toast(guardadas.includes(prod.id) ? "Guardada en tus prendas" : "Quitada de guardadas");
    });
    pintarCorazon();

    // --- comprar: resumen + pago
    const fondo = document.getElementById("fondo"), hoja = document.getElementById("hoja");
    fondo.addEventListener("click", (e) => { if (e.target === fondo) fondo.classList.remove("visible"); });
    document.getElementById("comprar").addEventListener("click", () => {
      if (!talla) {
        const b = document.getElementById("bloqueTalla"); b.classList.remove("sacudir"); void b.offsetWidth; b.classList.add("sacudir");
        document.getElementById("avisoTalla").textContent = "Elige una talla para continuar"; b.scrollIntoView({ behavior: "smooth", block: "center" }); return;
      }
      resumen();
    });

    function resumen(pago = "cartera") {
      const sub = prod.precio * cant, envio = sub >= 50 ? 0 : 3.99, total = sub + envio, cartera = cargarCartera();
      hoja.innerHTML = `
        <h3>Resumen del pedido</h3>
        <div class="res-prod"><div class="pr" data-color="${color}"><img src="img/${prod.img}" alt=""></div>
          <div><b>${prod.nombre}</b><span>${tiendaNombre} · ${color} · Talla ${talla} · x${cant}</span></div></div>
        <div class="res-bloque"><small>Dirección de envío</small>Calle Mayor 12, 3ºB · 28013 Madrid</div>
        <div class="res-bloque"><small>Método de pago</small>
          <div class="pago ${pago === "cartera" ? "on" : ""}" data-p="cartera"><span>Cartera DitN · ${cartera.saldo.toFixed(2).replace(".", ",")} €</span><i></i></div>
          <div class="pago ${pago === "tarjeta" ? "on" : ""}" data-p="tarjeta"><span>Tarjeta •••• 4242</span><i></i></div></div>
        <div class="linea-t"><span>Subtotal</span><span>${precioTxt(sub)}</span></div>
        <div class="linea-t"><span>Envío</span><span>${envio ? precioTxt(envio) : "Gratis"}</span></div>
        <div class="linea-t total"><span>Total</span><span>${precioTxt(total)}</span></div>
        <p class="aviso-talla" id="errPago" style="text-align:center"></p>
        <button class="btn btn-verde" id="confirmar" style="margin-top:6px;">Confirmar compra</button>`;
      hoja.querySelectorAll(".pago").forEach(p => p.addEventListener("click", () => resumen(p.dataset.p)));
      document.getElementById("confirmar").addEventListener("click", () => {
        if (pago === "cartera" && cartera.saldo < total) { document.getElementById("errPago").textContent = "No tienes saldo suficiente en la cartera"; return; }
        if (pago === "cartera") { cartera.saldo = Math.round((cartera.saldo - total) * 100) / 100; cartera.movs.unshift(["ico-retirada", "Compra " + prod.nombre, -total]); guardarCartera(cartera); }
        const ref = () => String(Math.floor(100 + Math.random() * 900));
        anadirPedido({ nombre: prod.nombre, img: prod.img, color, talla, cant, total, ref: `${ref()}${ref().slice(0,1)}/${ref()}/${ref()}`, progreso: 10, pago, tienda: tiendaNombre, fecha: fechaHoyISO() });
        hoja.innerHTML = `<div class="exito"><div class="tic"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
          <h3>¡Pedido realizado!</h3><p>Puedes seguirlo en Cartera &amp; Pagos &gt; Pedidos activos.</p>
          <a href="cartera.html" class="btn btn-azul-s" style="margin-bottom:10px;">Ver mi pedido</a>
          <button class="btn btn-glass" id="seguir" style="border:1px solid rgba(255,255,255,.25);">Seguir comprando</button></div>`;
        document.getElementById("seguir").addEventListener("click", () => { fondo.classList.remove("visible"); window.location.href = "marca.html?t=" + slug; });
      });
      fondo.classList.add("visible");
    }
  

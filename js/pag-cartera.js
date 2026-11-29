    // Saldo, historial y pedidos se guardan en el navegador (también los escribe la pantalla de compra)
    let cartera = cargarCartera();
    let saldo = cartera.saldo;
    const movs = cartera.movs;     // [icono, texto, importe] (el más reciente primero)
    const fmt = (n) => Math.abs(n).toFixed(2).replace(".", ",");
    function pintar() {
      document.getElementById("saldo").textContent = fmt(saldo);
      document.getElementById("hist").innerHTML = movs.map(([ic, t, n]) =>
        `<div class="t"><img src="img/${ic}.png" alt=""><span>${t}</span>
         <b class="${n >= 0 ? "mas-pos" : "menos-neg"}">${n >= 0 ? "+" : "-"}${fmt(n)} <img src="img/ico-dolar.png" alt="$"></b></div>`).join("");
    }
    pintar();

    // ===================== Pedidos activos =====================
    // Cada pedido se despliega al tocarlo y enseña seguimiento, entrega, dirección y pago
    const PASOS = ["Pedido confirmado", "Preparando el envío", "Enviado", "En reparto", "Entregado"];
    const sumarDias = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
    const PEDIDOS_BASE = [
      { nombre: "Abrigo negro acolchado", img: "abrigo-negro.png", color: "Negro", talla: "M", cant: 1, total: 59.99, refTxt: "3443/333/800", progreso: 60,
        tienda: "Zara", pago: "tarjeta", fecha: "2026-11-24", entrega: "2026-12-02", base: true },
      { nombre: "Pantalon azul vaquero", img: "vaquero.png", color: "Azul", talla: "42", cant: 1, total: 34.99, refTxt: "4253/213/090", progreso: 25,
        tienda: "Zara", pago: "cartera", fecha: "2026-11-27", entrega: "2026-12-05", base: true }
    ];
    const pasoDe = (pg) => pg < 20 ? 0 : pg < 45 ? 1 : pg < 75 ? 2 : pg < 95 ? 3 : 4;
    const fechaLarga = (iso) => { const [y, m, d] = iso.split("-"); return `${Number(d)} ${MESES[Number(m) - 1]} ${y}`; };
    const guardados = cargarPedidos();
    const pedidos = [
      ...guardados.map((p, i) => ({ nombre: p.nombre + (p.cant > 1 ? " x" + p.cant : ""), img: p.img, color: p.color, talla: p.talla, cant: p.cant, total: p.total,
        refTxt: p.ref, progreso: p.progreso, tienda: p.tienda || "Zara", pago: p.pago || "cartera", fecha: p.fecha || fechaHoyISO(),
        entrega: sumarDias(p.fecha || fechaHoyISO(), 3), nuevo: true, idx: i })),
      ...PEDIDOS_BASE];

    const FLECHA_D = '<img src="img/ico-flecha-der.png" alt="">';
    function pintarPedidos(abiertoK) {
      document.getElementById("pedidos").innerHTML = pedidos.map((p, k) => {
        const paso = pasoDe(p.progreso), abierto = k === abiertoK;
        return `
        <article class="glass pedido-c ${abierto ? "abierto" : ""}" data-k="${k}">
          <div class="pedido" role="button" tabindex="0" aria-expanded="${abierto}">
            <div class="pr" data-color="${p.color}"><img src="img/${p.img}" alt=""></div>
            <div class="info">${p.nombre}${p.nuevo ? ' <span class="chip-nuevo">Nuevo</span>' : ""}
              <div class="barra"><i style="width:${p.progreso}%"></i></div>
              <small>${p.color}: ${p.refTxt}</small></div>
            <span class="circulo ir">${FLECHA_D}</span>
          </div>
          <div class="detalles"><div class="detalles-in">
            <div class="estado"><b>${PASOS[paso]}</b><span>Entrega estimada: ${fechaLarga(p.entrega)}</span></div>
            <ol class="pasos">${PASOS.map((s, i) => `<li class="${i < paso ? "hecho" : i === paso ? "actual" : ""}"><i></i><span>${s}</span></li>`).join("")}</ol>
            <dl class="datos">
              <div><dt>Artículo</dt><dd>${p.color} · Talla ${p.talla} · x${p.cant}</dd></div>
              <div><dt>Tienda</dt><dd>${p.tienda}</dd></div>
              <div><dt>Nº de seguimiento</dt><dd>${p.refTxt}</dd></div>
              <div><dt>Transportista</dt><dd>Correos Express</dd></div>
              <div><dt>Dirección</dt><dd>Calle Mayor 12, 3ºB · 28013 Madrid</dd></div>
              <div><dt>Fecha del pedido</dt><dd>${fechaLarga(p.fecha)}</dd></div>
              <div><dt>Pago</dt><dd>${p.pago === "cartera" ? "Cartera DitN" : "Tarjeta •••• 4242"}</dd></div>
              <div class="total"><dt>Total</dt><dd>${p.total.toFixed(2).replace(".", ",")} €</dd></div>
            </dl>
            ${p.nuevo && paso === 0 ? `<button class="btn btn-glass cancelar" data-cancelar="${p.idx}">Cancelar pedido</button>` : `<p class="nota-p">${paso >= 1 ? "El pedido ya está en preparación y no se puede cancelar." : ""}</p>`}
          </div></div>
        </article>`;
      }).join("");
    }
    let abiertoK = null;
    pintarPedidos(abiertoK);

    document.getElementById("pedidos").addEventListener("click", (e) => {
      const canc = e.target.closest("[data-cancelar]");
      if (canc) {            // cancelar: se quita y, si se pagó con la cartera, se devuelve el dinero
        const lista = cargarPedidos(), p = lista[Number(canc.dataset.cancelar)];
        if (p) {
          lista.splice(Number(canc.dataset.cancelar), 1);
          try { localStorage.setItem("dn-pedidos", JSON.stringify(lista)); } catch (er) {}
          if (p.pago === "cartera") {
            cartera.saldo = Math.round((cartera.saldo + p.total) * 100) / 100; cartera.movs.unshift(["ico-ingreso", "Reembolso " + p.nombre, p.total]);
            saldo = cartera.saldo; guardarCartera(cartera); pintar();
          }
          location.reload();
        }
        return;
      }
      const cab = e.target.closest(".pedido"); if (!cab) return;
      const k = Number(cab.closest(".pedido-c").dataset.k);
      abiertoK = abiertoK === k ? null : k;
      document.querySelectorAll(".pedido-c").forEach((el) => {
        const on = Number(el.dataset.k) === abiertoK;
        el.classList.toggle("abierto", on); el.querySelector(".pedido").setAttribute("aria-expanded", on);
      });
    });
    document.getElementById("pedidos").addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("pedido")) { e.preventDefault(); e.target.click(); } });

    const fondo = document.getElementById("fondo");
    document.getElementById("retirar").addEventListener("click", () => {
      document.getElementById("importe").value = ""; document.getElementById("error").textContent = "";
      fondo.classList.add("visible");
    });
    fondo.addEventListener("click", (e) => { if (e.target === fondo) fondo.classList.remove("visible"); });
    document.getElementById("confirmar").addEventListener("click", () => {
      const v = parseFloat(document.getElementById("importe").value);
      const err = document.getElementById("error");
      if (!(v > 0)) { err.textContent = "Introduce un importe válido"; return; }
      if (v > saldo) { err.textContent = "No tienes saldo suficiente"; return; }
      saldo = Math.round((saldo - v) * 100) / 100;
      movs.unshift(["ico-retirada", "Retirado", -v]);
      cartera.saldo = saldo; guardarCartera(cartera);
      pintar(); fondo.classList.remove("visible");
    });
  

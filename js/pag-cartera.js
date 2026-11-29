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

    // Pedidos activos: los que compres + los de ejemplo
    const PEDIDOS_BASE = [
      { nombre: "Abrigo negro acolchado", img: "abrigo-negro.png", color: "Negro", refTxt: "3443/333/800", progreso: 60 },
      { nombre: "Pantalon azul vaquero", img: "vaquero.png", color: "Azul", refTxt: "4253/213/090", progreso: 25 }
    ];
    const pedidos = [...cargarPedidos().map(p => ({ nombre: p.nombre + (p.cant > 1 ? " x" + p.cant : ""), img: p.img, color: p.color, refTxt: p.ref, progreso: p.progreso, nuevo: true })), ...PEDIDOS_BASE];
    document.getElementById("pedidos").innerHTML = pedidos.map(p => `
      <article class="glass pedido">
        <div class="pr" data-color="${p.color}"><img src="img/${p.img}" alt=""></div>
        <div class="info">${p.nombre}${p.nuevo ? ' <span style="font-size:.6875rem;background:#34c759;color:#fff;border-radius:999px;padding:1px 7px;vertical-align:2px;">Nuevo</span>' : ""}
          <div class="barra"><i style="width:${p.progreso}%"></i></div>
          <small>${p.color}: ${p.refTxt}</small></div>
        <button class="circulo ir" aria-label="Ver pedido"><img src="img/ico-flecha-der.png" alt=""></button>
      </article>`).join("");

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
  

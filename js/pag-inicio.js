    const fila = document.getElementById("topFila");
    const btnMas = document.getElementById("btnMas");
    const fondo = document.getElementById("fondoBusca");
    const input = document.getElementById("inputBusca");
    const lista = document.getElementById("listaTiendas");

    const tiendas = [
      { n: "Zara", logo: "logo-zara.png" }, { n: "Nike", logo: "logo-nike.png" },
      { n: "Chanel", logo: "logo-chanel.png" }, { n: "Lacoste", logo: "logo-lacoste.png" },
      { n: "Adidas", logo: "logo-adidas.png" }, { n: "Ralph Lauren", logo: "logo-ralph-lauren.png" },
      { n: "H&M" }, { n: "Pull&Bear" }, { n: "Bershka" }, { n: "Mango" }, { n: "Massimo Dutti" },
      { n: "Stradivarius" }, { n: "Levi's" }, { n: "Tommy Hilfiger" }, { n: "Puma" }, { n: "Uniqlo" }
    ];

    function pintar(filtro = "") {
      const f = filtro.trim().toLowerCase();
      const res = tiendas.filter(t => t.n.toLowerCase().includes(f));
      lista.innerHTML = res.length
        ? res.map(t => `<a class="item-tienda" href="marca.html?t=${slugTienda(t.n)}&n=${encodeURIComponent(t.n)}">
             <span class="ini">${t.logo ? `<img src="img/${t.logo}" alt="">` : t.n[0]}</span>${t.n}</a>`).join("")
        : '<p class="sin-resultados">Sin resultados</p>';
    }

    // El + de "En tendencia" despliega más prendas (como la flecha del armario); otra vez lo pliega
    const app = document.getElementById("app");
    document.getElementById("btnTend").addEventListener("click", () => {
      app.classList.toggle("tend-abierta");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // La flecha > expande. Ya expandido, el + abre el buscador (teclado nativo en el móvil)
    btnMas.addEventListener("click", () => {
      if (!fila.classList.contains("abierto")) {
        fila.classList.add("abierto");
      } else {
        pintar(); input.value = "";
        fondo.classList.add("visible");
        input.focus();
      }
    });
    input.addEventListener("input", () => pintar(input.value));

    // Tocar fuera de la hoja cierra el buscador
    fondo.addEventListener("click", (e) => {
      if (e.target === fondo) { fondo.classList.remove("visible"); fila.classList.remove("abierto"); }
    });
  


// ---------- Carruseles: En oferta y Combina con lo tuyo ----------
const ZARA = TIENDAS.zara.productos;
const celda = (p) => `<div class="pr ${p.id === "z-zapas" ? "horizontal" : ""}" data-color="${p.color}" data-tienda="zara:${p.id}"><img src="img/${p.img}" alt="${p.nombre}"></div>`;
function montarCarrusel(idCar, idDots, lista) {
  const car = document.getElementById(idCar);
  let html = "";
  for (let i = 0; i < lista.length; i += 3) html += `<div class="pagina">${lista.slice(i, i + 3).map(celda).join("")}</div>`;
  car.innerHTML = html;
  carrusel(car, document.getElementById(idDots));
}
montarCarrusel("carOferta", "dotsOferta", ZARA.filter(p => p.antes));
const IDS_COMBINA = ["z-camiseta-negra", "z-vaquero-azul", "z-bermuda-beige", "z-americana", "z-jersey-rayas", "z-vaquero", "z-sudadera-turquesa", "z-pantalon-gris", "z-abrigo-negro"];
montarCarrusel("carCombina", "dotsCombina", IDS_COMBINA.map(id => ZARA.find(p => p.id === id)));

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
  

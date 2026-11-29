    // Combinaciones de pega: [imagen, color]
    const outfits = [
      [["abrigo-negro.png","Negro"], ["jersey-rayas.png","Azul y marrón"], ["pantalon-azul.png","Azul claro"], ["zapatillas.png","Blanco"]],
      [["americana-azul.png","Azul marino"], ["camiseta-negra.png","Negro"], ["vaquero.png","Azul"], ["zapatillas.png","Blanco"]],
      [["sudadera-turquesa.png","Turquesa"], ["camiseta-blanca.png","Blanco"], ["pantalon-gris.png","Gris"], ["zapas-oferta.png","Negro"]]
    ];
    let n = 0;
    const grid = document.getElementById("grid");
    document.getElementById("generar").addEventListener("click", () => {
      n = (n + 1) % outfits.length;
      grid.style.opacity = 0; grid.style.transform = "scale(.94)";
      setTimeout(() => {
        grid.querySelectorAll(".pr").forEach((el, i) => {
          el.dataset.color = outfits[n][i][1];
          el.querySelector("img").src = "img/" + outfits[n][i][0];
        });
        grid.style.opacity = 1; grid.style.transform = "none";
      }, 200);
    });
    const guardar = document.getElementById("guardar");
    guardar.addEventListener("click", () => {
      // El outfit que se ve ahora mismo se guarda en "Outfits guardados" con el nombre que elijas
      const prendas = outfits[n].map(o => [o[0], o[1]]);
      pedirNombreOutfit(prendas, "Outfit de 13º", (nombre) => {
        guardar.textContent = "¡Guardado!"; guardar.disabled = true;
        toast("Outfit «" + nombre + "» guardado");
        setTimeout(() => (window.location.href = "armario.html"), 900);
      });
    });
  

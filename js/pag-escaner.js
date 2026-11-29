    // Resultado de pega: la IA "rellena" los campos poco a poco
    const campos = [["a-tipo", 1], ["a-marca", 1], ["a-c1", 1], ["a-c2", 1]];
    const btn = document.getElementById("btnGuardar");
    document.querySelectorAll(".fila-an select").forEach(s => s.classList.add("cargando"));
    campos.forEach(([id, i], n) => {
      setTimeout(() => {
        const s = document.getElementById(id);
        s.selectedIndex = i; s.classList.remove("cargando");
        if (n === campos.length - 1) btn.disabled = false;
      }, 600 + n * 450);
    });
    btn.addEventListener("click", () => {
      // La prenda escaneada se añade a Mi armario (la primera)
      anadirPrenda("camiseta-azul.jpg", document.getElementById("a-c1").value === "Navy Blue" ? "Azul marino" : document.getElementById("a-c1").value);
      btn.textContent = "¡Guardado en tu armario!"; btn.disabled = true; toast("Camiseta añadida a tu armario");
      setTimeout(() => (window.location.href = "armario.html"), 800);
    });
  

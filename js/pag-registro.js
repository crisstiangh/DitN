    const txt = "DitN ".repeat(40);
    document.getElementById("p1").textContent = txt;
    document.getElementById("p2").textContent = txt;
    // Autenticación de pega: guardamos el nombre y pasamos a la app
    document.getElementById("registro").addEventListener("submit", (e) => {
      e.preventDefault();
      try { localStorage.setItem("usuario", document.getElementById("usuario").value); } catch (err) {}
      window.location.href = "armario.html";
    });
  

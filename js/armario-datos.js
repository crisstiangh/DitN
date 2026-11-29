/* =====================================================================
   Datos del armario compartidos por varias pantallas
   (armario, asistente, escáner, ajustes...). Se guardan en localStorage.
   ===================================================================== */
const ARM_KEY = "dn-armario";
const ARM_VERSION = 2;        // si cambias la estructura, sube este número y se reinicia

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const fechaHoyISO = () => new Date().toISOString().slice(0, 10);
function fechaBonita(iso) { const [y, m, d] = iso.split("-"); return `${Number(d)} ${MESES[Number(m) - 1]} ${y}`; }

function armarioDefecto() {
  return {
    v: ARM_VERSION,
    orden: ["armario", "escanear", "ideas", "outfits"],
    ocultos: [],
    // [imagen, color]  (las 3 primeras se ven plegado; el resto, al desplegar)
    armario: [
      ["zapatillas.png", "Blanco"], ["pantalon-negro.png", "Negro"], ["camiseta-estampada.jpg", "Gris y azul"],
      ["camiseta-negra.png", "Negro"], ["camiseta-blanca.png", "Blanco"], ["vaquero.png", "Azul"],
      ["pantalon-azul.png", "Azul claro"], ["pantalon-gris.png", "Gris"], ["jersey-rayas.png", "Azul y marrón"],
      ["sudadera-turquesa.png", "Turquesa"], ["sudadera-negra.png", "Negro"], ["abrigo-negro.png", "Negro"],
      ["americana-azul.png", "Azul marino"], ["bermuda-beige.png", "Beige"], ["bolso.png", "Marrón"]
    ],
    ideas: [["camiseta-blanca.png", "Blanco"], ["vaquero.png", "Azul"], ["jersey-rayas.png", "Azul y marrón"]],
    // Outfits guardados: nombre, fecha y las prendas que lo forman
    outfits: [
      { n: "Domingo cómodo", f: "2026-11-22", p: [["pantalon-gris.png", "Gris"], ["sudadera-turquesa.png", "Turquesa"], ["zapatillas.png", "Blanco"]] },
      { n: "Look de oficina", f: "2026-11-15", p: [["americana-azul.png", "Azul marino"], ["camiseta-blanca.png", "Blanco"], ["pantalon-negro.png", "Negro"]] },
      { n: "Fin de semana", f: "2026-11-08", p: [["jersey-rayas.png", "Azul y marrón"], ["vaquero.png", "Azul"], ["zapatillas.png", "Blanco"]] }
    ]
  };
}
function cargarArmario() {
  try { const s = JSON.parse(localStorage.getItem(ARM_KEY)); if (s && s.v === ARM_VERSION) return s; } catch (e) {}
  return armarioDefecto();
}
function guardarArmario(s) { s.v = ARM_VERSION; try { localStorage.setItem(ARM_KEY, JSON.stringify(s)); } catch (e) {} }
function anadirOutfit(nombre, prendas) {
  const s = cargarArmario(); s.outfits.unshift({ n: nombre, f: fechaHoyISO(), p: prendas }); guardarArmario(s);
}
function anadirPrenda(img, color) {
  const s = cargarArmario(); s.armario.unshift([img, color]); guardarArmario(s);
}

// Conjuntos sugeridos de "Ideas para hoy": camiseta/jersey + pantalón + calzado
const COMBOS = [
  { n: "Casual de diario",   p: [["camiseta-blanca.png", "Blanco"],    ["vaquero.png", "Azul"],            ["zapatillas.png", "Blanco"]] },
  { n: "Cómodo y negro",     p: [["camiseta-negra.png", "Negro"],      ["pantalon-gris.png", "Gris"],      ["zapas-oferta.png", "Negro"]] },
  { n: "Aire retro",         p: [["jersey-rayas.png", "Azul y marrón"],["pantalon-azul.png", "Azul claro"],["zapatillas.png", "Blanco"]] },
  { n: "Primavera en otoño", p: [["camiseta-estampada.jpg", "Gris y azul"], ["bermuda-beige.png", "Beige"], ["zapatillas.png", "Blanco"]] },
  { n: "Elegante informal",  p: [["americana-azul.png", "Azul marino"],["camiseta-blanca.png", "Blanco"], ["pantalon-negro.png", "Negro"]] }
];

// Hoja para ponerle nombre a un outfit antes de guardarlo
function pedirNombreOutfit(prendas, sugerido, alGuardar) {
  let f = document.getElementById("fondoNombre");
  if (!f) {
    f = document.createElement("div"); f.className = "fondo"; f.id = "fondoNombre";
    f.innerHTML = `<div class="hoja"><h3>Guardar outfit</h3>
      <div id="nomPrev" style="display:flex;justify-content:center;gap:8px;margin-bottom:12px;"></div>
      <input class="campo" id="nomInput" placeholder="Nombre del outfit" maxlength="28" autocomplete="off" style="background:#2c3a55;margin-bottom:6px;">
      <p style="text-align:center;font-size:.8125rem;opacity:.7;margin-bottom:12px;">Se guardará con la fecha de hoy</p>
      <button class="btn btn-verde" id="nomOk">Guardar</button></div>`;
    document.body.appendChild(f);
    f.addEventListener("click", (e) => { if (e.target === f) f.classList.remove("visible"); });
  }
  document.getElementById("nomPrev").innerHTML = prendas.map(p => `<div class="pr" style="width:64px;height:76px;"><img src="img/${p[0]}" alt=""></div>`).join("");
  const inp = document.getElementById("nomInput"); inp.value = sugerido || "";
  const ok = document.getElementById("nomOk"), nuevo = ok.cloneNode(true); ok.replaceWith(nuevo);
  nuevo.addEventListener("click", () => {
    const n = inp.value.trim() || sugerido || "Mi outfit";
    anadirOutfit(n, prendas); f.classList.remove("visible"); alGuardar && alGuardar(n);
  });
  f.classList.add("visible"); setTimeout(() => inp.focus(), 150);
}

// Perfil de usuario (se edita en Ajustes)
function cargarPerfil() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem("dn-perfil")) || {}; } catch (e) {}
  let usuario = ""; try { usuario = localStorage.getItem("usuario") || ""; } catch (e) {}
  return Object.assign({ nombre: "Pedro Gallego Pirlea", usuario: usuario || "pedro", ciudad: "", bio: "", foto: "" }, p);
}

// toast("texto")  ·  toast("texto", { accion: "Deshacer", fn: () => ... })
function toast(msg, op) {
  document.querySelectorAll(".toast").forEach(x => x.remove());
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
  if (op) {
    const b = document.createElement("button"); b.textContent = op.accion;
    b.addEventListener("click", () => { t.remove(); op.fn(); }); t.appendChild(b);
  }
  setTimeout(() => { t.style.transition = "opacity .3s"; t.style.opacity = 0; setTimeout(() => t.remove(), 320); }, op ? 4500 : 1800);
}

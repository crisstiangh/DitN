/* Datos de pega que usan varias pantallas (marketplace, ficha de prenda...) */
const PRODUCTOS = [
  { id: "abrigo-negro",   nombre: "Abrigo negro",          precio: 49.99, img: "abrigo-negro.png",   color: "Negro",  cat: "u", vendedor: "Sofía G." },
  { id: "pantalon-azul",  nombre: "Pantalón azul",         precio: 34.99, img: "vaquero.png",        color: "Azul",   cat: "u", vendedor: "Marcos R." },
  { id: "sudadera-negra", nombre: "Sudadera negra",        precio: 29.99, img: "sudadera-negra.png", color: "Negro",  cat: "u", vendedor: "Lucía P." },
  { id: "americana-azul", nombre: "Americana azul",        precio: 59.99, img: "americana-azul.png", color: "Azul marino", cat: "h", vendedor: "Álvaro T." },
  { id: "vaquero-azul",   nombre: "Vaquero azul",          precio: 34.99, img: "pantalon-azul.png",  color: "Azul claro",  cat: "u", vendedor: "Irene M." },
  { id: "bermuda-beige",  nombre: "Bermuda beige",         precio: 24.99, img: "bermuda-beige.png",  color: "Beige",  cat: "h", vendedor: "Dani C." },
  { id: "pantalon-gris",  nombre: "Pantalón gris chándal", precio: 24.99, img: "pantalon-gris.png",  color: "Gris",   cat: "u", vendedor: "Sofía G." },
  // Vendedor en Londres: precio en libras y talla UK (la ficha la convierte a tu sistema de tallas)
  { id: "jersey-rayas",   nombre: "Jersey rayas",          precio: 49.95, img: "jersey-rayas.png",   color: "Azul y marrón", cat: "u", vendedor: "Paula V.",
    moneda: "GBP", ciudad: "Londres", tallaV: { sis: "UK", num: 12 }, pechoV: 98, oferta: 42.99 },
  { id: "bolso-beige",    nombre: "Bolso beige",           precio: 34.99, img: "bolso.png",          color: "Marrón", cat: "m", vendedor: "Carla S." },
  // Prendas que salen en otras pantallas
  { mkt: false, id: "camiseta-negra",   nombre: "Camiseta negra",    precio: 14.99, img: "camiseta-negra.png",   color: "Negro",    cat: "u", vendedor: "Zara" },
  { mkt: false, id: "sudadera-turquesa",nombre: "Sudadera turquesa", precio: 34.99, img: "sudadera-turquesa.png",color: "Turquesa", cat: "u", vendedor: "Zara" },
  { mkt: false, id: "zapas-oferta",     nombre: "Zapatillas negras", precio: 39.99, img: "zapas-oferta.png",     color: "Negro",    cat: "u", vendedor: "Dani C." }
  ,
  // Más anuncios de segunda mano (para las páginas 2 y 3 del marketplace)
  { id: "chaqueta-bomber",  nombre: "Chaqueta bomber negra",  precio: 44.99, img: "abrigo-negro.png",       color: "Negro",  cat: "u", vendedor: "Hugo B." },
  { id: "vaquero-pitillo",  nombre: "Vaquero pitillo claro",  precio: 27.99, img: "pantalon-azul.png",      color: "Azul claro", cat: "u", vendedor: "Nerea F." },
  { id: "sudadera-capucha", nombre: "Sudadera con capucha",   precio: 31.99, img: "sudadera-negra.png",     color: "Negro",  cat: "u", vendedor: "Iván D." },
  { id: "blazer-marino",    nombre: "Blazer azul marino",     precio: 64.99, img: "americana-azul.png",     color: "Azul marino", cat: "h", vendedor: "Raúl A." },
  { id: "pantalon-recto",   nombre: "Pantalón azul recto",    precio: 36.99, img: "vaquero.png",            color: "Azul",   cat: "u", vendedor: "Elena V." },
  { id: "short-chino",      nombre: "Short chino beige",      precio: 21.99, img: "bermuda-beige.png",      color: "Beige",  cat: "h", vendedor: "Sergio L." },
  { id: "jogger-oversize",  nombre: "Jogger gris oversize",   precio: 26.99, img: "pantalon-gris.png",      color: "Gris",   cat: "u", vendedor: "Claudia R." },
  { id: "jersey-punto",     nombre: "Jersey de punto rayas",  precio: 33.99, img: "jersey-rayas.png",       color: "Azul y marrón", cat: "u", vendedor: "Tomás H." },
  { id: "tote-ante",        nombre: "Tote de ante",           precio: 39.99, img: "bolso.png",              color: "Marrón", cat: "m", vendedor: "Alba N." },
  { id: "camiseta-basica",  nombre: "Camiseta negra básica",  precio: 11.99, img: "camiseta-negra.png",     color: "Negro",  cat: "u", vendedor: "Mario O." },
  { id: "polo-turquesa",    nombre: "Sudadera cuello polo",   precio: 28.99, img: "sudadera-turquesa.png",  color: "Turquesa", cat: "u", vendedor: "Laura K." },
  { id: "zapatillas-blancas", nombre: "Zapatillas blancas",   precio: 49.99, img: "zapatillas.png",         color: "Blanco", cat: "u", vendedor: "Dani C." },
  { id: "camiseta-estampada", nombre: "Camiseta estampada",   precio: 19.99, img: "camiseta-estampada.jpg", color: "Gris y azul", cat: "u", vendedor: "Rocío J." },
  { id: "pantalon-ancho",   nombre: "Pantalón negro ancho",   precio: 38.99, img: "pantalon-negro.png",     color: "Negro",  cat: "u", vendedor: "Adrián S." },
  { id: "camiseta-stwd",    nombre: "Camiseta blanca STWD",   precio: 17.99, img: "camiseta-blanca.png",    color: "Blanco", cat: "u", vendedor: "Vera P." }
];

// precioTxt(29.99) -> "29,99€" · precioTxt(49.95, "GBP") -> "49,95 £" (vendedores de Reino Unido)
const precioTxt = (n, moneda) => n.toFixed(2).replace(".", ",") + (moneda === "GBP" ? " £" : "€");
const buscarProducto = (id) => PRODUCTOS.find(p => p.id === id);

/* ===================== TIENDAS (prendas NUEVAS) =====================
   Las prendas de Compra (oferta, tendencia...) pertenecen a una tienda y abren su catálogo.
   Las prendas de Re-venta (PRODUCTOS) son de segunda mano y abren la ficha con chat.
   antes = precio anterior (si tiene, es una oferta) · outfits = en cuántos outfits encaja · nuevo = novedad */
const TIENDAS = {
  zara: {
    nombre: "Zara", logo: "logo-zara-grande.png", grande: true,
    productos: [
      { id: "z-pantalon-gris",     nombre: "Pantalón gris chándal", precio: 24.99, img: "pantalon-gris.png",     color: "Gris",     outfits: 2, cat: "u", nuevo: true },
      { id: "z-sudadera-negra",    nombre: "Sudadera negra",        precio: 22.99, antes: 34.99, img: "sudadera-negra.png", color: "Negro", outfits: 3, cat: "u" },
      { id: "z-camiseta-negra",    nombre: "Camiseta negra",        precio: 14.99, img: "camiseta-negra.png",    color: "Negro",    outfits: 5, cat: "u" },
      { id: "z-sudadera-turquesa", nombre: "Sudadera turquesa",     precio: 34.99, img: "sudadera-turquesa.png", color: "Turquesa", outfits: 1, cat: "u", nuevo: true },
      { id: "z-bolso",             nombre: "Bolso tote",            precio: 34.99, antes: 49.99, img: "bolso.png", color: "Marrón", outfits: 1, cat: "m" },
      { id: "z-zapas",             nombre: "Zapatillas negras",     precio: 49.99, antes: 69.99, img: "zapas-oferta.png", color: "Negro", outfits: 2, cat: "u" },
      { id: "z-abrigo-negro",      nombre: "Abrigo acolchado",      precio: 59.99, img: "abrigo-negro.png",      color: "Negro",    outfits: 4, cat: "u", nuevo: true },
      { id: "z-vaquero-azul",      nombre: "Vaquero azul",          precio: 29.99, antes: 39.99, img: "pantalon-azul.png", color: "Azul claro", outfits: 3, cat: "u" },
      { id: "z-bermuda-beige",     nombre: "Bermuda beige",         precio: 19.99, antes: 24.99, img: "bermuda-beige.png", color: "Beige", outfits: 2, cat: "h" },
      { id: "z-americana",         nombre: "Americana azul",        precio: 59.99, antes: 79.99, img: "americana-azul.png", color: "Azul marino", outfits: 2, cat: "h", nuevo: true },
      { id: "z-jersey-rayas",      nombre: "Jersey rayas",          precio: 29.99, antes: 39.99, img: "jersey-rayas.png", color: "Azul y marrón", outfits: 3, cat: "u" },
      { id: "z-vaquero",           nombre: "Pantalón vaquero",      precio: 34.99, img: "vaquero.png",           color: "Azul",     outfits: 2, cat: "u" }
    ]
  },
  nike: {
    nombre: "Nike", logo: "logo-nike.png",
    productos: [
      { id: "n-zapatillas",      nombre: "Zapatillas Air Force",  precio: 89.99, img: "zapatillas.png",         color: "Blanco", outfits: 3, cat: "u" },
      { id: "n-pantalon-negro",  nombre: "Pantalón negro",        precio: 54.99, img: "pantalon-negro.png",     color: "Negro",  outfits: 4, cat: "u", nuevo: true },
      { id: "n-camiseta",        nombre: "Camiseta oversize",     precio: 34.99, antes: 44.99, img: "camiseta-estampada.jpg", color: "Gris y azul", outfits: 2, cat: "u" }
    ]
  },
  chanel:  { nombre: "Chanel",       logo: "logo-chanel.png",        productos: [] },
  lacoste: { nombre: "Lacoste",      logo: "logo-lacoste.png",       productos: [] },
  adidas:  { nombre: "Adidas",       logo: "logo-adidas.png",        productos: [] },
  ralphlauren: { nombre: "Ralph Lauren", logo: "logo-ralph-lauren.png", productos: [] }
};

const slugTienda = (n) => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
// Busca una prenda de tienda por su id en todas las tiendas
function buscarEnTiendas(id) {
  for (const k in TIENDAS) {
    const p = TIENDAS[k].productos.find(x => x.id === id);
    if (p) return { tienda: k, prod: p };
  }
  return null;
}

// Prendas guardadas (corazón). Se comparten entre Compra, Guardadas y Ajustes
const GUARDADAS_DEFECTO = ["n-zapatillas", "n-pantalon-negro", "z-jersey-rayas", "z-americana", "z-vaquero-azul", "z-sudadera-turquesa", "z-bolso"];
function cargarGuardadas() {
  try { const g = JSON.parse(localStorage.getItem("dn-guardadas")); if (Array.isArray(g)) return g; } catch (e) {}
  return GUARDADAS_DEFECTO.slice();
}
function guardarGuardadas(ids) { try { localStorage.setItem("dn-guardadas", JSON.stringify(ids)); } catch (e) {} }

// Cartera y pedidos (se guardan en el navegador)
function cargarCartera() {
  try { const c = JSON.parse(localStorage.getItem("dn-cartera")); if (c && typeof c.saldo === "number") return c; } catch (e) {}
  return { saldo: 149.99, movs: [["ico-camiseta", "Venta Camiseta", 19.99], ["ico-ingreso", "Depositado", 20.00], ["ico-chaleco", "Venta Chaleco", 24.99], ["ico-retirada", "Retirado", -50.00]] };
}
function guardarCartera(c) { try { localStorage.setItem("dn-cartera", JSON.stringify(c)); } catch (e) {} }
function cargarPedidos() { try { return JSON.parse(localStorage.getItem("dn-pedidos")) || []; } catch (e) { return []; } }
function anadirPedido(p) { const l = cargarPedidos(); l.unshift(p); try { localStorage.setItem("dn-pedidos", JSON.stringify(l)); } catch (e) {} }

// ===================== Sistema de tallas (Ajustes) =====================
const LETRAS_TALLA = ["XS", "S", "M", "L", "XL", "XXL"];
const NUM_TALLA = { EU: [36, 38, 40, 42, 44, 46], US: [4, 6, 8, 10, 12, 14], UK: [8, 10, 12, 14, 16, 18] };
// Índice de talla (0 = XS ... 5 = XXL) según medidas en cm; se toma la más grande de las tres
function calcIdxTalla(pecho, cintura, cadera) {
  const cuenta = (v, lim) => lim.filter(l => v >= l).length;
  return Math.max(cuenta(pecho, [90, 94, 98, 102, 107]), cuenta(cintura, [78, 82, 86, 90, 95]), cuenta(cadera, [92, 96, 100, 104, 109]));
}
const TALLAS_DEFECTO = { sis: "EU", h: 172, pecho: 96, cintura: 82, cadera: 98, letra: null, guardado: false };
function cargarTallas() {
  try { const t = JSON.parse(localStorage.getItem("dn-tallas")); if (t && t.pecho) return Object.assign({}, TALLAS_DEFECTO, t); } catch (e) {}
  return Object.assign({}, TALLAS_DEFECTO);
}
function guardarTallas(t) { try { localStorage.setItem("dn-tallas", JSON.stringify(t)); } catch (e) {} }
// Talla recomendada guardada en el perfil (índice) o null si nunca se guardó
function tallaRecomendadaIdx() {
  const t = cargarTallas();
  if (!t.guardado) return null;
  return t.letra != null ? t.letra : calcIdxTalla(t.pecho, t.cintura, t.cadera);
}

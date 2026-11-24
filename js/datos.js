/* Datos de pega que usan varias pantallas (marketplace, ficha de prenda...) */
const PRODUCTOS = [
  { id: "abrigo-negro",   nombre: "Abrigo negro",          precio: 49.99, img: "abrigo-negro.png",   color: "Negro",  cat: "u", vendedor: "Sofía G." },
  { id: "pantalon-azul",  nombre: "Pantalón azul",         precio: 34.99, img: "vaquero.png",        color: "Azul",   cat: "u", vendedor: "Marcos R." },
  { id: "sudadera-negra", nombre: "Sudadera negra",        precio: 29.99, img: "sudadera-negra.png", color: "Negro",  cat: "u", vendedor: "Lucía P." },
  { id: "americana-azul", nombre: "Americana azul",        precio: 59.99, img: "americana-azul.png", color: "Azul marino", cat: "h", vendedor: "Álvaro T." },
  { id: "vaquero-azul",   nombre: "Vaquero azul",          precio: 34.99, img: "pantalon-azul.png",  color: "Azul claro",  cat: "u", vendedor: "Irene M." },
  { id: "bermuda-beige",  nombre: "Bermuda beige",         precio: 24.99, img: "bermuda-beige.png",  color: "Beige",  cat: "h", vendedor: "Dani C." },
  { id: "pantalon-gris",  nombre: "Pantalón gris chándal", precio: 24.99, img: "pantalon-gris.png",  color: "Gris",   cat: "u", vendedor: "Sofía G." },
  { id: "jersey-rayas",   nombre: "Jersey rayas",          precio: 29.99, img: "jersey-rayas.png",   color: "Azul y marrón", cat: "u", vendedor: "Paula V." },
  { id: "bolso-beige",    nombre: "Bolso beige",           precio: 34.99, img: "bolso.png",          color: "Marrón", cat: "m", vendedor: "Carla S." },
  // Prendas que salen en otras pantallas
  { id: "camiseta-negra",   nombre: "Camiseta negra",    precio: 14.99, img: "camiseta-negra.png",   color: "Negro",    cat: "u", vendedor: "Zara" },
  { id: "sudadera-turquesa",nombre: "Sudadera turquesa", precio: 34.99, img: "sudadera-turquesa.png",color: "Turquesa", cat: "u", vendedor: "Zara" },
  { id: "zapas-oferta",     nombre: "Zapatillas negras", precio: 39.99, img: "zapas-oferta.png",     color: "Negro",    cat: "u", vendedor: "Dani C." }
];

const precioTxt = (n) => n.toFixed(2).replace(".", ",") + "€";
const buscarProducto = (id) => PRODUCTOS.find(p => p.id === id);

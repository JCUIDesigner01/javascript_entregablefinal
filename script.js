// ------------------------------
// 1. Selección de elementos del DOM
// ------------------------------
const contenedorProductos = document.getElementById("contenedor-productos");
const listaCarrito = document.getElementById("lista-carrito");
const totalSpan = document.getElementById("total");
const btnVaciar = document.getElementById("vaciar-carrito");

// ------------------------------
// 2. Inicializar carrito desde localStorage
// ------------------------------
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// ------------------------------
// 3. Cargar productos desde JSON externo
// ------------------------------
async function cargarProductos() {
  try {
    const response = await fetch('productos.json'); // JSON externo
    const productos = await response.json();
    mostrarProductos(productos);
  } catch (error) {
    console.error("Error al cargar productos:", error);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'No se pudieron cargar los productos'
    });
  }
}

// ------------------------------
// 4. Mostrar productos en pantalla
// ------------------------------
function mostrarProductos(productos) {
  productos.forEach(producto => {
    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <img src="${producto.imagen}" alt="${producto.nombre}">
      <h3>${producto.nombre}</h3>
      <p>$${producto.precio.toFixed(2)}</p>
      <button onclick="agregarAlCarrito(${producto.id})">Agregar al carrito</button>
    `;
    contenedorProductos.appendChild(card);
  });
}

// ------------------------------
// 5. Agregar productos al carrito
// ------------------------------
function agregarAlCarrito(id) {
  const productoEnCarrito = carrito.find(item => item.id === id);

  if (productoEnCarrito) {
    productoEnCarrito.cantidad += 1;
    actualizarCarrito();
    Swal.fire({
      icon: 'info',
      title: 'Producto actualizado',
      text: 'Se sumó una unidad más',
      timer: 1200,
      showConfirmButton: false
    });
    return;
  }

  // Si no está en el carrito, buscamos en JSON externo
  fetch('productos.json')
    .then(res => res.json())
    .then(productos => {
      const producto = productos.find(p => p.id === id);
      carrito.push({...producto, cantidad:1});
      actualizarCarrito();
      Swal.fire({
        icon: 'success',
        title: 'Agregado al carrito',
        text: `${producto.nombre} añadido correctamente`,
        timer: 1500,
        showConfirmButton: false
      });
    });
}

// ------------------------------
// 6. Eliminar producto del carrito
// ------------------------------
function eliminarDelCarrito(id) {
  carrito = carrito.filter(item => item.id !== id);
  actualizarCarrito();
  Swal.fire({
    icon: 'warning',
    title: 'Eliminado',
    text: 'Producto eliminado del carrito',
    timer: 1200,
    showConfirmButton: false
  });
}

// ------------------------------
// 7. Vaciar carrito
// ------------------------------
btnVaciar.addEventListener("click", () => {
  carrito = [];
  actualizarCarrito();
  localStorage.removeItem("carrito");
  Swal.fire({
    icon: 'warning',
    title: 'Carrito vacío',
    timer: 1200,
    showConfirmButton: false
  });
});

// ------------------------------
// 8. Actualizar carrito en pantalla y localStorage
// ------------------------------
function actualizarCarrito() {
  listaCarrito.innerHTML = "";
  let total = 0;

  carrito.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${item.nombre} x ${item.cantidad} - $${(item.precio*item.cantidad).toFixed(2)}
      <button onclick="eliminarDelCarrito(${item.id})">X</button>
    `;
    listaCarrito.appendChild(li);
    total += item.precio * item.cantidad;
  });

  totalSpan.textContent = total.toFixed(2);
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

// ------------------------------
// 9. Inicializar
// ------------------------------
cargarProductos();
actualizarCarrito();

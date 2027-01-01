let cartProducts = [];

async function getData() {
  const response = await fetch("camisetas.json");
  if (!response.ok) {
    throw new Error(`No se pudo cargar camisetas.json: ${response.status}`);
  }
  const data = await response.json();
  return data;
}

function getCartProducts() {
  const storedCart = localStorage.getItem("cartProducts");
  if (storedCart) {
    cartProducts = JSON.parse(storedCart);
  }

  updateCart();
}

const productsContainer = document.querySelector("#productos");

function renderProducts(products) {
  for (const product of products) {
    const card = document.createElement("article");
    card.className = "producto";

    const image = document.createElement("img");
    image.src = product.src;
    image.alt = product.nombre;
    image.loading = "lazy"; // para que la imagen no bloquee el renderizado de la página

    const name = document.createElement("h2");
    name.textContent = product.nombre;

    const details = document.createElement("p");
    details.textContent = `Talla: ${product.talla} · $${product.precio.toFixed(2)}`;

    const btn = document.createElement("button");
    btn.textContent = "Agregar al carrito";
    btn.addEventListener("click", () => {
      cartProducts.push(product);
      updateCart();
    });
    card.append(image, name, details, btn);
    productsContainer.append(card);
  }
}

function updateCart() {
  const cartList = document.querySelector("#lista-carrito");
  const totalElement = document.querySelector("#total");

  cartList.innerHTML = "";
  let total = 0;

  for (const product of cartProducts) {
    const listItem = document.createElement("li");
    listItem.textContent = `${product.nombre} - $${product.precio.toFixed(2)}`;
    cartList.append(listItem);
    total += product.precio;
  }

  totalElement.textContent = total.toFixed(2);
  localStorage.setItem("cartProducts", JSON.stringify(cartProducts));
}

function clearCart() {
  cartProducts = [];
  updateCart();
}
document.querySelector("#vaciar-carrito").addEventListener("click", clearCart);

getData()
  .then(renderProducts)
  .catch((error) => {
    console.error(error);
    productsContainer.textContent = "No se pudieron cargar las camisetas.";
  });
getCartProducts();

function getOrders() {
  return JSON.parse(localStorage.getItem("orders")) || [];
}

// Estado simulado: avanza según el tiempo desde que se hizo el pedido
function getOrderStatus(createdAt) {
  const minutes = (Date.now() - createdAt) / 60000;
  if (minutes < 1) return "Pendiente";
  if (minutes < 3) return "Enviado";
  return "Entregado";
}

function renderOrders() {
  const orderList = document.querySelector("#lista-pedidos");
  orderList.innerHTML = "";

  for (const order of getOrders()) {
    const listItem = document.createElement("li");
    listItem.textContent = `Pedido #${order.id} - ${order.productos.join(", ")} - $${order.total.toFixed(2)} - Estado: ${getOrderStatus(order.createdAt)}`;
    orderList.append(listItem);
  }
}

function createOrder() {
  if (cartProducts.length === 0) {
    return;
  }

  const orders = getOrders();
  orders.push({
    id: orders.length + 1,
    productos: cartProducts.map((product) => product.nombre),
    total: cartProducts.reduce((sum, product) => sum + product.precio, 0),
    createdAt: Date.now(),
  });
  localStorage.setItem("orders", JSON.stringify(orders));

  clearCart();
  renderOrders();
}

document.querySelector("#btn-pedido").addEventListener("click", createOrder);
renderOrders();
setInterval(renderOrders, 5000); // refresca los estados

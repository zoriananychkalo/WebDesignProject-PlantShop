// cart.js - a simple shopping cart that lives in the browser's localStorage.
//
// The cart is saved as a list of { id, qty } objects, for example:
//   [ { "id": "1", "qty": 2 }, { "id": "4", "qty": 1 } ]
// Only ids and quantities are stored. Names, prices and images are looked
// up from /api/products, so they always match products.json.
//
// You do NOT need to change this file to style your cart.
// To change how a cart row looks, edit cartItemHTML() and cartSummaryHTML()
// below, or just style the class names they use in your CSS.

const CART_KEY = 'cart';

// orders over this amount (in euro) get free delivery
const FREE_DELIVERY_OVER = 50;

// ---------- HTML templates: change these to restyle the cart page ----------

// HTML for one row in the cart. "product" comes from products.json.
function cartItemHTML(product, qty) {
  return `
    <li class="cart-item">
          <img class="cart-item-image" src="/images/products/${product.image}-300.webp" alt="" width="90" height="60">
      <div class="cart-item-details">
        <a href="/product/${product.id}">${product.name}</a>
        <p>${euro(product.price)} each</p>
      </div>
      <div class="cart-item-quantity">
        <label for="qty-${product.id}">Quantity</label>
        <button type="button" class="qty-button" data-step="-1" data-id="${product.id}" aria-label="One less">&minus;</button>
        <input type="number" id="qty-${product.id}" min="1" max="99"
        value="${qty}" data-qty="${product.id}">
        <button type="button" class="qty-button" data-step="1" data-id="${product.id}" aria-label="One more">+</button>
      </div>
      <p class="line-total">${euro(product.price * qty)}</p>
      <button type="button" class="cart-remove" data-remove="${product.id}">
        <img src="/images/icon-bin.svg" alt="Remove ${product.name}" width="24" height="24">
      </button>
    </li>`;
}

function cartSummaryHTML(total) {
  return `
    <div class="cart-summary">
      <p>Total: <strong>${euro(total)}</strong></p>
      <a href="/checkout" class="btn btn-primary">Checkout</a>
    </div>`;
}

// HTML shown when the cart has nothing in it
function emptyCartHTML() {
  return `<p>Your cart is empty. <a href="/shop">Visit the shop</a></p>`;
}

// ---------- reading and saving the cart ----------

// get the cart from localStorage (an empty list if nothing is saved yet)
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (error) {
    // the saved data was broken, so start again with an empty cart
    return [];
  }
}

// save the cart to localStorage and update the count in the nav
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

// add one of a product (or more, if qty is given)
function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) {
    item.qty += qty; // already in the cart: increase the quantity
  } else {
    cart.push({ id: id, qty: qty }); // not in the cart yet: add it
  }
  saveCart(cart);
}

// change the quantity of a product that is already in the cart
function setQuantity(id, qty) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) {
    item.qty = qty;
    saveCart(cart);
  }
}

// take a product out of the cart completely
function removeFromCart(id) {
  const cart = getCart().filter((i) => i.id !== id);
  saveCart(cart);
}

// empty the whole cart (useful after checkout)
function clearCart() {
  saveCart([]);
}

// total number of items, e.g. 2 coffees + 1 mug = 3
function cartCount() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

// ---------- updating the page ----------

// format a number as euro, e.g. 12.5 -> "€12.50"
function euro(amount) {
  return '€' + Number(amount).toFixed(2);
}

// put the item count into every element with data-cart-count
function updateCartCount() {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = cartCount();
  });
}

// build the cart page from what is in localStorage
async function renderCart() {
  const container = document.getElementById('cart-items');
  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = emptyCartHTML();
    return;
  }

  // get the full product details from the server
  const response = await fetch('/api/products');
  const products = await response.json();

  let rows = '';
  let total = 0;
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    if (product) {
      rows += cartItemHTML(product, item.qty);
      total += product.price * item.qty;
    }
  });

  container.innerHTML = `<ul class="cart-list">${rows}</ul>` + cartSummaryHTML(total);
}

// build the short list of products on the checkout page
// build the short list of products on the checkout page
async function renderOrderSummary() {
  const container = document.getElementById('order-items');
  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = emptyCartHTML();
    return;
  }

  const response = await fetch('/api/products');
  const products = await response.json();

  let rows = '';
  let total = 0;
  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    if (product) {
      rows += `
        <li class="order-item">
          <span>${product.name} &times; ${item.qty}</span>
          <span>${euro(product.price * item.qty)}</span>
        </li>`;
      total += product.price * item.qty;
    }
  });

  // tell the customer when the order qualifies for free delivery
  const delivery = total > 50
  ? '<li class="order-item free-delivery"><span>Delivery</span><span>Free</span></li>'
  : '';

   container.innerHTML = `
    <ul class="order-list">${rows}${delivery}</ul>
    <p class="order-total"><span>Total</span>
    <strong>${euro(total)}</strong></p>
  `;
}

// ---------- listening for clicks and changes ----------

// one click listener for the whole page. It checks what was clicked.
document.addEventListener('click', (event) => {
  // an "Add to cart" button
  const addButton = event.target.closest('[data-add-to-cart]');
  if (addButton) {
    const id = addButton.dataset.addToCart;
    addToCart(id);
    // show a message near the button (screen readers read it out too)
    const message = addButton.parentElement.querySelector('[data-cart-message]')
                 || document.querySelector('[data-cart-message]');
    if (message) {
      const card = addButton.closest('article');
      const name = card ? card.querySelector('h1, h2, h3').textContent : 'Item';
      message.textContent = `Added ${name} to your cart.`;
    }
  }

  // a "-" or "+" button next to the quantity box
  const stepButton = event.target.closest('[data-step]');
  if (stepButton) {
    const id = stepButton.dataset.id;
    const item = getCart().find((i) => i.id === id);
    const qty = item.qty + Number(stepButton.dataset.step);
    if (qty >= 1 && qty <= 99) {
      setQuantity(id, qty);
      // redrawing the cart replaces the buttons, so put keyboard focus back on the same one
      renderCart().then(() => {
        document.querySelector(`[data-step="${stepButton.dataset.step}"][data-id="${id}"]`).focus();
      });
    }
  }

  // a "Remove" button on the cart page
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) {
    removeFromCart(removeButton.dataset.remove);
    renderCart();
  }
});

// a quantity box on the cart page was changed
document.addEventListener('change', async (event) => {
  if (event.target.matches('[data-qty]')) {
    const id = event.target.dataset.qty;
    const qty = parseInt(event.target.value, 10);
    if (qty > 0) {
      setQuantity(id, qty);
    } else {
      removeFromCart(id);
    }
    await renderCart();
    // redrawing the cart replaces the box, so put keyboard focus back on it
    const box = document.getElementById('qty-' + id);
    if (box) box.focus();
  }
});

// when the page first loads
updateCartCount();
if (document.getElementById('cart-items')) {
  renderCart();
}

if (document.getElementById('order-items')) {
  renderOrderSummary();
}
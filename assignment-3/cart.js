const cartItems = document.getElementById("cart-items");
const emptyMsg = document.getElementById("empty-msg");
const totalEl = document.getElementById("total");

// ============ Render the cart (map + reduce) ============
function renderCart() {
  const cart = getCart();

  emptyMsg.classList.toggle("d-none", cart.length > 0);

  cartItems.innerHTML = cart.map(item => `
    <div class="row align-items-center border-bottom py-3 g-2">
      <div class="col-3 col-md-2">
        <img src="${item.image}" class="img-fluid" alt="${item.name}">
      </div>
      <div class="col-9 col-md-4 fw-bold">
        ${item.name}<br><span class="fw-normal">£${item.price.toFixed(2)}</span>
      </div>
      <div class="col-6 col-md-3">
        <input type="number" min="1" value="${item.qty}" class="form-control qty-input" data-id="${item.id}">
      </div>
      <div class="col-6 col-md-3 text-end">
        £${(item.price * item.qty).toFixed(2)}<br>
        <button class="btn btn-sm btn-outline-danger remove-btn" data-id="${item.id}">Remove</button>
      </div>
    </div>`).join("");

  totalEl.textContent = cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2);
}

// change quantity (map)
cartItems.addEventListener("change", e => {
  if (e.target.classList.contains("qty-input")) {
    const id = Number(e.target.dataset.id);
    const qty = Math.max(1, Number(e.target.value) || 1);
    saveCart(getCart().map(item => item.id === id ? { ...item, qty: qty } : item));
    renderCart();
  }
});

// remove item (filter)
cartItems.addEventListener("click", e => {
  if (e.target.classList.contains("remove-btn")) {
    const id = Number(e.target.dataset.id);
    saveCart(getCart().filter(item => item.id !== id));
    renderCart();
  }
});

renderCart();

// ============ Checkout form with regex validation ============
const form = document.getElementById("checkout");
const result = document.getElementById("result");

const rules = {
  name:    [/^[A-Za-z ]{2,}$/,            "Enter your full name (letters only)."],
  email:   [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email like name@example.com."],
  phone:   [/^\+?\d{10,13}$/,             "Enter a valid phone number (10 to 13 digits)."],
  address: [/^.{10,}$/,                   "Enter your full address (at least 10 characters)."]
};

form.addEventListener("submit", e => {
  e.preventDefault();
  let allValid = true;

  for (const field in rules) {
    const [pattern, message] = rules[field];
    const valid = pattern.test(document.getElementById(field).value.trim());
    document.getElementById("err-" + field).textContent = valid ? "" : message;
    if (!valid) allValid = false;
  }

  if (!allValid) {
    result.textContent = "";
    return;
  }

  if (getCart().length === 0) {
    result.textContent = "Your cart is empty.";
    result.className = "mt-3 text-danger";
    return;
  }

  result.textContent = "Order placed! Thank you.";
  result.className = "mt-3 text-success";
  saveCart([]);
  renderCart();
  form.reset();
});
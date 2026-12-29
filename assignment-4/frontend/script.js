// ============ Cart helpers (used on every page) ============
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCount();
}

function updateCount() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = count;
}

function addToCart(product, qty) {
  const cart = getCart();
  const found = cart.find(item => item.id === product.id);
  if (found) {
    found.qty += qty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: qty });
  }
  saveCart(cart);
}

updateCount();

// ============ Header: login / logout link ============
const authLink = document.getElementById("auth-link");
if (authLink && localStorage.getItem("token")) {
  authLink.textContent = "Logout";
  authLink.href = "#";
  authLink.addEventListener("click", e => {
    e.preventDefault();
    localStorage.removeItem("token");
    location.reload();
  });
}

// ============ Product page: load one product from the API ============
const addBtn = document.getElementById("add-btn");
if (addBtn) {
  const id = new URLSearchParams(location.search).get("id");
  fetch("/api/products/" + id)
    .then(res => {
      if (!res.ok) throw new Error("not found");
      return res.json();
    })
    .then(p => {
      document.title = "ShopFast - " + p.name;
      document.getElementById("p-image").src = p.image;
      document.getElementById("p-image").alt = p.name;
      document.getElementById("p-brand").textContent = p.brand;
      document.getElementById("p-name").textContent = p.name;
      document.getElementById("p-price").textContent = "£" + p.price.toFixed(2);
      document.getElementById("p-desc").textContent = p.description;

      addBtn.addEventListener("click", () => {
        const qty = Math.max(1, Number(document.getElementById("qty").value) || 1);
        addToCart(p, qty);
      });
    })
    .catch(() => {
      document.getElementById("p-name").textContent = "Product not found";
    });
}

// ============ Listing page: load all products from the API ============
const grid = document.getElementById("grid");
if (grid) {
  fetch("/api/products")
    .then(res => res.json())
    .then(products => {
      renderProducts(products);
      setupTools();

      // one listener handles every "Add to Cart" button
      grid.addEventListener("click", e => {
        if (e.target.dataset.id) {
          const product = products.find(p => p.id === Number(e.target.dataset.id));
          addToCart(product, 1);
        }
      });
    })
    .catch(() => {
      grid.innerHTML = "<p class='text-danger'>Could not load products.</p>";
    });
}

function renderProducts(products) {
  grid.innerHTML = products.map(p => `
    <div class="col ${p.category}">
      <div class="card border-0 h-100">
        <div class="position-relative">
          <img src="${p.image}" class="card-img-top" alt="${p.name}">
          <span class="position-absolute top-0 end-0 m-2 fs-5">♡</span>
        </div>
        <div class="card-body px-0">
          <p class="small text-muted mb-1">${p.brand}</p>
          <h5 class="card-title fs-6 fw-bold"><a href="product.html?id=${p.id}">${p.name}</a></h5>
          <p class="card-text">£${p.price.toFixed(2)}</p>
          <button class="btn btn-dark rounded-pill" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    </div>`).join("");
}

// ============ Midterm tools: search, sort, Premium ============
function setupTools() {
  const cards = Array.from(grid.children);
  const search = document.getElementById("search");
  const empty = document.getElementById("empty");
  const sortBtn = document.getElementById("sort");
  let ascending = true;

  function getPrice(card) {
    const text = card.querySelector(".card-text").textContent;
    return parseFloat(text.replace(/[^0-9.]/g, ""));
  }

  // Premium label (price over N x 100 = 5400)
  cards.forEach(card => {
    if (getPrice(card) > 5400) {
      const tag = document.createElement("span");
      tag.className = "badge bg-warning text-dark ms-2";
      tag.textContent = "Premium";
      card.querySelector(".card-title").appendChild(tag);
    }
  });

  // live search, works together with the CSS category filter
  function filterCards() {
    const text = search.value.toLowerCase();
    let shown = 0;
    cards.forEach(card => {
      const name = card.querySelector(".card-title").textContent.toLowerCase();
      const match = name.includes(text);
      card.classList.toggle("no-match", !match);
      if (match && getComputedStyle(card).display !== "none") shown++;
    });
    empty.classList.toggle("d-none", shown > 0);
    grid.classList.toggle("d-none", shown === 0);
  }

  search.addEventListener("input", filterCards);
  document.querySelectorAll("input[name='cat']").forEach(r =>
    r.addEventListener("change", filterCards)
  );

  // sort by price, alternating low-high / high-low
  sortBtn.addEventListener("click", () => {
    const sorted = [...cards].sort((a, b) =>
      ascending ? getPrice(a) - getPrice(b) : getPrice(b) - getPrice(a)
    );
    sorted.forEach(card => grid.appendChild(card));
    ascending = !ascending;
  });
}
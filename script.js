// Seller Configuration
const SELLER_WHATSAPP = "2349075858463";
const PICKUP_LOCATION = "UNIBEN Ekehuan Campus";
const ADMIN_PIN = "1234"; // Change this PIN anytime before uploading to GitHub

// Initial Starter Catalog (Pre-loaded so the storefront looks full immediately)
const DEFAULT_PRODUCTS = [
  {
    id: "prod-1",
    name: "Bambi's Velvet Lip Gloss Trio",
    price: 8500,
    category: "Beauty",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prod-2",
    name: "Signature Satin Bonnet & Scrunchie Set",
    price: 6000,
    category: "Hair Care",
    image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prod-3",
    name: "Blush Rose Perfume Mist (100ml)",
    price: 12000,
    category: "Fragrance",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prod-4",
    name: "Cream Luxury Mini Tote Bag",
    price: 18500,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80"
  }
];

// Load Saved State from LocalStorage
let products = JSON.parse(localStorage.getItem("bambi_products")) || DEFAULT_PRODUCTS;
let cart = JSON.parse(localStorage.getItem("bambi_cart")) || [];

// Save Helpers
function saveProducts() {
  localStorage.setItem("bambi_products", JSON.stringify(products));
}

function saveCart() {
  localStorage.setItem("bambi_cart", JSON.stringify(cart));
}

function formatNaira(amount) {
  return "₦" + Number(amount).toLocaleString("en-NG");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2500);
}

// Render Storefront Products
function renderStorefront() {
  const grid = document.getElementById("product-grid");
  const countLabel = document.getElementById("product-count");
  countLabel.textContent = `${products.length} Item${products.length === 1 ? "" : "s"}`;

  grid.innerHTML = products.map(product => `
    <article class="product-card glass-panel">
      <div class="product-img-wrap">
        <span class="product-tag">${product.category || "Signature"}</span>
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
      </div>
      <div class="product-info">
        <h4 class="product-title">${product.name}</h4>
        <p class="product-price">${formatNaira(product.price)}</p>
        <button class="btn-add-cart" onclick="addToCart('${product.id}')">
          Add to Bag
        </button>
      </div>
    </article>
  `).join("");
}

// Render Admin Product List
function renderAdminList() {
  const list = document.getElementById("admin-product-list");
  if (products.length === 0) {
    list.innerHTML = `<p class="muted-text">No products yet. Add your first item above.</p>`;
    return;
  }

  list.innerHTML = products.map(product => `
    <div class="admin-item-row">
      <div class="admin-item-info">
        <img src="${product.image}" alt="${product.name}" />
        <div>
          <strong>${product.name}</strong>
          <div class="muted-text">Current: ${formatNaira(product.price)}</div>
        </div>
      </div>
      <div class="admin-item-controls">
        <input type="number" id="price-input-${product.id}" value="${product.price}" min="1" />
        <button class="btn-primary" onclick="updateProductPrice('${product.id}')">Save Price</button>
        <button class="btn-danger" onclick="deleteProduct('${product.id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

// Cart Functions
function addToCart(productId) {
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast("Added to your shopping bag");
}

function changeQty(productId, delta) {
  const index = cart.findIndex(item => item.id === productId);
  if (index === -1) return;

  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  const badge = document.getElementById("cart-badge");
  const container = document.getElementById("cart-items-container");
  const totalEl = document.getElementById("cart-total");

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalItems;

  if (cart.length === 0) {
    container.innerHTML = `<p class="muted-text">Your bag is currently empty.</p>`;
    totalEl.textContent = "₦0";
    return;
  }

  let grandTotal = 0;
  container.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";
    const subtotal = product.price * item.qty;
    grandTotal += subtotal;

    return `
      <div class="cart-item">
        <div>
          <strong>${product.name}</strong>
          <div class="muted-text">${formatNaira(product.price)} × ${item.qty} = ${formatNaira(subtotal)}</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty('${product.id}', -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${product.id}', 1)">+</button>
        </div>
      </div>
    `;
  }).join("");

  totalEl.textContent = formatNaira(grandTotal);
}

// Admin Actions: Add Product, Update Price, Delete
document.getElementById("add-product-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("prod-name").value.trim();
  const price = Number(document.getElementById("prod-price").value);
  const category = document.getElementById("prod-category").value.trim() || "Signature";
  const fileInput = document.getElementById("prod-image-file");
  const urlInput = document.getElementById("prod-image-url").value.trim();

  const finalizeAdd = (imageSrc) => {
    const newProduct = {
      id: "prod-" + Date.now(),
      name,
      price,
      category,
      image: imageSrc || "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80"
    };
    products.unshift(newProduct);
    saveProducts();
    renderStorefront();
    renderAdminList();
    e.target.reset();
    showToast("Product added to Bambi's Signature!");
  };

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function (event) {
      finalizeAdd(event.target.result);
    };
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finalizeAdd(urlInput);
  }
});

function updateProductPrice(productId) {
  const input = document.getElementById(`price-input-${productId}`);
  const newPrice = Number(input.value);
  if (!newPrice || newPrice <= 0) {
    showToast("Please enter a valid price");
    return;
  }

  const product = products.find(p => p.id === productId);
  if (product) {
    product.price = newPrice;
    saveProducts();
    renderStorefront();
    renderAdminList();
    updateCartUI();
    showToast(`Price updated to ${formatNaira(newPrice)}`);
  }
}

function deleteProduct(productId) {
  products = products.filter(p => p.id !== productId);
  cart = cart.filter(item => item.id !== productId);
  saveProducts();
  saveCart();
  renderStorefront();
  renderAdminList();
  updateCartUI();
  showToast("Product removed");
}

// WhatsApp Checkout with Full Cart Details & Ekehuan Campus Address
document.getElementById("btn-whatsapp-checkout").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Your bag is empty!");
    return;
  }

  const customerName = document.getElementById("customer-name").value.trim() || "Customer";
  const deliveryNote = document.getElementById("delivery-note").value.trim();

  let grandTotal = 0;
  let orderLines = [];

  cart.forEach((item, idx) => {
    const product = products.find(p => p.id === item.id);
    if (product) {
      const lineTotal = product.price * item.qty;
      grandTotal += lineTotal;
      orderLines.push(`${idx + 1}. ${product.name} (x${item.qty}) — ${formatNaira(lineTotal)}`);
    }
  });

  const message = [
    `Hello *Bambi's Signature*! I would like to place an order:`,
    ``,
    `*Order Summary:*`,
    ...orderLines,
    ``,
    `*Total:* ${formatNaira(grandTotal)}`,
    `*Customer:* ${customerName}`,
    `*Location:* ${PICKUP_LOCATION}${deliveryNote ? ` (${deliveryNote})` : ""}`
  ].join("\n");

  const whatsappUrl = `https://wa.me/${SELLER_WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank");
});

// Navigation & Drawer Toggles
const storefrontSection = document.getElementById("storefront-section");
const adminSection = document.getElementById("admin-section");
const btnStoreView = document.getElementById("btn-store-view");
const btnAdminView = document.getElementById("btn-admin-view");

btnStoreView.addEventListener("click", () => {
  storefrontSection.classList.remove("hidden");
  adminSection.classList.add("hidden");
  btnStoreView.classList.add("active");
  btnAdminView.classList.remove("active");
});

btnAdminView.addEventListener("click", () => {
  adminSection.classList.remove("hidden");
  storefrontSection.classList.add("hidden");
  btnAdminView.classList.add("active");
  btnStoreView.classList.remove("active");
});

// Admin PIN Gate
document.getElementById("btn-unlock-admin").addEventListener("click", () => {
  const enteredPin = document.getElementById("admin-pin-input").value;
  if (enteredPin === ADMIN_PIN) {
    document.getElementById("admin-login-box").classList.add("hidden");
    document.getElementById("admin-dashboard").classList.remove("hidden");
    document.getElementById("pin-error").classList.add("hidden");
    renderAdminList();
  } else {
    document.getElementById("pin-error").classList.remove("hidden");
  }
});

document.getElementById("btn-lock-admin").addEventListener("click", () => {
  document.getElementById("admin-dashboard").classList.add("hidden");
  document.getElementById("admin-login-box").classList.remove("hidden");
  document.getElementById("admin-pin-input").value = "";
});

// Cart Drawer Open/Close
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");

document.getElementById("btn-open-cart").addEventListener("click", () => {
  cartDrawer.classList.add("open");
  cartOverlay.classList.remove("hidden");
});

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.add("hidden");
}

document.getElementById("btn-close-cart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// Initialize Page
renderStorefront();
updateCartUI();

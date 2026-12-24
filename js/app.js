/* KRONOS Streetwear — storefront logic (cart persisted in localStorage) */
"use strict";

/* ---------- Demo catalogue ---------- */
const PRODUCTS = [
  { id: "k1", name: "Void Hoodie", cat: "hoodies", price: 89, old: null, badge: "New", img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80" },
  { id: "k2", name: "Static Graphic Tee", cat: "tees", price: 42, old: null, badge: null, img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80" },
  { id: "k3", name: "Utility Cargo Pants", cat: "bottoms", price: 98, old: 128, badge: "Sale", img: "https://images.unsplash.com/photo-1548883354-94bcfe321cbb?auto=format&fit=crop&w=700&q=80" },
  { id: "k4", name: "Phantom Zip Hoodie", cat: "hoodies", price: 95, old: null, badge: null, img: "https://images.unsplash.com/photo-1608063615781-e2ef8c73d114?auto=format&fit=crop&w=700&q=80" },
  { id: "k5", name: "KRONOS Logo Cap", cat: "accessories", price: 34, old: null, badge: null, img: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=700&q=80" },
  { id: "k6", name: "Oversized Boxy Tee", cat: "tees", price: 46, old: 58, badge: "Sale", img: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=700&q=80" },
  { id: "k7", name: "Tactical Vest", cat: "accessories", price: 120, old: null, badge: "Limited", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80" },
  { id: "k8", name: "Wide-Leg Denim", cat: "bottoms", price: 110, old: null, badge: null, img: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80" },
];
const CAT_LABEL = { hoodies: "Hoodies", tees: "Tees", bottoms: "Bottoms", accessories: "Accessories" };
const FREE_SHIP = 120;
const money = (n) => "$" + n.toFixed(2).replace(/\.00$/, "");

/* ---------- State ---------- */
let cart = loadCart();
let activeFilter = "all";
let searchQuery = "";

function loadCart() {
  try { return JSON.parse(localStorage.getItem("kronos-cart")) || []; }
  catch { return []; }
}
function saveCart() {
  try { localStorage.setItem("kronos-cart", JSON.stringify(cart)); } catch { /* storage unavailable */ }
}

/* ---------- Helpers ---------- */
const $ = (sel) => document.querySelector(sel);
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

/* ---------- Product rendering ---------- */
function visibleProducts() {
  return PRODUCTS.filter((p) => {
    const matchCat = activeFilter === "all" || p.cat === activeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.cat.includes(q);
    return matchCat && matchSearch;
  });
}

function renderProducts() {
  const grid = $("#productGrid");
  const list = visibleProducts();
  $("#emptyState").hidden = list.length > 0;
  grid.textContent = "";
  const frag = document.createDocumentFragment();

  for (const p of list) {
    const card = document.createElement("article");
    card.className = "product-card";

    const media = document.createElement("div");
    media.className = "product-media";
    const img = document.createElement("img");
    img.src = p.img; img.alt = p.name; img.loading = "lazy"; img.width = 700; img.height = 875;
    media.appendChild(img);
    if (p.badge) {
      const b = document.createElement("span");
      b.className = "badge" + (p.badge === "Sale" ? " badge-sale" : "");
      b.textContent = p.badge;
      media.appendChild(b);
    }

    const info = document.createElement("div");
    info.className = "product-info";
    const cat = document.createElement("p"); cat.className = "product-cat"; cat.textContent = CAT_LABEL[p.cat];
    const name = document.createElement("h3"); name.className = "product-name"; name.textContent = p.name;
    const priceRow = document.createElement("div"); priceRow.className = "product-price";
    const price = document.createElement("span"); price.className = "price"; price.textContent = money(p.price);
    priceRow.appendChild(price);
    if (p.old) {
      const old = document.createElement("span"); old.className = "price-old"; old.textContent = money(p.old);
      priceRow.appendChild(old);
    }
    const btn = document.createElement("button");
    btn.className = "add-btn"; btn.type = "button"; btn.textContent = "Add to bag";
    btn.addEventListener("click", () => addToCart(p.id));

    info.append(cat, name, priceRow, btn);
    card.append(media, info);
    frag.appendChild(card);
  }
  grid.appendChild(frag);
}

/* ---------- Cart ---------- */
function addToCart(id) {
  const item = cart.find((c) => c.id === id);
  if (item) item.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  renderCart();
  toast("Added to bag ✓");
}
function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((c) => c.id !== id);
  saveCart();
  renderCart();
}
function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  saveCart();
  renderCart();
}

function renderCart() {
  const body = $("#cartBody");
  const foot = $("#cartFoot");
  body.textContent = "";

  const count = cart.reduce((s, c) => s + c.qty, 0);
  const subtotal = cart.reduce((s, c) => {
    const p = PRODUCTS.find((x) => x.id === c.id);
    return s + (p ? p.price * c.qty : 0);
  }, 0);

  const badge = $("#cartCount");
  badge.hidden = count === 0;
  badge.textContent = count;
  $("#cartItemsTotal").textContent = count;

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Your bag is empty.";
    body.appendChild(empty);
    foot.hidden = true;
    return;
  }

  for (const line of cart) {
    const p = PRODUCTS.find((x) => x.id === line.id);
    if (!p) continue;
    const row = document.createElement("div");
    row.className = "cart-item";

    const img = document.createElement("img");
    img.src = p.img; img.alt = p.name; img.width = 64; img.height = 64;

    const mid = document.createElement("div");
    const nm = document.createElement("p"); nm.className = "cart-item-name"; nm.textContent = p.name;
    const meta = document.createElement("p"); meta.className = "cart-item-meta"; meta.textContent = CAT_LABEL[p.cat];
    const qty = document.createElement("div"); qty.className = "qty-controls";
    const minus = document.createElement("button"); minus.className = "qty-btn"; minus.textContent = "−";
    minus.setAttribute("aria-label", "Decrease quantity");
    minus.addEventListener("click", () => changeQty(p.id, -1));
    const num = document.createElement("span"); num.textContent = line.qty;
    const plus = document.createElement("button"); plus.className = "qty-btn"; plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase quantity");
    plus.addEventListener("click", () => changeQty(p.id, 1));
    const rm = document.createElement("button"); rm.className = "remove-btn"; rm.textContent = "Remove";
    rm.addEventListener("click", () => removeFromCart(p.id));
    qty.append(minus, num, plus);
    mid.append(nm, meta, qty, rm);

    const priceEl = document.createElement("span");
    priceEl.className = "cart-item-price";
    priceEl.textContent = money(p.price * line.qty);

    row.append(img, mid, priceEl);
    body.appendChild(row);
  }

  foot.hidden = false;
  $("#cartSubtotal").textContent = money(subtotal);
  $("#cartSubtotal").style.color = subtotal >= FREE_SHIP ? "var(--accent)" : "";
  $(".cart-note").textContent =
    subtotal >= FREE_SHIP ? "You've unlocked free shipping 🎉" : `Free shipping on orders over $${FREE_SHIP}`;
}

/* ---------- Drawers ---------- */
const backdrop = $("#drawerBackdrop");
function openDrawer(el) {
  el.hidden = false;
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeDrawers() {
  ["#cartDrawer", "#mobileNav"].forEach((s) => ($(s).hidden = true));
  backdrop.hidden = true;
  document.body.style.overflow = "";
}

/* ---------- Wire up ---------- */
$("#cartBtn").addEventListener("click", () => openDrawer($("#cartDrawer")));
$("#cartClose").addEventListener("click", closeDrawers);
$("#menuBtn").addEventListener("click", () => {
  openDrawer($("#mobileNav"));
  $("#menuBtn").setAttribute("aria-expanded", "true");
});
$("#mobileNavClose").addEventListener("click", () => {
  closeDrawers();
  $("#menuBtn").setAttribute("aria-expanded", "false");
});
backdrop.addEventListener("click", closeDrawers);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawers(); });

$("#filters").addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
  renderProducts();
});

$("#searchBtn").addEventListener("click", () => {
  const bar = $("#searchBar");
  bar.hidden = !bar.hidden;
  if (!bar.hidden) $("#searchInput").focus();
  else { searchQuery = ""; $("#searchInput").value = ""; renderProducts(); }
});
$("#searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

$("#checkoutBtn").addEventListener("click", () => {
  toast("Demo checkout — order simulated ✓");
  cart = [];
  saveCart();
  renderCart();
  closeDrawers();
});

$("#notifyBtn").addEventListener("click", () => toast("You're on the Drop 08 list ✓"));

$("#newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("#newsletterEmail").value.trim();
  const msg = $("#newsletterMsg");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = "Please enter a valid email address.";
    msg.className = "form-msg err";
    return;
  }
  msg.textContent = "Welcome to the list. See you at the next drop.";
  msg.className = "form-msg ok";
  e.target.reset();
});

$("#year").textContent = new Date().getFullYear();

/* ---------- Init ---------- */
renderProducts();
renderCart();
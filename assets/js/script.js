/* =========================================================
   FULL SHOP — core script
   Nav, cart (localStorage), order/WhatsApp, shared helpers
   ========================================================= */

const STORE = {
  name: "FULL SHOP",
  whatsapp: "5492644526647", // store phone in international format, digits only
  email: "fullshopvallefertil@gmail.com",
  phoneDisplay: "+54 9 264 452 6647",
  address: "San Juan",
};

/* ---------- Cart (localStorage) ---------- */
const Cart = {
  key: "hd_cart_v1",
  get() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; }
    catch (e) { return []; }
  },
  save(items) {
    localStorage.setItem(this.key, JSON.stringify(items));
    updateCartBadge();
  },
  add(product, code, qty) {
    const items = this.get();
    const existing = items.find(i => i.id === product.id && i.code === code);
    if (existing) { existing.qty += qty; }
    else {
      items.push({
        id: product.id, name: product.name, code: code, image: product.image,
        categorySlug: product.categorySlug, qty: qty
      });
    }
    this.save(items);
  },
  updateQty(id, code, qty) {
    let items = this.get();
    const it = items.find(i => i.id === id && i.code === code);
    if (it) { it.qty = Math.max(1, qty); }
    this.save(items);
  },
  remove(id, code) {
    let items = this.get().filter(i => !(i.id === id && i.code === code));
    this.save(items);
  },
  clear() { this.save([]); },
  count() { return this.get().reduce((s, i) => s + i.qty, 0); }
};

function updateCartBadge() {
  const c = Cart.count();
  document.querySelectorAll(".cart-badge").forEach(b => {
    const prev = Number(b.textContent) || 0;
    b.textContent = c;
    b.style.display = c > 0 ? "flex" : "none";
    if (c > prev) {
      b.classList.remove("bump");
      void b.offsetWidth; // restart animation
      b.classList.add("bump");
    }
  });
}

/* ---------- Mobile nav ---------- */
function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => nav.classList.toggle("open"));
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
  }
  // highlight active link
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach(a => {
    const href = a.getAttribute("href").split("?")[0];
    if (href === path) a.classList.add("active");
  });
}

/* ---------- Cart drawer ---------- */
function initCartDrawer() {
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("cartOverlay");
  if (!drawer) return;
  const openBtns = document.querySelectorAll("[data-cart-open]");
  const closeBtns = document.querySelectorAll("[data-cart-close]");
  const open = () => { renderCartDrawer(); drawer.classList.add("open"); overlay.classList.add("open"); document.body.style.overflow = "hidden"; };
  const close = () => { drawer.classList.remove("open"); overlay.classList.remove("open"); document.body.style.overflow = ""; };
  openBtns.forEach(b => b.addEventListener("click", open));
  closeBtns.forEach(b => b.addEventListener("click", close));
  overlay.addEventListener("click", close);
  window.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
}

function productById(id) { return PRODUCTS.find(p => p.id === id); }

function renderCartDrawer() {
  const body = document.getElementById("cartBody");
  const footer = document.getElementById("cartFooter");
  const items = Cart.get();
  if (!items.length) {
    body.innerHTML = `<div class="cart-empty">
      <i class="fa-solid fa-cart-shopping" aria-hidden="true" style="font-size:2.6rem;opacity:.35;margin-bottom:14px;display:block"></i>
      <p><strong>Tu pedido está vacío</strong></p>
      <p style="margin-top:6px;font-size:.85rem">Explorá el catálogo y agregá productos.</p>
      <a href="products.html" class="btn btn-primary btn-sm" style="margin-top:16px">Ver catálogo</a>
    </div>`;
    footer.style.display = "none";
    return;
  }
  footer.style.display = "flex";
  body.innerHTML = items.map(it => {
    const imgTag = it.image ? `<img src="${escapeHtml(it.image)}" alt="${escapeHtml(it.name)}" loading="lazy">`
      : `<div class="noimg"><i class="fa-solid fa-image" aria-hidden="true"></i></div>`;
    return `
    <div class="cart-item">
      ${imgTag}
      <div class="cart-item-info">
        <h5>${escapeHtml(it.name)}</h5>
        <span class="code-tag"><span class="dot"></span>COD. ${escapeHtml(it.code)}</span>
        <div class="cart-item-controls">
          <div class="cart-qty">
            <button aria-label="Restar" data-act="dec" data-id="${it.id}" data-code="${it.code}">−</button>
            <span>${it.qty}</span>
            <button aria-label="Sumar" data-act="inc" data-id="${it.id}" data-code="${it.code}">+</button>
          </div>
          <button class="cart-remove" data-act="rm" data-id="${it.id}" data-code="${it.code}">Quitar</button>
        </div>
      </div>
    </div>`;
  }).join("");

  bindImgFallback(body);

  body.querySelectorAll("button[data-act]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id), code = btn.dataset.code;
      const items = Cart.get();
      const it = items.find(i => i.id === id && i.code === code);
      if (btn.dataset.act === "inc") Cart.updateQty(id, code, it.qty + 1);
      if (btn.dataset.act === "dec") { if (it.qty <= 1) Cart.remove(id, code); else Cart.updateQty(id, code, it.qty - 1); }
      if (btn.dataset.act === "rm") Cart.remove(id, code);
      renderCartDrawer();
    });
  });

  document.getElementById("cartTotalItems").textContent = Cart.count();
}

/* ---------- Order form (inside cart drawer) ---------- */
function initOrderForm() {
  const form = document.getElementById("orderForm");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const items = Cart.get();
    if (!items.length) { showToast("Agregá al menos un producto a tu pedido."); return; }

    const fields = { name: form.name, phone: form.phone, address: form.address, notes: form.notes };
    let valid = true;
    [fields.name, fields.phone, fields.address].forEach(input => {
      const wrap = input.closest(".field");
      if (!input.value.trim()) { wrap.classList.add("invalid"); valid = false; }
      else wrap.classList.remove("invalid");
    });
    if (!valid) return;

    const lines = items.map(i => `• ${i.name} (Cód. ${i.code}) x${i.qty}`).join("%0A");
    const msg =
      `*Nuevo pedido - ${STORE.name}*%0A%0A` +
      `*Cliente:* ${encodeURIComponent(fields.name.value)}%0A` +
      `*Teléfono:* ${encodeURIComponent(fields.phone.value)}%0A` +
      `*Dirección:* ${encodeURIComponent(fields.address.value)}%0A` +
      (fields.notes.value ? `*Notas:* ${encodeURIComponent(fields.notes.value)}%0A` : "") +
      `%0A*Productos:*%0A${lines}`;

    window.open(`https://wa.me/${STORE.whatsapp}?text=${msg}`, "_blank");
    showToast("¡Pedido preparado! Confirmalo por WhatsApp.");
    form.reset();
    Cart.clear();
    renderCartDrawer();
  });
}

function showToast(text) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

/* ---------- Helpers ---------- */
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* Swap a broken/missing product image for a clean placeholder instead of
   leaving the browser's default broken-image icon on screen. The site's
   CSP (script-src 'self', no 'unsafe-inline') blocks inline onerror="" HTML
   attributes, so fallbacks must be bound as real event listeners from JS. */
function imgFallback(img) {
  const div = document.createElement("div");
  div.className = "noimg";
  div.innerHTML = '<i class="fa-solid fa-image" aria-hidden="true"></i><span>Sin imagen</span>';
  img.replaceWith(div);
}

function bindImgFallback(scope) {
  (scope || document).querySelectorAll("img").forEach(img => {
    if (img.dataset.fbBound) return;
    img.dataset.fbBound = "1";
    if (img.complete && img.naturalWidth === 0 && img.src) { imgFallback(img); return; }
    img.addEventListener("error", () => imgFallback(img), { once: true });
  });
}

function productImageTag(p, cls) {
  if (p.image) return `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" class="${cls||''}">`;
  return `<div class="noimg"><i class="fa-solid fa-image" aria-hidden="true"></i><span>Imagen no disponible</span></div>`;
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const els = document.querySelectorAll("[data-reveal]:not(.in)");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach(e => obs.observe(e));
  // Safety net: if an element never intersects (edge cases on very short
  // pages or odd viewport states) make sure it still becomes visible.
  setTimeout(() => document.querySelectorAll("[data-reveal]:not(.in)").forEach(e => e.classList.add("in")), 1500);
}

/* ---------- Footer injection ---------- */
function initFooter() {
  const ph = document.getElementById("footer-placeholder");
  if (!ph || !window.__footerHTML) return;
  ph.innerHTML = window.__footerHTML;
  const list = document.getElementById("footerCats");
  if (list && typeof CATEGORIES !== "undefined") {
    list.innerHTML = CATEGORIES.slice(0, 6).map(c =>
      `<li><a href="products.html?cat=${encodeURIComponent(c.slug)}">${escapeHtml(c.name)}</a></li>`
    ).join("");
  }
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- Smooth scroll to products on category click ---------- */
function scrollToProducts() {
  const target = document.querySelector(".catalog-toolbar") || 
                 document.querySelector(".product-grid") || 
                 document.getElementById("productGrid");
  
  if (target) {
    const headerOffset = 85; // مراعاة ارتفاع الهيدر الثابت
    const elementPosition = target.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth"
    });
  }
}

function initCategoryAutoScroll() {
  // عند اضغط الزبون على أي تصنيف من القائمة الجانبية
  document.addEventListener("click", (e) => {
    const catLink = e.target.closest(".cat-sidebar a, [data-cat]");
    if (catLink) {
      setTimeout(scrollToProducts, 100);
    }
  });

  // عند فتح رابط مباشر مع وجود تصنيف مسبق في URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has("cat") || urlParams.has("category")) {
    setTimeout(scrollToProducts, 350);
  }
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initFooter();
  initCartDrawer();
  initOrderForm();
  updateCartBadge();
  initReveal();
  initCategoryAutoScroll();
});

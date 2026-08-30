/* ==========================================================================
   FULL SHOP — Global UI & Cart Drawer Manager
   ========================================================================== */
(function () {
  // All cart-drawer / mobile / reveal styling now lives in style.css
  // (kept in one place instead of being duplicated/overridden at runtime).

  // 1. الهياكل البرمجية للعناصر
  const headerHTML = `
  <a href="#main" class="skip-link">Saltar al contenido</a>
  <header class="site-header">
    <div class="container header-inner">
      <a href="index.html" class="logo" aria-label="FULL SHOP - Inicio">
        <img src="assets/images/logo-header.png" alt="FULL SHOP" class="logo-mark">
        <span class="logo-text"><b>FULL SHOP</b></span>
      </a>
      <nav class="main-nav" aria-label="Navegación principal">
        <a href="index.html">Inicio</a>
        <a href="products.html">Catálogo</a>
        <a href="about.html">Nosotros</a>
        <a href="contact.html">Contacto</a>
      </nav>
      <div class="header-actions">
        <button class="icon-btn nav-toggle" aria-label="Abrir menú">
          <i class="fa-solid fa-bars" aria-hidden="true"></i>
        </button>
        <a href="https://wa.me/5492644526647" target="_blank" rel="noopener" class="icon-btn" aria-label="WhatsApp" title="WhatsApp">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
        </a>
        <button class="icon-btn" data-cart-open aria-label="Ver pedido">
          <i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>
          <span class="cart-badge" style="display:none">0</span>
        </button>
      </div>
    </div>
  </header>`;

  const cartDrawerHTML = `
  <div class="overlay" id="cartOverlay"></div>
  <aside class="cart-drawer" id="cartDrawer" aria-label="Tu pedido">
    <div class="cart-head">
      <h3>Tu pedido</h3>
      <button class="cart-close" data-cart-close aria-label="Cerrar pedido">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </div>
    <div class="cart-body" id="cartBody"></div>
    <div class="cart-footer" id="cartFooter" style="display:none">
      <div class="cart-summary-row"><span>Artículos en el pedido</span><strong id="cartTotalItems">0</strong></div>
      <form id="orderForm" class="order-form" novalidate>
        <div class="field">
          <label for="ofName">Nombre completo</label>
          <input type="text" id="ofName" name="name" placeholder="Tu nombre y apellido" autocomplete="name">
          <div class="field-error">Ingresá tu nombre completo.</div>
        </div>
        <div class="field">
          <label for="ofPhone">Teléfono</label>
          <input type="tel" id="ofPhone" name="phone" placeholder="Ej: +54 1 234 567-8910" autocomplete="tel">
          <div class="field-error">Ingresá un teléfono de contacto.</div>
        </div>
        <div class="field">
          <label for="ofAddress">Dirección de entrega</label>
          <input type="text" id="ofAddress" name="address" placeholder="Calle, número, barrio" autocomplete="street-address">
          <div class="field-error">Ingresá tu dirección.</div>
        </div>
        <div class="field">
          <label for="ofNotes">Notas (opcional)</label>
          <textarea id="ofNotes" name="notes" rows="2" placeholder="Horario preferido, referencias, etc." style="resize:none;"></textarea>
        </div>
        <button type="submit" class="btn btn-wa btn-block">
          <i class="fa-brands fa-whatsapp" aria-hidden="true" style="font-size:1.1rem"></i>
          Enviar pedido por WhatsApp
        </button>
        <p class="pd-note" style="text-align:center">Sin pagos online: coordinamos precio, forma de pago y entrega al confirmar.</p>
      </form>
    </div>
  </aside>`;

  const footerHTML = `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-about">
        <a href="index.html" class="logo" style="color:#fff">
          <img src="assets/images/logo-header.png" alt="FULL SHOP" class="logo-mark">
          <span class="logo-text"><b>FULL SHOP</b></span>
        </a>
        <p>Ferretería industrial con más de mil productos en stock: abrasivos, herramientas, plomería, electricidad y mucho más.</p>
        <div class="footer-social">
          <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram" aria-hidden="true"></i></a>
          <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f" aria-hidden="true"></i></a>
          <a href="https://wa.me/5492644526647" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></a>
        </div>
      </div>
      <div>
        <h5>Navegación</h5>
        <ul>
          <li><a href="index.html">Inicio</a></li>
          <li><a href="products.html">Catálogo</a></li>
          <li><a href="about.html">Nosotros</a></li>
          <li><a href="contact.html">Contacto</a></li>
        </ul>
      </div>
      <div>
        <h5>Categorías</h5>
        <ul id="footerCats"></ul>
      </div>
      <div>
        <h5>Contacto</h5>
        <ul>
          <li><i class="fa-solid fa-location-dot" aria-hidden="true" style="color:var(--orange-400);width:16px"></i> San Juan</li>
          <li><i class="fa-solid fa-phone" aria-hidden="true" style="color:var(--orange-400);width:16px"></i> +54 9 264 452 6647</li>
          <li><i class="fa-solid fa-envelope" aria-hidden="true" style="color:var(--orange-400);width:16px"></i> fullshopvallefertil@gmail.com</li>
          <li><i class="fa-regular fa-clock" aria-hidden="true" style="color:var(--orange-400);width:16px"></i> Lun a Vie 8:00–18:30 · Sáb 8:30–13:00</li>
        </ul>
      </div>
    </div>
    <div class="footer-hazard"></div>
    <div class="container footer-bottom">
      <span>© <span id="year"></span> FULL SHOP. Todos los derechos reservados.</span>
      <span>Precios y stock sujetos a confirmación.</span>
    </div>
  </footer>`;

  // 2. تركيب العناصر في الصفحة
  const headerSlot = document.getElementById("app-header-slot");
  const cartSlot = document.getElementById("app-cart-slot");
  if (headerSlot) headerSlot.innerHTML = headerHTML;
  if (cartSlot) cartSlot.innerHTML = cartDrawerHTML;
  window.__footerHTML = footerHTML;

  // 3. إدارة أحداث فتح وإغلاق السلة وقفل سكرول الخلفية
  document.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-cart-open]");
    const closeBtn = e.target.closest("[data-cart-close]");
    const overlay = e.target.closest("#cartOverlay");

    if (openBtn) {
      document.getElementById("cartDrawer")?.classList.add("open");
      document.getElementById("cartOverlay")?.classList.add("open");
      document.body.classList.add("cart-open");
      document.documentElement.classList.add("cart-open");
    }

    if (closeBtn || overlay) {
      document.getElementById("cartDrawer")?.classList.remove("open");
      document.getElementById("cartOverlay")?.classList.remove("open");
      document.body.classList.remove("cart-open");
      document.documentElement.classList.remove("cart-open");
    }
  });
})();

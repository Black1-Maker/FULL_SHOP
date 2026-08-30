/* Product details page */
document.addEventListener("DOMContentLoaded", () => {
  const root = document.getElementById("pdRoot");
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const id = Number(params.get("id"));
  const product = productById(id);

  if (!product) {
    root.innerHTML = `<div class="empty-state">
      <h3>Producto no encontrado</h3>
      <p>Es posible que el enlace sea incorrecto.</p>
      <a href="products.html" class="btn btn-primary" style="margin-top:16px">Volver al catálogo</a>
    </div>`;
    return;
  }

  document.title = `${product.name} — FULL SHOP`;
  let selectedCode = product.codes[0].code;

  function render() {
    const selected = product.codes.find(c => c.code === selectedCode) || product.codes[0];
    root.innerHTML = `
      <div class="breadcrumbs">
        <a href="index.html">Inicio</a><span class="sep">/</span>
        <a href="products.html">Catálogo</a><span class="sep">/</span>
        <a href="products.html?cat=${encodeURIComponent(product.categorySlug)}">${escapeHtml(product.category)}</a><span class="sep">/</span>
        <span>${escapeHtml(product.name)}</span>
      </div>
      <div class="pd-grid">
        <div class="pd-image">
          ${product.image ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" id="pdMainImg">` : `<div class="noimg" style="font-size:1rem"><i class="fa-solid fa-image" aria-hidden="true"></i><span>Imagen no disponible</span></div>`}
        </div>
        <div>
          <a href="products.html?cat=${encodeURIComponent(product.categorySlug)}" class="pd-cat-link">${escapeHtml(product.category)}</a>
          <h1 class="pd-title">${escapeHtml(product.name)}</h1>
          <p class="pd-desc">${escapeHtml(product.description)}</p>

          <div class="pd-section">
            <h4>Código seleccionado</h4>
            <span class="code-tag" style="font-size:.85rem;padding:7px 12px"><span class="dot"></span>COD. ${escapeHtml(selected.code)}</span>
            ${selected.spec ? `<p style="margin-top:8px;color:var(--ink-soft);font-size:.92rem">Medida / especificación: <strong>${escapeHtml(selected.spec)}</strong></p>` : ""}
          </div>

          ${product.codes.length > 1 ? `
          <div class="pd-section">
            <h4>Presentaciones disponibles (${product.codes.length})</h4>
            <div class="variant-picker" id="variantPicker">
              ${product.codes.map(c => `
                <button type="button" class="variant-chip ${c.code === selectedCode ? "active" : ""}" data-code="${c.code}">
                  ${escapeHtml(c.code)}${c.spec ? " · " + escapeHtml(c.spec) : ""}
                </button>`).join("")}
            </div>
          </div>` : ""}

          <div class="pd-add-row">
            <div class="qty-input">
              <button type="button" id="qtyDec" aria-label="Restar cantidad">−</button>
              <input type="number" id="qtyVal" value="1" min="1" aria-label="Cantidad">
              <button type="button" id="qtyInc" aria-label="Sumar cantidad">+</button>
            </div>
            <button class="btn btn-primary" id="addToCartBtn">Agregar al pedido</button>
            <a href="https://wa.me/5492644526647?text=${encodeURIComponent('Hola, quiero consultar por: ' + product.name + ' (Cód. ' + selected.code + ')')}" target="_blank" rel="noopener" class="btn btn-outline">Consultar por WhatsApp</a>
          </div>
          <p class="pd-note">Sin pagos online: coordinamos precio, forma de pago y entrega al confirmar tu pedido.</p>

          <div class="pd-section">
            <h4>Todas las especificaciones</h4>
            <table class="spec-table">
              <thead><tr><th>Código</th><th>Medida / especificación</th></tr></thead>
              <tbody>
                ${product.codes.map(c => `<tr><td class="code-cell">${escapeHtml(c.code)}</td><td>${escapeHtml(c.spec || "—")}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    bindImgFallback(root);

    document.querySelectorAll(".variant-chip").forEach(chip => {
      chip.addEventListener("click", () => { selectedCode = chip.dataset.code; render(); });
    });
    document.getElementById("qtyDec").addEventListener("click", () => {
      const el = document.getElementById("qtyVal");
      el.value = Math.max(1, Number(el.value) - 1);
    });
    document.getElementById("qtyInc").addEventListener("click", () => {
      const el = document.getElementById("qtyVal");
      el.value = Number(el.value) + 1;
    });
    document.getElementById("addToCartBtn").addEventListener("click", () => {
      const qty = Math.max(1, Number(document.getElementById("qtyVal").value) || 1);
      Cart.add(product, selectedCode, qty);
      showToast(`${product.name} agregado al pedido`);
    });
  }

  render();

  // Related products
  const related = PRODUCTS.filter(p => p.categorySlug === product.categorySlug && p.id !== product.id && p.image).slice(0, 4);
  const relWrap = document.getElementById("relatedGrid");
  if (relWrap && related.length) {
    document.getElementById("relatedSection").style.display = "block";
    relWrap.innerHTML = related.map(renderProductCard).join("");
    attachAddToCartHandlers(relWrap);
    if (typeof initReveal === "function") initReveal();
  }
});

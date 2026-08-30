/* Home page rendering: hero mosaic + category grid + featured picks */
document.addEventListener("DOMContentLoaded", () => {
  const mosaic = document.getElementById("heroMosaic");
  if (mosaic) {
    const picks = pickHeroImages();
    mosaic.querySelectorAll(".mosaic-tile img").forEach((img, i) => {
      if (picks[i]) {
        img.addEventListener("error", () => imgFallback(img), { once: true });
        img.src = picks[i].image;
        img.alt = picks[i].name;
      } else {
        imgFallback(img);
      }
    });
  }

  const catGrid = document.getElementById("catGrid");
  if (catGrid) {
    catGrid.innerHTML = CATEGORIES.map(c => `
      <a href="products.html?cat=${encodeURIComponent(c.slug)}" class="cat-card" data-reveal>
        ${c.image ? `<img src="${escapeHtml(c.image)}" alt="" loading="lazy">` : `<div class="noimg"><i class="fa-solid fa-image" aria-hidden="true"></i></div>`}
        <span class="cat-card-corner">
          <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </span>
        <div class="cat-card-body">
          <div class="cat-card-count">${Number(c.count) || 0} productos</div>
          <h3>${escapeHtml(c.name)}</h3>
        </div>
      </a>
    `).join("");
    bindImgFallback(catGrid);
    initReveal();
  }

  const featured = document.getElementById("featuredGrid");
  if (featured) {
    const withImg = PRODUCTS.filter(p => p.image);
    const picks = sampleEvenly(withImg, 8);
    featured.innerHTML = picks.map(renderProductCard).join("");
    attachAddToCartHandlers(featured);
  }
});

function pickHeroImages() {
  const slugs = ["abrasivos-discos", "herramientas-albanileria", "electricidad-iluminacion", "candados-cerrajeria"];
  return slugs.map(s => PRODUCTS.find(p => p.categorySlug === s && p.image)).filter(Boolean);
}

function sampleEvenly(arr, n) {
  if (arr.length <= n) return arr;
  const step = Math.floor(arr.length / n);
  const out = [];
  for (let i = 0; i < n; i++) out.push(arr[i * step]);
  return out;
}

function renderProductCard(p) {
  const firstCode = p.codes[0];
  const variantNote = p.codes.length > 1 ? `<span class="variant-note">+${p.codes.length - 1} presentación(es) más</span>` : "";
  return `
  <div class="product-card" data-reveal>
    <a href="product-details.html?id=${p.id}" class="product-thumb" aria-label="${escapeHtml(p.name)}">
      <span class="product-cat-tag">${escapeHtml(p.category)}</span>
      ${productImageTag(p)}
    </a>
    <div class="product-body">
      <a href="product-details.html?id=${p.id}"><h3>${escapeHtml(p.name)}</h3></a>
      <span class="code-tag"><span class="dot"></span>COD. ${escapeHtml(firstCode.code)}</span>
      ${variantNote}
      <div class="product-actions">
        <a href="product-details.html?id=${p.id}" class="btn btn-outline btn-sm">Ver detalle</a>
        <button class="btn btn-primary btn-sm" data-add-cart data-id="${p.id}" data-code="${firstCode.code}">Agregar</button>
      </div>
    </div>
  </div>`;
}

function attachAddToCartHandlers(scope) {
  bindImgFallback(scope);
  scope.querySelectorAll("[data-add-cart]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = Number(btn.dataset.id);
      const code = btn.dataset.code;
      const product = productById(id);
      if (!product) return;
      Cart.add(product, code, 1);
      showToast(`${product.name} agregado al pedido`);
      btn.textContent = "Agregado ✓";
      setTimeout(() => { btn.textContent = "Agregar"; }, 1300);
    });
  });
}

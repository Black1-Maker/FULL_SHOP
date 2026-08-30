/* ==========================================================================
   FULL SHOP — Products Catalog Engine
   ========================================================================== */
const PAGE_SIZE = 24;
let currentFiltered = [];
let currentShown = 0;
let currentCat = "";
let currentQuery = "";

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const params = new URLSearchParams(location.search);
  currentCat = params.get("cat") || "";
  currentQuery = params.get("q") || "";

  buildSidebar();
  const searchInput = document.getElementById("searchInput");
  const catSelect = document.getElementById("catSelect");

  if (searchInput) searchInput.value = currentQuery;
  if (catSelect) catSelect.value = currentCat;

  if (searchInput) {
    searchInput.addEventListener(
      "input",
      debounce(() => {
        currentQuery = searchInput.value.trim();
        syncUrl();
        applyFilters();
      }, 250)
    );
  }

  if (catSelect) {
    catSelect.addEventListener("change", () => {
      currentCat = catSelect.value;
      syncUrl();
      buildSidebar();
      applyFilters();
      scrollToProductsGrid(); // تمرير لأول منتج عند التغيير من القائمة المنسدلة
    });
  }

  const loadMoreBtn = document.getElementById("loadMoreBtn");
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      renderGrid(true);
    });
  }

  applyFilters();
});

// دالة التمرير السلس إلى أول صورة/شبكة المنتجات مع مسافة أمان للهيدر
function scrollToProductsGrid() {
  const grid = document.getElementById("productGrid");
  if (grid) {
    const headerOffset = 90; // مسافة حماية لضمان عدم اختفاء أول منتج تحت الهيدر الثابت
    const elementPosition = grid.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth"
    });
  }
}

function syncUrl() {
  const params = new URLSearchParams();
  if (currentCat) params.set("cat", currentCat);
  if (currentQuery) params.set("q", currentQuery);
  const qs = params.toString();
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
}

function buildSidebar() {
  const sidebar = document.getElementById("catList");
  const catSelect = document.getElementById("catSelect");
  if (!sidebar || !catSelect) return;

  const total = typeof PRODUCTS !== "undefined" ? PRODUCTS.length : 0;
  
  sidebar.innerHTML =
    `<li><a href="#" data-slug="" class="${currentCat === "" ? "active" : ""}">Todas las categorías <span class="n">${total}</span></a></li>` +
    CATEGORIES.map(
      (c) =>
        `<li><a href="#" data-slug="${c.slug}" class="${currentCat === c.slug ? "active" : ""}">${escapeHtml(c.name)} <span class="n">${c.count}</span></a></li>`
    ).join("");

  catSelect.innerHTML =
    `<option value="">Todas las categorías</option>` +
    CATEGORIES.map(
      (c) =>
        `<option value="${c.slug}">${escapeHtml(c.name)} (${c.count})</option>`
    ).join("");
  catSelect.value = currentCat;

  sidebar.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      currentCat = a.dataset.slug;
      catSelect.value = currentCat;
      syncUrl();
      buildSidebar();
      applyFilters();
      scrollToProductsGrid(); // تمرير الصفحة إلى بداية عرض صور المنتجات عند اختيار الفئة
    });
  });
}

function applyFilters() {
  if (typeof PRODUCTS === "undefined") return;

  const q = currentQuery.toLowerCase();
  currentFiltered = PRODUCTS.filter((p) => {
    if (currentCat && p.categorySlug !== currentCat) return false;
    if (q) {
      const hay = (
        p.name +
        " " +
        p.category +
        " " +
        p.codes.map((c) => c.code).join(" ")
      ).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  currentShown = 0;
  const heading = document.getElementById("catalogHeading");
  const activeCat = typeof CATEGORIES !== "undefined" ? CATEGORIES.find((c) => c.slug === currentCat) : null;
  
  if (heading) heading.textContent = activeCat ? activeCat.name : "Todo el catálogo";
  
  const descEl = document.getElementById("catalogDesc");
  if (descEl) {
    descEl.textContent = activeCat
      ? activeCat.desc
      : "Explorá los más de 1.250 productos de nuestro stock.";
  }
  
  renderGrid(false);
}

function renderGrid(append) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("resultCount");
  const loadWrap = document.getElementById("loadMoreWrap");
  if (!grid) return;

  if (!append) grid.innerHTML = "";

  const next = currentFiltered.slice(currentShown, currentShown + PAGE_SIZE);
  if (currentShown === 0 && next.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <h3>No encontramos productos</h3>
      <p>Probá con otra búsqueda o elegí otra categoría.</p>
    </div>`;
    if (loadWrap) loadWrap.style.display = "none";
    if (countEl) countEl.textContent = "0 resultados";
    return;
  }

  if (typeof renderProductCard === "function") {
    grid.insertAdjacentHTML("beforeend", next.map(renderProductCard).join(""));
  }

  if (typeof attachAddToCartHandlers === "function") {
    attachAddToCartHandlers(grid);
  }

  currentShown += next.length;
  if (countEl) {
    countEl.textContent = `${currentFiltered.length} resultado${currentFiltered.length === 1 ? "" : "s"}`;
  }
  if (loadWrap) {
    loadWrap.style.display = currentShown < currentFiltered.length ? "flex" : "none";
  }

  if (typeof initReveal === "function") {
    initReveal();
  }
}

function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

// escapeHtml is already defined globally in script.js (loaded before this file)

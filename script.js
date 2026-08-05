const API_URL = "https://dummyjson.com/products?limit=100";

const els = {
  grid: document.getElementById("productGrid"),
  loading: document.getElementById("loadingState"),
  error: document.getElementById("errorState"),
  errorDetail: document.getElementById("errorDetail"),
  empty: document.getElementById("emptyState"),
  statusBar: document.getElementById("statusBar"),
  retryBtn: document.getElementById("retryBtn"),
  searchInput: document.getElementById("searchInput"),
  categorySelect: document.getElementById("categorySelect"),
};

let allProducts = [];

function showState(state) {
  // state: 'loading' | 'error' | 'empty' | 'grid'
  els.loading.hidden = state !== "loading";
  els.error.hidden = state !== "error";
  els.empty.hidden = state !== "empty";
  els.grid.hidden = state !== "grid";
}

function formatPrice(usd) {
  // Data dari dummyjson dalam USD; ditampilkan apa adanya dengan format mata uang.
  return "$" + usd.toFixed(2);
}

function createCard(product) {
  const card = document.createElement("article");
  card.className = "tag-card";

  const discountBadge =
    product.discountPercentage && product.discountPercentage > 0
      ? `<sup>-${Math.round(product.discountPercentage)}%</sup>`
      : "";

  card.innerHTML = `
    <span class="tag-category">${escapeHTML(product.category)}</span>
    <img class="tag-thumb" src="${product.thumbnail}" alt="${escapeHTML(product.title)}" loading="lazy" />
    <h3 class="tag-title">${escapeHTML(product.title)}</h3>
    <p class="tag-brand">${escapeHTML(product.brand || "Tanpa merek")}</p>
    <div class="tag-footer">
      <span class="tag-price">${formatPrice(product.price)}${discountBadge}</span>
      <span class="tag-rating">★ ${product.rating}</span>
    </div>
  `;
  return card;
}

function renderProducts(products) {
  els.grid.innerHTML = "";

  if (products.length === 0) {
    showState("empty");
    return;
  }

  const fragment = document.createDocumentFragment();
  products.forEach((p) => fragment.appendChild(createCard(p)));
  els.grid.appendChild(fragment);

  showState("grid");
}

function updateStatusBar(count, total) {
  els.statusBar.hidden = false;
  els.statusBar.textContent = `Menampilkan ${count} dari ${total} produk`;
}

function populateCategories(products) {
  const categories = Array.from(new Set(products.map((p) => p.category))).sort();
  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    els.categorySelect.appendChild(opt);
  });
}

function applyFilters() {
  const query = els.searchInput.value.trim().toLowerCase();
  const category = els.categorySelect.value;

  const filtered = allProducts.filter((p) => {
    const matchesQuery = !query || p.title.toLowerCase().includes(query);
    const matchesCategory = !category || p.category === category;
    return matchesQuery && matchesCategory;
  });

  updateStatusBar(filtered.length, allProducts.length);
  renderProducts(filtered);
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

async function loadProducts() {
  showState("loading");
  els.statusBar.hidden = true;

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Server merespons dengan status ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.products)) {
      throw new Error("Format data dari API tidak sesuai yang diharapkan.");
    }

    allProducts = data.products;
    populateCategories(allProducts);
    applyFilters();
  } catch (err) {
    console.error("Gagal mengambil data produk:", err);
    els.errorDetail.textContent =
      err instanceof TypeError
        ? "Tidak dapat menghubungi server (periksa koneksi internet kamu)."
        : err.message;
    showState("error");
  }
}

els.retryBtn.addEventListener("click", loadProducts);
els.searchInput.addEventListener("input", applyFilters);
els.categorySelect.addEventListener("change", applyFilters);

loadProducts();
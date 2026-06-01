import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { renderProductGrid } from '../components/productCard.js';
import { createProductGridSkeleton } from '../utils/skeleton.js';
import api from '../utils/api.js';

let currentPage = 1;
let currentSort = '-createdAt';
let currentCategory = '';
let currentSearch = '';
let maxPrice = 100000;

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();

  // Check URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('category')) currentCategory = params.get('category');
  if (params.get('search')) {
    currentSearch = params.get('search');
    document.getElementById('search-input').value = currentSearch;
  }
  if (params.get('sort')) currentSort = params.get('sort');

  loadCategories();
  loadProducts();
  initEvents();
});

async function loadCategories() {
  try {
    const data = await api.get('/categories');
    const container = document.getElementById('category-filters');
    if (!container || !data.categories) return;

    container.innerHTML = data.categories.map(cat => `
      <label class="filter-option">
        <input type="checkbox" value="${cat._id}" ${currentCategory === cat._id ? 'checked' : ''} />
        ${cat.name}
      </label>
    `).join('');
  } catch (error) {
    // Silently fail
  }
}

async function loadProducts() {
  const grid = document.getElementById('products-grid');
  const countEl = document.getElementById('product-count');
  if (!grid) return;

  grid.innerHTML = createProductGridSkeleton(6);

  let query = `/products?page=${currentPage}&sort=${currentSort}&limit=9`;
  if (currentCategory) query += `&category=${currentCategory}`;
  if (currentSearch) query += `&search=${currentSearch}`;
  if (maxPrice < 100000) query += `&price[lte]=${maxPrice}`;

  try {
    const data = await api.get(query);

    if (data.products && data.products.length > 0) {
      grid.innerHTML = renderProductGrid(data.products);
      if (countEl) countEl.textContent = `Showing ${data.count} of ${data.total} products`;
      renderPagination(data.page, data.pages);
    } else {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state__icon">🔍</div>
          <h3 class="empty-state__title">No Products Found</h3>
          <p class="empty-state__text">Try adjusting your filters or search terms</p>
        </div>`;
      if (countEl) countEl.textContent = '0 products';
    }
  } catch (error) {
    grid.innerHTML = '<p class="text-center" style="grid-column:1/-1;">Unable to load products</p>';
  }
}

function renderPagination(current, total) {
  const container = document.getElementById('pagination');
  if (!container || total <= 1) { if (container) container.innerHTML = ''; return; }

  let html = `<button class="pagination-btn" ${current <= 1 ? 'disabled' : ''} data-page="${current - 1}">←</button>`;
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - 1 && i <= current + 1)) {
      html += `<button class="pagination-btn ${i === current ? 'active' : ''}" data-page="${i}">${i}</button>`;
    } else if (i === current - 2 || i === current + 2) {
      html += '<span style="padding: 0 var(--space-2);">...</span>';
    }
  }
  html += `<button class="pagination-btn" ${current >= total ? 'disabled' : ''} data-page="${current + 1}">→</button>`;
  container.innerHTML = html;

  container.querySelectorAll('.pagination-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = parseInt(btn.dataset.page, 10);
      loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function initEvents() {
  // Search with debounce
  let searchTimer;
  document.getElementById('search-input')?.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      currentSearch = e.target.value;
      currentPage = 1;
      loadProducts();
    }, 400);
  });

  // Sort
  document.getElementById('sort-select')?.addEventListener('change', (e) => {
    currentSort = e.target.value;
    currentPage = 1;
    loadProducts();
  });

  // Price range
  document.getElementById('price-range')?.addEventListener('input', (e) => {
    maxPrice = parseInt(e.target.value, 10);
    document.getElementById('price-max-label').textContent = `₹${maxPrice.toLocaleString()}`;
  });

  // Apply filters
  document.getElementById('apply-filters')?.addEventListener('click', () => {
    const checked = document.querySelectorAll('#category-filters input:checked');
    currentCategory = checked.length > 0 ? [...checked].map(c => c.value).join(',') : '';
    currentPage = 1;
    loadProducts();
  });

  // Clear filters
  document.getElementById('clear-filters')?.addEventListener('click', () => {
    currentCategory = '';
    currentSearch = '';
    maxPrice = 100000;
    currentSort = '-createdAt';
    document.getElementById('search-input').value = '';
    document.getElementById('price-range').value = 100000;
    document.getElementById('price-max-label').textContent = '₹100,000';
    document.getElementById('sort-select').value = '-createdAt';
    document.querySelectorAll('#category-filters input:checked').forEach(c => c.checked = false);
    currentPage = 1;
    loadProducts();
  });

  // Mobile sidebar toggle
  document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
    document.getElementById('shop-sidebar')?.classList.toggle('open');
  });
}

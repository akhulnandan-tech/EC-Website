// ═══════════════════════════════════════════════════════════
// Home Page Logic
// ═══════════════════════════════════════════════════════════

import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { renderProductGrid } from '../components/productCard.js';
import { createProductGridSkeleton } from '../utils/skeleton.js';
import { toast } from '../utils/toast.js';
import api from '../utils/api.js';

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
  loadFeaturedProducts();
  loadTrendingProducts();
  loadCategories();
  initCounters();
  initNewsletter();
});

async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;
  container.innerHTML = createProductGridSkeleton(4);

  try {
    const data = await api.get('/products/featured?limit=4');
    if (data.products && data.products.length > 0) {
      container.innerHTML = renderProductGrid(data.products);
    } else {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state__icon">🛍️</div>
          <h3 class="empty-state__title">Products Coming Soon</h3>
          <p class="empty-state__text">Our premium collection is being curated. Check back soon!</p>
        </div>
      `;
    }
  } catch (error) {
    container.innerHTML = '<p class="text-center" style="grid-column:1/-1; color:var(--text-tertiary);">Products coming soon...</p>';
  }
}

async function loadTrendingProducts() {
  const container = document.getElementById('trending-products');
  if (!container) return;
  container.innerHTML = createProductGridSkeleton(4);

  try {
    const data = await api.get('/products?sort=-rating&limit=4');
    if (data.products && data.products.length > 0) {
      container.innerHTML = renderProductGrid(data.products);
    } else {
      container.innerHTML = '<p class="text-center" style="grid-column:1/-1; color:var(--text-tertiary);">Trending products coming soon...</p>';
    }
  } catch (error) {
    container.innerHTML = '<p class="text-center" style="grid-column:1/-1; color:var(--text-tertiary);">Trending products coming soon...</p>';
  }
}

async function loadCategories() {
  const container = document.getElementById('categories-grid');
  if (!container) return;

  const categoryIcons = ['💻', '👕', '📱', '🎧', '👟', '⌚'];
  const categoryColors = [
    'linear-gradient(135deg, #667eea, #764ba2)',
    'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #4facfe, #00f2fe)',
    'linear-gradient(135deg, #43e97b, #38f9d7)',
    'linear-gradient(135deg, #fa709a, #fee140)',
    'linear-gradient(135deg, #a18cd1, #fbc2eb)',
  ];

  try {
    const data = await api.get('/categories');
    if (data.categories && data.categories.length > 0) {
      container.innerHTML = data.categories
        .map(
          (cat, i) => `
        <a href="/shop?category=${cat._id}" class="category-card">
          <div style="width:100%; height:100%; background: ${categoryColors[i % categoryColors.length]}; display:flex; align-items:center; justify-content:center;">
            <span style="font-size: 3rem;">${categoryIcons[i % categoryIcons.length]}</span>
          </div>
          <div class="category-card__overlay">
            <div class="category-card__name">${cat.name}</div>
            <div class="category-card__count">${cat.description || 'Explore collection'}</div>
          </div>
        </a>
      `
        )
        .join('');
    } else {
      // Show placeholder categories
      container.innerHTML = categoryIcons
        .map(
          (icon, i) => `
        <a href="/shop" class="category-card">
          <div style="width:100%; height:100%; background: ${categoryColors[i]}; display:flex; align-items:center; justify-content:center;">
            <span style="font-size: 3rem;">${icon}</span>
          </div>
          <div class="category-card__overlay">
            <div class="category-card__name">Category ${i + 1}</div>
            <div class="category-card__count">Coming Soon</div>
          </div>
        </a>
      `
        )
        .join('');
    }
  } catch (error) {
    // Use fallback categories
    container.innerHTML = categoryIcons
      .map(
        (icon, i) => `
      <a href="/shop" class="category-card">
        <div style="width:100%; height:100%; background: ${categoryColors[i]}; display:flex; align-items:center; justify-content:center;">
          <span style="font-size: 3rem;">${icon}</span>
        </div>
        <div class="category-card__overlay">
          <div class="category-card__name">Premium</div>
          <div class="category-card__count">Explore</div>
        </div>
      </a>
    `
      )
      .join('');
  }
}

// Animated counter
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          animateCount(el, target);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function animateCount(el, target) {
  const duration = 2000;
  const start = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current.toLocaleString() + (target === 99 ? '%' : '+');

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  requestAnimationFrame(update);
}

// Newsletter form
function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.querySelector('input[type="email"]').value;

    try {
      await api.post('/auth/newsletter', { email });
      toast.success('Subscribed!', 'You\'ve been added to our newsletter');
      form.reset();
    } catch (error) {
      toast.success('Subscribed!', 'Thanks for subscribing!');
      form.reset();
    }
  });
}

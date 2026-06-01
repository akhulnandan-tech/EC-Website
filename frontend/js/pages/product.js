import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { renderProductGrid, renderStars } from '../components/productCard.js';
import { addToCart, updateCartBadge } from '../utils/cart.js';
import { toast } from '../utils/toast.js';
import { isLoggedIn } from '../utils/auth.js';
import api from '../utils/api.js';

let product = null;
let quantity = 1;

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
  loadProduct();
  initTabs();
});

async function loadProduct() {
  const slug = window.location.pathname.split('/product/')[1];
  if (!slug) return;

  try {
    const data = await api.get(`/products/${slug}`);
    product = data.product;
    document.title = `${product.name} — Premium Store`;
    document.getElementById('breadcrumb-product').textContent = product.name;
    renderProduct();
    loadReviews();
    loadRelated();
  } catch (error) {
    document.getElementById('product-detail').innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;"><div class="empty-state__icon">😕</div>
      <h3 class="empty-state__title">Product Not Found</h3>
      <p class="empty-state__text">The product you're looking for doesn't exist.</p>
      <a href="/shop" class="btn btn-primary">Browse Shop</a></div>`;
  }
}

function renderProduct() {
  const p = product;
  const effectivePrice = p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
  const hasDiscount = p.discountPrice && p.discountPrice < p.price;
  const mainImage = p.images?.[0]?.url || 'https://via.placeholder.com/600';

  document.getElementById('product-detail').innerHTML = `
    <div class="product-gallery">
      <div class="gallery-main" id="gallery-main">
        <img src="${mainImage}" alt="${p.name}" id="main-image" />
      </div>
      <div class="gallery-thumbs">
        ${(p.images || []).map((img, i) => `
          <div class="gallery-thumb ${i === 0 ? 'active' : ''}" onclick="window.changeImage('${img.url}', this)">
            <img src="${img.url}" alt="Thumbnail ${i + 1}" />
          </div>
        `).join('')}
      </div>
    </div>
    <div class="product-info">
      <div class="product-info__brand">${p.brand || p.category?.name || 'Premium'}</div>
      <h1 class="product-info__name">${p.name}</h1>
      <div class="product-info__rating">
        ${renderStars(p.rating || 0, p.reviewsCount)}
      </div>
      <div class="product-info__price price">
        <span class="price-current">₹${effectivePrice.toLocaleString()}</span>
        ${hasDiscount ? `<span class="price-original">₹${p.price.toLocaleString()}</span>` : ''}
        ${hasDiscount ? `<span class="price-discount">${Math.round(((p.price - p.discountPrice) / p.price) * 100)}% off</span>` : ''}
      </div>
      <p class="product-info__description">${p.shortDescription || p.description?.substring(0, 200) || ''}</p>
      <div style="margin-bottom: var(--space-6);">
        <span class="badge ${p.stock > 0 ? 'badge-success' : 'badge-danger'}">${p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}</span>
      </div>
      <div class="product-info__actions">
        <div class="qty-selector">
          <button class="qty-btn" onclick="window.changeQty(-1)">−</button>
          <input type="text" class="qty-value" id="qty-input" value="1" readonly />
          <button class="qty-btn" onclick="window.changeQty(1)">+</button>
        </div>
        <button class="btn btn-primary btn-lg" onclick="window.addProductToCart()" ${p.stock <= 0 ? 'disabled' : ''}>
          🛒 Add to Cart
        </button>
        <button class="btn btn-outline" onclick="window.toggleWishlist('${p._id}')">❤️</button>
      </div>
      <div class="product-info__meta">
        <div class="meta-item">📦 Free shipping on orders above ₹999</div>
        <div class="meta-item">🔄 30-day return policy</div>
        <div class="meta-item">✅ 100% genuine products</div>
      </div>
    </div>
  `;

  // Tabs content
  document.getElementById('tab-description').innerHTML = `<div style="line-height: 1.8; color: var(--text-secondary);">${p.description || 'No description available.'}</div>`;

  document.getElementById('tab-specifications').innerHTML = p.specifications?.length > 0
    ? `<table class="specs-table">${p.specifications.map(s => `<tr><td>${s.key}</td><td>${s.value}</td></tr>`).join('')}</table>`
    : '<p style="color:var(--text-tertiary);">No specifications available.</p>';
}

async function loadReviews() {
  try {
    const data = await api.get(`/reviews/${product._id}`);
    const reviewsTab = document.getElementById('tab-reviews');

    let html = data.reviews?.length > 0
      ? `<div class="reviews-list">${data.reviews.map(r => `
          <div class="review-item">
            <div class="review-item__header">
              <div class="review-item__author">
                <div class="review-item__avatar">${r.user?.firstName?.[0] || 'U'}</div>
                <div><strong>${r.user?.firstName || 'User'} ${r.user?.lastName || ''}</strong><br/>
                <span style="font-size:var(--text-xs); color:var(--text-tertiary);">${new Date(r.createdAt).toLocaleDateString()}</span></div>
              </div>
              <div class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
            </div>
            ${r.title ? `<h5 style="margin-bottom: var(--space-2);">${r.title}</h5>` : ''}
            <p style="color:var(--text-secondary);">${r.comment}</p>
          </div>`).join('')}</div>`
      : '<p style="color:var(--text-tertiary);">No reviews yet. Be the first!</p>';

    if (isLoggedIn()) {
      html += `
        <div class="review-form">
          <h4 style="margin-bottom: var(--space-4);">Write a Review</h4>
          <div class="form-group"><label class="form-label">Rating</label>
            <div class="star-rating">${[5,4,3,2,1].map(i => `<input type="radio" name="rating" value="${i}" id="star${i}" /><label for="star${i}">★</label>`).join('')}</div>
          </div>
          <div class="form-group"><input type="text" class="form-input" id="review-title" placeholder="Review title (optional)" /></div>
          <div class="form-group"><textarea class="form-input form-textarea" id="review-comment" placeholder="Write your review..."></textarea></div>
          <button class="btn btn-primary" id="submit-review">Submit Review</button>
        </div>`;
    }

    reviewsTab.innerHTML = html;
    document.getElementById('submit-review')?.addEventListener('click', submitReview);
  } catch (error) {
    document.getElementById('tab-reviews').innerHTML = '<p>Could not load reviews.</p>';
  }
}

async function submitReview() {
  const rating = document.querySelector('input[name="rating"]:checked')?.value;
  const title = document.getElementById('review-title')?.value;
  const comment = document.getElementById('review-comment')?.value;

  if (!rating) return toast.error('Error', 'Please select a rating');
  if (!comment) return toast.error('Error', 'Please write a comment');

  try {
    await api.post('/reviews', { product: product._id, rating: parseInt(rating), title, comment });
    toast.success('Review Submitted', 'Thanks for your review!');
    loadReviews();
  } catch (error) {
    toast.error('Error', error.message);
  }
}

async function loadRelated() {
  try {
    const data = await api.get(`/products/${product._id}/related`);
    const container = document.getElementById('related-products');
    if (data.products?.length > 0) {
      container.innerHTML = renderProductGrid(data.products);
    } else {
      container.innerHTML = '<p style="color:var(--text-tertiary);">No related products.</p>';
    }
  } catch (e) { /* silent */ }
}

function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
    });
  });
}

// Global handlers
window.changeImage = (url, thumb) => {
  document.getElementById('main-image').src = url;
  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
};

window.changeQty = (delta) => {
  quantity = Math.max(1, Math.min(quantity + delta, product?.stock || 1));
  document.getElementById('qty-input').value = quantity;
};

window.addProductToCart = async () => {
  try {
    await addToCart(product._id, quantity);
    toast.success('Added to Cart', `${product.name} added to your cart`);
    updateCartBadge();
  } catch (error) {
    toast.error('Error', error.message);
  }
};

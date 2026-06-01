// ═══════════════════════════════════════════════════════════
// Reusable Product Card Renderer
// ═══════════════════════════════════════════════════════════

import { addToCart, updateCartBadge } from '../utils/cart.js';
import { toast } from '../utils/toast.js';

export function renderStars(rating, count) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return `
    <div class="product-card__rating">
      <span class="product-card__stars">
        ${'★'.repeat(full)}${half ? '★' : ''}${'☆'.repeat(empty)}
      </span>
      <span class="product-card__reviews">(${count || 0})</span>
    </div>
  `;
}

export function renderProductCard(product) {
  const effectivePrice = product.discountPrice && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const imageUrl = product.images && product.images.length > 0
    ? product.images[0].url
    : 'https://via.placeholder.com/400x400?text=No+Image';

  const slug = product.slug || product._id;

  return `
    <div class="product-card" data-product-id="${product._id}">
      <a href="/product/${slug}" class="product-card__image">
        <img src="${imageUrl}" alt="${product.name}" loading="lazy" />
        ${hasDiscount ? `<span class="product-card__badge product-card__badge--sale">-${discountPercent}%</span>` : ''}
        ${product.featured ? '<span class="product-card__badge product-card__badge--featured">Featured</span>' : ''}
      </a>

      <div class="product-card__actions">
        <button class="product-card__action-btn" onclick="window.addToCartFromCard('${product._id}')" title="Add to Cart">🛒</button>
        <button class="product-card__action-btn" onclick="window.toggleWishlist('${product._id}')" title="Add to Wishlist">❤️</button>
      </div>

      <div class="product-card__info">
        <div class="product-card__category">${product.category?.name || ''}</div>
        <a href="/product/${slug}" class="product-card__name">${product.name}</a>
        ${renderStars(product.rating || 0, product.reviewsCount)}
        <div class="product-card__price">
          <span class="product-card__current-price">₹${effectivePrice.toLocaleString()}</span>
          ${hasDiscount ? `<span class="product-card__original-price">₹${product.price.toLocaleString()}</span>` : ''}
          ${hasDiscount ? `<span class="product-card__discount">${discountPercent}% off</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

// Global cart add handler
window.addToCartFromCard = async (productId) => {
  try {
    await addToCart(productId, 1);
    toast.success('Added to Cart', 'Product added to your cart');
    updateCartBadge();
  } catch (error) {
    toast.error('Error', error.message);
  }
};

// Global wishlist toggle handler
window.toggleWishlist = async (productId) => {
  try {
    const { isLoggedIn } = await import('../utils/auth.js');
    if (!isLoggedIn()) {
      toast.warning('Login Required', 'Please login to add to wishlist');
      return;
    }
    const api = (await import('../utils/api.js')).default;
    await api.post('/wishlist', { productId });
    toast.success('Wishlist Updated', 'Product added to your wishlist');
  } catch (error) {
    toast.error('Error', error.message);
  }
};

export function renderProductGrid(products) {
  return products.map(renderProductCard).join('');
}

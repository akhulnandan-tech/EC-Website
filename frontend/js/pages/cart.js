import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { getCart, removeFromCart, updateCartQuantity, updateCartBadge } from '../utils/cart.js';
import { toast } from '../utils/toast.js';
import api from '../utils/api.js';

let cartData = null;

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
  loadCart();
});

async function loadCart() {
  const container = document.getElementById('cart-container');
  if (!container) return;

  try {
    cartData = await getCart();

    if (!cartData || !cartData.items || cartData.items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state__icon">🛒</div>
          <h3 class="empty-state__title">Your cart is empty</h3>
          <p class="empty-state__text">Looks like you haven't added anything to your cart yet.</p>
          <a href="/shop" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    // Need to fetch product details if guest
    let items = cartData.items;
    if (!cartData._id && items.length > 0) { // Guest cart check
      try {
        const productIds = items.map(i => i.productId).join(',');
        const { products } = await api.get(`/products?_id[in]=${productIds}`);
        items = items.map(i => {
          const product = products.find(p => p._id === i.productId);
          return product ? { product, quantity: i.quantity, price: product.price } : null;
        }).filter(Boolean);
        cartData.totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      } catch (e) {
        items = [];
      }
    }

    renderCartUI(items, cartData.totalPrice);
  } catch (error) {
    container.innerHTML = '<p>Error loading cart. Please try again.</p>';
  }
}

function renderCartUI(items, total) {
  const container = document.getElementById('cart-container');
  
  const itemsHtml = items.map(item => {
    const p = item.product;
    const img = p.images?.[0]?.url || 'https://via.placeholder.com/100';
    return `
      <div class="cart-item">
        <img src="${img}" alt="${p.name}" class="cart-item__image" />
        <div class="cart-item__info">
          <div class="cart-item__brand">${p.brand || 'Premium'}</div>
          <a href="/product/${p.slug || p._id}" class="cart-item__name">${p.name}</a>
          <div class="cart-item__price">₹${item.price.toLocaleString()}</div>
        </div>
        <div class="cart-item__actions">
          <div class="qty-selector">
            <button class="qty-btn" onclick="window.updateQty('${p._id}', ${item.quantity - 1})">−</button>
            <input type="text" class="qty-value" value="${item.quantity}" readonly />
            <button class="qty-btn" onclick="window.updateQty('${p._id}', ${item.quantity + 1})">+</button>
          </div>
          <button class="cart-item__remove" onclick="window.removeItem('${p._id}')" title="Remove item">🗑️</button>
        </div>
      </div>
    `;
  }).join('');

  const summaryHtml = `
    <div class="order-summary">
      <h3 class="order-summary__title">Order Summary</h3>
      <div class="summary-row"><span>Subtotal</span><span>₹${total.toLocaleString()}</span></div>
      <div class="summary-row"><span>Shipping</span><span>Calculated at checkout</span></div>
      <div class="summary-row total"><span>Total</span><span>₹${total.toLocaleString()}</span></div>
      <a href="/checkout" class="btn btn-primary btn-lg" style="width: 100%; margin-top: var(--space-6);">Proceed to Checkout</a>
    </div>
  `;

  container.innerHTML = `
    <div class="cart-items">${itemsHtml}</div>
    <div>${summaryHtml}</div>
  `;
}

window.updateQty = async (productId, qty) => {
  if (qty < 1) return window.removeItem(productId);
  try {
    await updateCartQuantity(productId, qty);
    loadCart();
  } catch (error) {
    toast.error('Error', error.message);
  }
};

window.removeItem = async (productId) => {
  try {
    await removeFromCart(productId);
    toast.success('Item Removed', 'Product removed from cart');
    loadCart();
  } catch (error) {
    toast.error('Error', error.message);
  }
};

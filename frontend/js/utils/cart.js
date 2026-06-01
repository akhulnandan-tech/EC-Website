// ═══════════════════════════════════════════════════════════
// Cart State Manager — localStorage for guests, API for auth
// ═══════════════════════════════════════════════════════════

import api from './api.js';
import { isLoggedIn } from './auth.js';

const CART_KEY = 'guest_cart';

// Get cart count for header badge
export function getCartCount() {
  if (isLoggedIn()) {
    const cached = sessionStorage.getItem('cartCount');
    return cached ? parseInt(cached, 10) : 0;
  }
  const cart = getGuestCart();
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  const count = getCartCount();
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
}

// Guest cart (localStorage)
function getGuestCart() {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
}

function saveGuestCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

// Add to cart
export async function addToCart(productId, quantity = 1) {
  if (isLoggedIn()) {
    const data = await api.post('/cart/add', { productId, quantity });
    const count = data.cart.items.reduce((sum, i) => sum + i.quantity, 0);
    sessionStorage.setItem('cartCount', count);
    updateCartBadge();
    return data;
  } else {
    const cart = getGuestCart();
    const existing = cart.find((item) => item.productId === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ productId, quantity });
    }
    saveGuestCart(cart);
    return { success: true };
  }
}

// Remove from cart
export async function removeFromCart(productId) {
  if (isLoggedIn()) {
    const data = await api.delete(`/cart/remove/${productId}`);
    const count = data.cart.items.reduce((sum, i) => sum + i.quantity, 0);
    sessionStorage.setItem('cartCount', count);
    updateCartBadge();
    return data;
  } else {
    let cart = getGuestCart();
    cart = cart.filter((item) => item.productId !== productId);
    saveGuestCart(cart);
    return { success: true };
  }
}

// Update quantity
export async function updateCartQuantity(productId, quantity) {
  if (isLoggedIn()) {
    const data = await api.put('/cart/update', { productId, quantity });
    const count = data.cart.items.reduce((sum, i) => sum + i.quantity, 0);
    sessionStorage.setItem('cartCount', count);
    updateCartBadge();
    return data;
  } else {
    const cart = getGuestCart();
    const item = cart.find((i) => i.productId === productId);
    if (item) {
      item.quantity = quantity;
    }
    saveGuestCart(cart);
    return { success: true };
  }
}

// Get full cart
export async function getCart() {
  if (isLoggedIn()) {
    const data = await api.get('/cart');
    const count = data.cart.items ? data.cart.items.reduce((sum, i) => sum + i.quantity, 0) : 0;
    sessionStorage.setItem('cartCount', count);
    return data.cart;
  }
  return { items: getGuestCart(), totalPrice: 0 };
}

// Sync guest cart to server after login
export async function syncGuestCart() {
  const guestCart = getGuestCart();
  if (guestCart.length > 0 && isLoggedIn()) {
    for (const item of guestCart) {
      try {
        await api.post('/cart/add', { productId: item.productId, quantity: item.quantity });
      } catch (e) {
        // Skip items that fail
      }
    }
    localStorage.removeItem(CART_KEY);
    updateCartBadge();
  }
}

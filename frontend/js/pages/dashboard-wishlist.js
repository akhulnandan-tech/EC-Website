import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { renderProductCard } from '../components/productCard.js';
import { isLoggedIn, fetchCurrentUser } from '../utils/auth.js';
import { toast } from '../utils/toast.js';
import api from '../utils/api.js';

let user = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!isLoggedIn()) {
    window.location.href = '/login';
    return;
  }

  renderHeader();
  renderFooter();

  try {
    user = await fetchCurrentUser();
    if (!user) throw new Error();
    
    document.getElementById('sidebar-name').textContent = `${user.firstName} ${user.lastName}`;
    document.getElementById('sidebar-email').textContent = user.email;
    document.getElementById('sidebar-avatar').textContent = `${user.firstName[0]}${user.lastName[0]}`;
    
    loadWishlist();
  } catch (error) {
    window.location.href = '/login';
  }
});

async function loadWishlist() {
  const container = document.getElementById('wishlist-container');
  try {
    const data = await api.get('/wishlist');
    
    if (!data.wishlist || data.wishlist.products.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state__icon">❤️</div>
          <h3 class="empty-state__title">Your wishlist is empty</h3>
          <p class="empty-state__text">Save items you love here to easily find them later.</p>
          <a href="/shop" class="btn btn-primary">Discover Products</a>
        </div>
      `;
      return;
    }

    container.innerHTML = data.wishlist.products.map(p => `
      <div style="position: relative;">
        ${renderProductCard(p)}
        <button class="btn btn-icon btn-danger" style="position: absolute; top: 10px; right: 10px; z-index: 10; width: 32px; height: 32px; font-size: 14px;" onclick="window.removeFromWishlist('${p._id}')" title="Remove">✕</button>
      </div>
    `).join('');
  } catch (error) {
    container.innerHTML = '<p class="text-danger">Failed to load wishlist.</p>';
  }
}

window.removeFromWishlist = async (productId) => {
  try {
    await api.delete(`/wishlist/${productId}`);
    toast.success('Removed', 'Item removed from wishlist');
    loadWishlist();
  } catch (error) {
    toast.error('Error', error.message);
  }
};

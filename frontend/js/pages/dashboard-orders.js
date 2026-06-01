import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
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
    
    loadOrders();
  } catch (error) {
    window.location.href = '/login';
  }
});

async function loadOrders() {
  const container = document.getElementById('orders-container');
  try {
    const data = await api.get('/orders/myorders');
    
    if (!data.orders || data.orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">📦</div>
          <h3 class="empty-state__title">No orders yet</h3>
          <p class="empty-state__text">Looks like you haven't made any purchases yet.</p>
          <a href="/shop" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    container.innerHTML = data.orders.map(order => `
      <div class="order-card">
        <div class="order-header">
          <div>
            <span class="order-id">#${order._id.substring(0, 8).toUpperCase()}</span>
            <div class="order-date">${new Date(order.createdAt).toLocaleDateString()}</div>
          </div>
          <span class="badge ${getStatusBadgeClass(order.orderStatus)}">${order.orderStatus}</span>
        </div>
        <div class="order-items">
          ${order.items.map(item => `
            <div class="order-item">
              <div>${item.quantity}x ${item.name}</div>
              <div style="font-weight: 600;">₹${(item.price * item.quantity).toLocaleString()}</div>
            </div>
          `).join('')}
        </div>
        <div class="order-footer">
          <div>Total</div>
          <div>₹${order.totalAmount.toLocaleString()}</div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    container.innerHTML = '<p class="text-danger">Failed to load orders.</p>';
  }
}

function getStatusBadgeClass(status) {
  switch(status) {
    case 'processing': return 'badge-info';
    case 'shipped': return 'badge-primary';
    case 'delivered': return 'badge-success';
    case 'cancelled': return 'badge-danger';
    default: return 'badge-warning';
  }
}

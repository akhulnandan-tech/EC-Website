import { isAdmin, fetchCurrentUser } from '../utils/auth.js';
import { initDarkMode, toggleDarkMode } from '../utils/darkMode.js';
import { toast } from '../utils/toast.js';
import api from '../utils/api.js';

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const user = await fetchCurrentUser();
    if (!user) {
      window.location.href = '/login?redirect=/admin';
      return;
    }
    if (user.role !== 'admin') {
      window.location.href = '/';
      return;
    }
  } catch (e) {
    window.location.href = '/login?redirect=/admin';
    return;
  }

  initDarkMode();
  document.getElementById('theme-toggle').addEventListener('click', toggleDarkMode);
  initNavigation();
  loadDashboardStats();
});

function initNavigation() {
  const items = document.querySelectorAll('.admin-nav__item');
  const sections = document.querySelectorAll('.admin-section');
  const title = document.getElementById('admin-page-title');

  items.forEach(item => {
    item.addEventListener('click', () => {
      items.forEach(i => i.classList.remove('active'));
      sections.forEach(s => s.classList.remove('active'));
      
      item.classList.add('active');
      const target = item.dataset.target;
      document.getElementById(`sec-${target}`).classList.add('active');
      title.textContent = item.textContent;

      if (target === 'dashboard') loadDashboardStats();
      if (target === 'products') loadProducts();
      if (target === 'orders') loadOrders();
      if (target === 'users') loadUsers();
      if (target === 'categories') loadCategories();
    });
  });
}

// Data Loaders
async function loadDashboardStats() {
  try {
    const data = await api.get('/admin/dashboard');
    document.getElementById('stat-revenue').textContent = `₹${data.stats.totalRevenue.toLocaleString()}`;
    document.getElementById('stat-orders').textContent = data.stats.totalOrders;
    document.getElementById('stat-products').textContent = data.stats.totalProducts;
    document.getElementById('stat-users').textContent = data.stats.totalUsers;

    const tbody = document.getElementById('recent-orders-tbody');
    if (data.recentOrders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center">No recent orders</td></tr>';
      return;
    }
    
    tbody.innerHTML = data.recentOrders.map(o => `
      <tr>
        <td>#${o._id.substring(0,8).toUpperCase()}</td>
        <td>${o.user.firstName} ${o.user.lastName}</td>
        <td>${new Date(o.createdAt).toLocaleDateString()}</td>
        <td style="font-weight:600;">₹${o.totalAmount.toLocaleString()}</td>
        <td><span class="badge ${o.orderStatus === 'delivered' ? 'badge-success' : 'badge-warning'}">${o.orderStatus}</span></td>
      </tr>
    `).join('');
  } catch (error) {
    toast.error('Error', 'Failed to load dashboard stats');
  }
}

async function loadProducts() {
  try {
    const data = await api.get('/products?limit=100');
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = data.products.map(p => `
      <tr>
        <td>
          <div style="display:flex; align-items:center; gap:8px;">
            <img src="${p.images?.[0]?.url || ''}" style="width:40px; height:40px; border-radius:4px; object-fit:cover; background:var(--bg-tertiary);" />
            <div>
              <div style="font-weight:600;">${p.name}</div>
              <div style="font-size:12px; color:var(--text-tertiary);">${p._id.substring(0,8)}</div>
            </div>
          </div>
        </td>
        <td>₹${p.price.toLocaleString()}</td>
        <td><span class="badge ${p.stock > 10 ? 'badge-success' : 'badge-danger'}">${p.stock}</span></td>
        <td>${p.category?.name || '-'}</td>
        <td>
          <div class="action-btns">
            <button class="action-btn edit" onclick="window.editProduct('${p._id}')">✏️</button>
            <button class="action-btn delete" onclick="window.deleteProduct('${p._id}')">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    toast.error('Error', 'Failed to load products');
  }
}

async function loadOrders() {
  try {
    const data = await api.get('/orders');
    const tbody = document.getElementById('all-orders-tbody');
    tbody.innerHTML = data.orders.map(o => `
      <tr>
        <td>#${o._id.substring(0,8).toUpperCase()}</td>
        <td>${o.user?.firstName || 'Guest'} ${o.user?.lastName || ''}</td>
        <td>${new Date(o.createdAt).toLocaleDateString()}</td>
        <td style="font-weight:600;">₹${o.totalAmount.toLocaleString()}</td>
        <td>
          <select style="padding:4px; border-radius:4px;" onchange="window.updateOrderStatus('${o._id}', this.value)">
            <option value="processing" ${o.orderStatus==='processing'?'selected':''}>Processing</option>
            <option value="shipped" ${o.orderStatus==='shipped'?'selected':''}>Shipped</option>
            <option value="delivered" ${o.orderStatus==='delivered'?'selected':''}>Delivered</option>
            <option value="cancelled" ${o.orderStatus==='cancelled'?'selected':''}>Cancelled</option>
          </select>
        </td>
        <td><button class="btn btn-outline btn-sm">View</button></td>
      </tr>
    `).join('');
  } catch (error) {
    toast.error('Error', 'Failed to load orders');
  }
}

async function loadUsers() {
  try {
    const data = await api.get('/admin/users');
    const tbody = document.getElementById('users-tbody');
    tbody.innerHTML = data.users.map(u => `
      <tr>
        <td>
          <div style="font-weight:600;">${u.firstName} ${u.lastName}</div>
          <div style="font-size:12px; color:var(--text-tertiary);">${u._id.substring(0,8)}</div>
        </td>
        <td>${u.email}</td>
        <td><span class="badge ${u.role === 'admin' ? 'badge-primary' : 'badge-info'}">${u.role}</span></td>
        <td>${new Date(u.createdAt).toLocaleDateString()}</td>
        <td>
          <div class="action-btns">
            <button class="action-btn delete" onclick="window.deleteUser('${u._id}')">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    toast.error('Error', 'Failed to load users');
  }
}

async function loadCategories() {
  try {
    const data = await api.get('/categories');
    const tbody = document.getElementById('categories-tbody');
    tbody.innerHTML = data.categories.map(c => `
      <tr>
        <td style="font-weight:600;">${c.name}</td>
        <td>${c.description || '-'}</td>
        <td>
          <div class="action-btns">
            <button class="action-btn delete" onclick="window.deleteCategory('${c._id}')">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    toast.error('Error', 'Failed to load categories');
  }
}

// Action Handlers
window.updateOrderStatus = async (id, status) => {
  try {
    await api.put(`/orders/${id}/status`, { status });
    toast.success('Updated', `Order marked as ${status}`);
  } catch (e) {
    toast.error('Error', e.message);
  }
};

window.deleteProduct = async (id) => {
  if(!confirm('Delete product?')) return;
  try {
    await api.delete(`/products/${id}`);
    toast.success('Deleted', 'Product deleted');
    loadProducts();
  } catch (e) { toast.error('Error', e.message); }
};

window.deleteUser = async (id) => {
  if(!confirm('Delete user?')) return;
  try {
    await api.delete(`/admin/users/${id}`);
    toast.success('Deleted', 'User deleted');
    loadUsers();
  } catch (e) { toast.error('Error', e.message); }
};

window.deleteCategory = async (id) => {
  if(!confirm('Delete category?')) return;
  try {
    await api.delete(`/categories/${id}`);
    toast.success('Deleted', 'Category deleted');
    loadCategories();
  } catch (e) { toast.error('Error', e.message); }
};

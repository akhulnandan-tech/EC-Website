import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { isLoggedIn, fetchCurrentUser, setUser } from '../utils/auth.js';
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
    
    renderAddresses();
    initEvents();
  } catch (error) {
    window.location.href = '/login';
  }
});

function renderAddresses() {
  const container = document.getElementById('addresses-container');
  
  if (!user.addresses || user.addresses.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="empty-state__icon">📍</div>
        <h3 class="empty-state__title">No addresses saved</h3>
        <p class="empty-state__text">Add a shipping address to speed up checkout.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = user.addresses.map(a => `
    <div class="address-card">
      <div class="address-actions">
        <button class="btn btn-icon" style="width:28px; height:28px; font-size:12px;" onclick="window.deleteAddress('${a._id}')" title="Delete">🗑️</button>
      </div>
      ${a.isDefault ? '<span class="badge badge-primary" style="margin-bottom: 8px;">Default</span>' : ''}
      <div style="font-weight: 600;">${a.street}</div>
      <div class="text-secondary" style="font-size: var(--text-sm);">
        ${a.city}, ${a.state} ${a.zipCode}<br/>
        ${a.country}<br/>
        Phone: ${a.phoneNo}
      </div>
      ${!a.isDefault ? `<button class="btn btn-ghost btn-sm" style="margin-top: 8px; padding: 0;" onclick="window.setDefaultAddress('${a._id}')">Set as Default</button>` : ''}
    </div>
  `).join('');
}

function initEvents() {
  const formContainer = document.getElementById('address-form-container');
  const form = document.getElementById('address-form');
  const addBtn = document.getElementById('btn-add-address');
  const cancelBtn = document.getElementById('cancel-btn');
  const saveBtn = document.getElementById('save-btn');

  addBtn.addEventListener('click', () => {
    formContainer.style.display = 'block';
    addBtn.style.display = 'none';
  });

  cancelBtn.addEventListener('click', () => {
    formContainer.style.display = 'none';
    addBtn.style.display = 'inline-flex';
    form.reset();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    saveBtn.classList.add('btn-loading');

    const addressData = {
      street: document.getElementById('addr-street').value,
      city: document.getElementById('addr-city').value,
      state: document.getElementById('addr-state').value,
      zipCode: document.getElementById('addr-zip').value,
      country: document.getElementById('addr-country').value,
      phoneNo: document.getElementById('addr-phone').value,
    };
    
    // In our backend, only update is fully featured for addresses list, 
    // but the POST /auth/addresses handles adding. Wait, the endpoint is POST /auth/addresses.
    
    try {
      const data = await api.post('/auth/addresses', addressData);
      user.addresses = data.addresses;
      
      // If default checked, we need to call PUT /auth/addresses/:id/default
      const isDefault = document.getElementById('addr-default').checked;
      if (isDefault && user.addresses.length > 0) {
        const newAddressId = user.addresses[user.addresses.length - 1]._id;
        const defaultData = await api.put(`/auth/addresses/${newAddressId}/default`);
        user.addresses = defaultData.addresses;
      }
      
      setUser(user);
      renderAddresses();
      form.reset();
      formContainer.style.display = 'none';
      addBtn.style.display = 'inline-flex';
      toast.success('Success', 'Address added successfully');
    } catch (error) {
      toast.error('Error', error.message);
    } finally {
      saveBtn.classList.remove('btn-loading');
    }
  });
}

window.deleteAddress = async (id) => {
  if (!confirm('Are you sure you want to delete this address?')) return;
  try {
    const data = await api.delete(`/auth/addresses/${id}`);
    user.addresses = data.addresses;
    setUser(user);
    renderAddresses();
    toast.success('Deleted', 'Address removed');
  } catch (error) {
    toast.error('Error', error.message);
  }
};

window.setDefaultAddress = async (id) => {
  try {
    const data = await api.put(`/auth/addresses/${id}/default`);
    user.addresses = data.addresses;
    setUser(user);
    renderAddresses();
    toast.success('Updated', 'Default address changed');
  } catch (error) {
    toast.error('Error', error.message);
  }
};

import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';
import { isLoggedIn, fetchCurrentUser } from '../utils/auth.js';
import { getCart } from '../utils/cart.js';
import { toast } from '../utils/toast.js';
import api from '../utils/api.js';

let cart = null;
let user = null;
let selectedAddressId = null;
let appliedCoupon = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!isLoggedIn()) {
    toast.warning('Login Required', 'Please login to proceed to checkout');
    window.location.href = '/login?redirect=/checkout';
    return;
  }

  renderHeader();
  renderFooter();
  
  user = await fetchCurrentUser();
  cart = await getCart();

  if (!cart || cart.items.length === 0) {
    window.location.href = '/cart';
    return;
  }

  renderAddresses();
  renderSummary();
  initEvents();
});

function renderAddresses() {
  const container = document.getElementById('address-list');
  if (!user.addresses || user.addresses.length === 0) {
    container.innerHTML = '<p class="text-secondary">No saved addresses. Please add one below.</p>';
    document.getElementById('new-address-form').style.display = 'block';
    return;
  }

  // Select default or first
  if (!selectedAddressId) {
    const def = user.addresses.find(a => a.isDefault);
    selectedAddressId = def ? def._id : user.addresses[0]._id;
  }

  container.innerHTML = user.addresses.map(a => `
    <div class="address-card ${a._id === selectedAddressId ? 'selected' : ''}" data-id="${a._id}">
      ${a.isDefault ? '<span class="badge badge-primary" style="margin-bottom: 8px;">Default</span>' : ''}
      <div style="font-weight: 600;">${a.street}</div>
      <div class="text-secondary" style="font-size: var(--text-sm);">
        ${a.city}, ${a.state} ${a.zipCode}<br/>
        ${a.country}<br/>
        Phone: ${a.phoneNo}
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.address-card').forEach(card => {
    card.addEventListener('click', () => {
      selectedAddressId = card.dataset.id;
      renderAddresses();
    });
  });
}

function renderSummary() {
  const container = document.getElementById('checkout-summary');
  
  let subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;
  
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discount = subtotal * (appliedCoupon.discountValue / 100);
    } else {
      discount = appliedCoupon.discountValue;
    }
  }
  
  let total = subtotal - discount;
  if (total < 0) total = 0;

  container.innerHTML = `
    <h3 class="order-summary__title">Order Summary</h3>
    <div class="summary-row"><span>Subtotal (${cart.items.length} items)</span><span>₹${subtotal.toLocaleString()}</span></div>
    ${discount > 0 ? `<div class="summary-row" style="color: var(--success);"><span>Discount (${appliedCoupon.code})</span><span>-₹${discount.toLocaleString()}</span></div>` : ''}
    <div class="summary-row"><span>Shipping</span><span>Free</span></div>
    <div class="summary-row total"><span>Total to Pay</span><span>₹${total.toLocaleString()}</span></div>

    <form class="coupon-form" id="coupon-form">
      <input type="text" id="coupon-code" placeholder="Discount Code" style="border: 1px solid var(--border-color); background: var(--bg-primary);" />
      <button type="submit" class="btn btn-secondary">Apply</button>
    </form>
    <div id="coupon-message" class="coupon-message"></div>

    <button class="btn btn-primary btn-lg" style="width: 100%; margin-top: var(--space-4);" id="place-order-btn">Place Order</button>
  `;

  document.getElementById('coupon-form').addEventListener('submit', applyCoupon);
  document.getElementById('place-order-btn').addEventListener('click', placeOrder);
}

async function applyCoupon(e) {
  e.preventDefault();
  const code = document.getElementById('coupon-code').value.trim();
  const msg = document.getElementById('coupon-message');
  
  if (!code) return;

  try {
    let subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const data = await api.post('/coupons/validate', { code, cartTotal: subtotal });
    appliedCoupon = data.coupon;
    renderSummary();
    msg.className = 'coupon-message success';
    msg.textContent = 'Coupon applied successfully!';
  } catch (error) {
    appliedCoupon = null;
    renderSummary();
    const newMsg = document.getElementById('coupon-message');
    newMsg.className = 'coupon-message error';
    newMsg.textContent = error.message || 'Invalid coupon';
  }
}

function initEvents() {
  document.getElementById('btn-new-address').addEventListener('click', () => {
    document.getElementById('new-address-form').style.display = 'block';
  });

  document.getElementById('new-address-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('save-address-btn');
    btn.classList.add('btn-loading');

    const addressData = {
      street: document.getElementById('addr-street').value,
      city: document.getElementById('addr-city').value,
      state: document.getElementById('addr-state').value,
      zipCode: document.getElementById('addr-zip').value,
      country: document.getElementById('addr-country').value,
      phoneNo: document.getElementById('addr-phone').value,
    };

    try {
      const data = await api.post('/auth/addresses', addressData);
      user.addresses = data.addresses;
      selectedAddressId = user.addresses[user.addresses.length - 1]._id;
      document.getElementById('new-address-form').reset();
      document.getElementById('new-address-form').style.display = 'none';
      renderAddresses();
      toast.success('Success', 'Address added');
    } catch (error) {
      toast.error('Error', error.message);
    } finally {
      btn.classList.remove('btn-loading');
    }
  });

  // Payment method selection styling
  document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      document.querySelectorAll('.payment-method').forEach(l => l.classList.remove('selected'));
      e.target.closest('.payment-method').classList.add('selected');
    });
  });
}

async function placeOrder() {
  if (!selectedAddressId) {
    return toast.error('Error', 'Please select or add a shipping address');
  }

  const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
  const btn = document.getElementById('place-order-btn');
  btn.classList.add('btn-loading');

  try {
    const payload = {
      shippingAddressId: selectedAddressId,
      paymentMethod
    };
    if (appliedCoupon) payload.couponCode = appliedCoupon.code;

    const data = await api.post('/orders', payload);
    
    // Clear cart count
    sessionStorage.setItem('cartCount', 0);
    
    // Redirect to success
    window.location.href = `/order-success?id=${data.order._id}`;
  } catch (error) {
    toast.error('Order Failed', error.message);
    btn.classList.remove('btn-loading');
  }
}

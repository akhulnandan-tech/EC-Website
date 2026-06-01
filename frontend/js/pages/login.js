import { login, isLoggedIn } from '../utils/auth.js';
import { syncGuestCart } from '../utils/cart.js';
import { toast } from '../utils/toast.js';
import { showFieldError, clearAllErrors } from '../utils/validators.js';

document.addEventListener('DOMContentLoaded', () => {
  if (isLoggedIn()) {
    window.location.href = '/dashboard';
    return;
  }

  const form = document.getElementById('login-form');
  const submitBtn = document.getElementById('submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAllErrors(form);

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
      if (!email) showFieldError(document.getElementById('email'), 'Email is required');
      if (!password) showFieldError(document.getElementById('password'), 'Password is required');
      return;
    }

    submitBtn.classList.add('btn-loading');
    
    try {
      await login(email, password);
      await syncGuestCart();
      toast.success('Login Successful', 'Welcome back!');
      setTimeout(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const redirect = urlParams.get('redirect') || '/dashboard';
        window.location.href = redirect;
      }, 1000);
    } catch (error) {
      toast.error('Login Failed', error.message);
      submitBtn.classList.remove('btn-loading');
    }
  });
});

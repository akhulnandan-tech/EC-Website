import { register, isLoggedIn } from '../utils/auth.js';
import { syncGuestCart } from '../utils/cart.js';
import { toast } from '../utils/toast.js';
import { getPasswordStrength, showFieldError, clearAllErrors } from '../utils/validators.js';

document.addEventListener('DOMContentLoaded', () => {
  if (isLoggedIn()) {
    window.location.href = '/dashboard';
    return;
  }

  const form = document.getElementById('register-form');
  const submitBtn = document.getElementById('submit-btn');
  const passwordInput = document.getElementById('password');
  const strengthBar = document.getElementById('strength-bar');
  const strengthText = document.getElementById('strength-text');

  passwordInput.addEventListener('input', (e) => {
    const strength = getPasswordStrength(e.target.value);
    strengthBar.style.width = strength.width;
    strengthBar.style.backgroundColor = strength.color;
    strengthText.textContent = strength.level ? `Password strength: ${strength.level}` : '';
    strengthText.style.color = strength.color;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAllErrors(form);

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = passwordInput.value;
    const passwordConfirm = document.getElementById('passwordConfirm').value;

    let hasError = false;

    if (password !== passwordConfirm) {
      showFieldError(document.getElementById('passwordConfirm'), 'Passwords do not match');
      hasError = true;
    }

    if (password.length < 6) {
      showFieldError(passwordInput, 'Password must be at least 6 characters');
      hasError = true;
    }

    if (hasError) return;

    submitBtn.classList.add('btn-loading');
    
    try {
      await register({ firstName, lastName, email, password });
      await syncGuestCart();
      toast.success('Registration Successful', 'Welcome to Premium Store!');
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1000);
    } catch (error) {
      toast.error('Registration Failed', error.message);
      submitBtn.classList.remove('btn-loading');
    }
  });
});

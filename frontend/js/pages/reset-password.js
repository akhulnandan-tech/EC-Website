import api from '../utils/api.js';
import { toast } from '../utils/toast.js';
import { getPasswordStrength, showFieldError, clearAllErrors } from '../utils/validators.js';

document.addEventListener('DOMContentLoaded', () => {
  const token = window.location.pathname.split('/').pop();
  if (!token || token === 'reset-password') {
    toast.error('Invalid Link', 'No reset token provided');
    setTimeout(() => window.location.href = '/login', 2000);
    return;
  }

  const form = document.getElementById('reset-form');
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

    const password = passwordInput.value;
    const passwordConfirm = document.getElementById('passwordConfirm').value;

    if (password !== passwordConfirm) {
      return showFieldError(document.getElementById('passwordConfirm'), 'Passwords do not match');
    }
    if (password.length < 6) {
      return showFieldError(passwordInput, 'Password must be at least 6 characters');
    }

    submitBtn.classList.add('btn-loading');
    
    try {
      await api.put(`/auth/reset-password/${token}`, { password });
      toast.success('Password Reset', 'Your password has been updated successfully!');
      setTimeout(() => window.location.href = '/login', 2000);
    } catch (error) {
      toast.error('Reset Failed', error.message);
      submitBtn.classList.remove('btn-loading');
    }
  });
});

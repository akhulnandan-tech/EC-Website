import api from '../utils/api.js';
import { toast } from '../utils/toast.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('forgot-form');
  const submitBtn = document.getElementById('submit-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    if (!email) return;

    submitBtn.classList.add('btn-loading');
    
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('Email Sent', 'If an account exists, a reset link has been sent.');
      form.reset();
    } catch (error) {
      toast.success('Email Sent', 'If an account exists, a reset link has been sent.');
      form.reset();
    } finally {
      submitBtn.classList.remove('btn-loading');
    }
  });
});

// ═══════════════════════════════════════════════════════════
// Client-side Form Validators
// ═══════════════════════════════════════════════════════════

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password) {
  const checks = {
    length: password.length >= 6,
    hasNumber: /\d/.test(password),
    hasLetter: /[a-zA-Z]/.test(password),
  };
  return checks;
}

export function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { level: 'weak', color: '#d63031', width: '20%' };
  if (score <= 2) return { level: 'fair', color: '#fdcb6e', width: '40%' };
  if (score <= 3) return { level: 'good', color: '#0984e3', width: '60%' };
  if (score <= 4) return { level: 'strong', color: '#00b894', width: '80%' };
  return { level: 'excellent', color: '#00b894', width: '100%' };
}

export function validatePhone(phone) {
  return /^\+?[\d\s-]{10,}$/.test(phone);
}

export function showFieldError(input, message) {
  clearFieldError(input);
  input.classList.add('error');
  const error = document.createElement('div');
  error.className = 'form-error';
  error.textContent = message;
  input.parentElement.appendChild(error);
}

export function clearFieldError(input) {
  input.classList.remove('error');
  const existing = input.parentElement.querySelector('.form-error');
  if (existing) existing.remove();
}

export function clearAllErrors(form) {
  form.querySelectorAll('.error').forEach((el) => el.classList.remove('error'));
  form.querySelectorAll('.form-error').forEach((el) => el.remove());
}

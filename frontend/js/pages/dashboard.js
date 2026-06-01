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
    populateUI();
    initEvents();
  } catch (error) {
    window.location.href = '/login';
  }
});

function populateUI() {
  document.getElementById('sidebar-name').textContent = `${user.firstName} ${user.lastName}`;
  document.getElementById('sidebar-email').textContent = user.email;
  document.getElementById('sidebar-avatar').textContent = `${user.firstName[0]}${user.lastName[0]}`;

  document.getElementById('firstName').value = user.firstName;
  document.getElementById('lastName').value = user.lastName;
  document.getElementById('email').value = user.email;
}

function initEvents() {
  const profileForm = document.getElementById('profile-form');
  const updateBtn = document.getElementById('update-btn');

  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    updateBtn.classList.add('btn-loading');

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();

    try {
      const data = await api.put('/auth/updatedetails', { firstName, lastName });
      user = data.user;
      setUser(user);
      populateUI();
      renderHeader(); // update header name
      toast.success('Success', 'Profile updated successfully');
    } catch (error) {
      toast.error('Update Failed', error.message);
    } finally {
      updateBtn.classList.remove('btn-loading');
    }
  });

  const pwdForm = document.getElementById('password-form');
  const pwdBtn = document.getElementById('pwd-update-btn');

  pwdForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    pwdBtn.classList.add('btn-loading');

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;

    try {
      const data = await api.put('/auth/updatepassword', { currentPassword, newPassword });
      api.setToken(data.accessToken);
      toast.success('Success', 'Password updated successfully');
      pwdForm.reset();
    } catch (error) {
      toast.error('Update Failed', error.message);
    } finally {
      pwdBtn.classList.remove('btn-loading');
    }
  });
}

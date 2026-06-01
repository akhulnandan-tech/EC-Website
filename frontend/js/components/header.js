// ═══════════════════════════════════════════════════════════
// Dynamic Header Component
// ═══════════════════════════════════════════════════════════

import { isLoggedIn, getUser, isAdmin, logout } from '../utils/auth.js';
import { initDarkMode, toggleDarkMode } from '../utils/darkMode.js';
import { getCartCount, updateCartBadge } from '../utils/cart.js';

export function renderHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const user = getUser();
  const loggedIn = isLoggedIn();
  const cartCount = getCartCount();
  const currentPath = window.location.pathname;

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  if (isAdmin()) {
    navLinks.push({ href: '/admin', label: 'Admin' });
  }

  header.innerHTML = `
    <div class="header__inner">
      <a href="/" class="header__logo">
        <span class="header__logo-icon">P</span>
        <span>Premium</span>
      </a>

      <nav class="header__nav" id="main-nav">
        ${navLinks
          .map(
            (link) =>
              `<a href="${link.href}" class="header__nav-link ${
                currentPath === link.href ? 'active' : ''
              }">${link.label}</a>`
          )
          .join('')}
      </nav>

      <div class="header__actions">
        <button class="header__action-btn" id="theme-toggle" title="Toggle Theme">🌙</button>

        <a href="/cart" class="header__action-btn" title="Cart">
          🛒
          <span class="header__cart-count" id="cart-count" style="display:${
            cartCount > 0 ? 'flex' : 'none'
          }">${cartCount}</span>
        </a>

        ${
          loggedIn
            ? `
          <div class="header__user-menu">
            <button class="header__user-btn" id="user-menu-toggle">
              <span class="header__user-avatar">${user?.firstName?.[0] || 'U'}${user?.lastName?.[0] || ''}</span>
              <span>${user?.firstName || 'User'}</span>
            </button>
            <div class="header__dropdown" id="user-dropdown">
              <a href="/dashboard" class="header__dropdown-item">👤 My Profile</a>
              <a href="/dashboard/orders" class="header__dropdown-item">📦 My Orders</a>
              <a href="/dashboard/wishlist" class="header__dropdown-item">❤️ Wishlist</a>
              <a href="/dashboard/addresses" class="header__dropdown-item">📍 Addresses</a>
              ${isAdmin() ? '<a href="/admin" class="header__dropdown-item">⚙️ Admin Panel</a>' : ''}
              <div class="header__dropdown-divider"></div>
              <button class="header__dropdown-item" id="logout-btn">🚪 Logout</button>
            </div>
          </div>
        `
            : `
          <a href="/login" class="btn btn-primary btn-sm">Sign In</a>
        `
        }

        <button class="header__mobile-toggle" id="mobile-toggle">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  `;

  initHeaderEvents();
  initDarkMode();
  updateCartBadge();
}

function initHeaderEvents() {
  // Scroll effect
  window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }
  });

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleDarkMode);
  }

  // User dropdown
  const userMenuToggle = document.getElementById('user-menu-toggle');
  const userDropdown = document.getElementById('user-dropdown');
  if (userMenuToggle && userDropdown) {
    userMenuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      userDropdown.classList.toggle('active');
    });
    document.addEventListener('click', () => {
      userDropdown.classList.remove('active');
    });
  }

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  // Mobile menu
  const mobileToggle = document.getElementById('mobile-toggle');
  const mainNav = document.getElementById('main-nav');
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('active');
      mainNav.classList.toggle('mobile-open');
    });
  }
}

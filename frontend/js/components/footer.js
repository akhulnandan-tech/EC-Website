// ═══════════════════════════════════════════════════════════
// Footer Component
// ═══════════════════════════════════════════════════════════

export function renderFooter() {
  const footer = document.getElementById('footer');
  if (!footer) return;

  footer.innerHTML = `
    <div class="footer__grid">
      <div class="footer__brand">
        <a href="/" class="footer__logo">
          <span class="header__logo-icon">P</span>
          Premium Store
        </a>
        <p class="footer__description">
          Discover premium products crafted with excellence. We deliver luxury experiences
          with uncompromising quality and exceptional customer service.
        </p>
        <div class="footer__social">
          <a href="#" class="footer__social-link" title="Facebook">f</a>
          <a href="#" class="footer__social-link" title="Twitter">𝕏</a>
          <a href="#" class="footer__social-link" title="Instagram">📷</a>
          <a href="#" class="footer__social-link" title="LinkedIn">in</a>
        </div>
      </div>

      <div>
        <h4 class="footer__column-title">Shop</h4>
        <div class="footer__links">
          <a href="/shop" class="footer__link">All Products</a>
          <a href="/shop?featured=true" class="footer__link">Featured</a>
          <a href="/shop?sort=-createdAt" class="footer__link">New Arrivals</a>
          <a href="/shop?sort=price" class="footer__link">Best Deals</a>
        </div>
      </div>

      <div>
        <h4 class="footer__column-title">Support</h4>
        <div class="footer__links">
          <a href="/contact" class="footer__link">Contact Us</a>
          <a href="/about" class="footer__link">About Us</a>
          <a href="#" class="footer__link">FAQ</a>
          <a href="#" class="footer__link">Shipping Info</a>
          <a href="#" class="footer__link">Returns</a>
        </div>
      </div>

      <div>
        <h4 class="footer__column-title">Account</h4>
        <div class="footer__links">
          <a href="/login" class="footer__link">Sign In</a>
          <a href="/register" class="footer__link">Register</a>
          <a href="/dashboard/orders" class="footer__link">Order Tracking</a>
          <a href="/dashboard/wishlist" class="footer__link">Wishlist</a>
        </div>
      </div>
    </div>

    <div class="footer__bottom">
      <div class="footer__bottom-inner">
        <p>&copy; ${new Date().getFullYear()} Premium Store. All rights reserved.</p>
        <p>Built with ❤️ for premium experiences</p>
      </div>
    </div>
  `;
}

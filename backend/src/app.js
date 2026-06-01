const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ─── Security Middleware ─────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5000',
  credentials: true,
}));

// Rate limiting
const generalLimiter = rateLimit({
  windowMs: (parseInt(process.env.RATE_LIMIT_WINDOW, 10) || 15) * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many auth attempts. Please try again later.' },
});

app.use('/api/', generalLimiter);
app.use('/api/auth/', authLimiter);

// ─── Body Parsing ────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─── Data Sanitization ──────────────────────────────────────
app.use(mongoSanitize());

// ─── Compression ─────────────────────────────────────────────
app.use(compression());

// ─── Static Files ────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../../frontend')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── API Routes ──────────────────────────────────────────────
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// ─── Frontend Page Routes ────────────────────────────────────
const servePage = (page) => (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/pages', page));
};

// Public pages
app.get('/', servePage('index.html'));
app.get('/shop', servePage('shop.html'));
app.get('/product/:slug', servePage('product.html'));
app.get('/about', servePage('about.html'));
app.get('/contact', servePage('contact.html'));

// Auth pages
app.get('/login', servePage('login.html'));
app.get('/register', servePage('register.html'));
app.get('/forgot-password', servePage('forgot-password.html'));
app.get('/reset-password/:token', servePage('reset-password.html'));

// User dashboard
app.get('/dashboard', servePage('dashboard.html'));
app.get('/dashboard/orders', servePage('dashboard-orders.html'));
app.get('/dashboard/wishlist', servePage('dashboard-wishlist.html'));
app.get('/dashboard/addresses', servePage('dashboard-addresses.html'));

// Shopping
app.get('/cart', servePage('cart.html'));
app.get('/checkout', servePage('checkout.html'));
app.get('/order-success', servePage('order-success.html'));

// Admin
app.get('/admin', servePage('admin.html'));
app.get('/admin/*', servePage('admin.html')); // Fallback for SPA routing

// ─── 404 Handler ─────────────────────────────────────────────
app.all('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── Error Handler ───────────────────────────────────────────
app.use(errorHandler);

module.exports = app;

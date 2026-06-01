# Premium E-Commerce Store

A complete, production-ready, full-stack e-commerce platform built with Node.js, Express, MongoDB, and Vanilla JavaScript (ES6+). Designed with a premium luxury aesthetic inspired by top modern brands.

## Features

### 🎨 Premium Frontend UI
- **Design System:** Comprehensive CSS variable system with light/dark mode support.
- **Glassmorphism & Micro-animations:** Modern, sleek interface with smooth transitions.
- **Fully Responsive:** Optimized for desktop, tablet, and mobile.
- **Component Library:** Reusable cards, buttons, modals, toasts, and skeleton loaders.

### ⚙️ Scalable Backend Architecture
- **Node.js & Express:** MVC-inspired folder structure for maintainability.
- **MongoDB & Mongoose:** Advanced indexing, virtuals, and aggregation pipelines.
- **Security:** Helmet, CORS, Rate Limiting, Mongo Sanitize, XSS clean, HPP.
- **Authentication:** Secure JWT strategy with short-lived access tokens and HttpOnly refresh tokens.

### 🛒 Core Functionality
- **Product Catalog:** Advanced filtering (price, category, search), sorting, and pagination.
- **Shopping Cart:** Dual-mode cart (localStorage for guests, DB for authenticated users) with auto-sync on login.
- **Order Management:** Secure checkout, address management, and dynamic stock decrement/restoration.
- **User Dashboard:** Profile updates, password changes, order history tracking, and wishlist.
- **Admin Panel:** Complete SPA for managing products, categories, users, orders, and viewing analytics/revenue.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Image Hosting:** Cloudinary
- **Authentication:** JWT, bcryptjs
- **Security:** Express-Rate-Limit, Helmet, Express-Mongo-Sanitize
- **Deployment Ready:** PM2

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account or local MongoDB instance
- Cloudinary account

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/premium-ecommerce.git
cd premium-ecommerce
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env` and fill in your credentials.

### 3. Seed Database (Optional)
Populate the database with initial categories, products, and an admin user.
```bash
npm run data:import
```
**Default Admin Login:**
- Email: `admin@premium.com`
- Password: `Password123!`

### 4. Run Locally
```bash
# Run in development mode (nodemon)
npm run dev

# Run in production mode
npm start
```
The app will be accessible at `http://localhost:5000`.

## Deployment

### PM2 (VPS/Server)
```bash
npm install -g pm2
pm2 start ecosystem.config.js
```

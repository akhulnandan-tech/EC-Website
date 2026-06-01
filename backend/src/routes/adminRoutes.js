const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getMonthlySales,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getCategorySales,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/dashboard', getDashboardStats);
router.get('/monthly-sales', getMonthlySales);
router.get('/category-sales', getCategorySales);
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

module.exports = router;

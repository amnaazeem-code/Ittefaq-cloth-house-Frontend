const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getCustomers,
  toggleBlockCustomer,
  getSalesReport,
  getBanners,
  createBanner,
  deleteBanner,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Public route to fetch banners for hero slider
router.get('/banners', getBanners);

// Protected Admin-only routes
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/customers', getCustomers);
router.put('/customers/:id/block', toggleBlockCustomer);
router.get('/reports/sales', getSalesReport);

router.post('/banners', createBanner);
router.delete('/banners/:id', deleteBanner);

module.exports = router;

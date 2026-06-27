const express = require('express');
const router = express.Router();
const {
  placeOrder,
  confirmOrderViaEmail,
  confirmOrderManually,
  updateOrderStatus,
  addTrackingNumber,
  getMyOrders,
  getOrder,
  getOrders,
  cancelOrder,
  getInvoice,
} = require('../controllers/orderController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

// Tokenized email confirm link (does not require login, contains custom template redirect)
router.get('/confirm-email', confirmOrderViaEmail);

// Guest checkout or logged in order placement
router.post('/', optionalAuth, placeOrder);

// Customer order history
router.get('/myorders', protect, getMyOrders);

// Admin-only order list
router.get('/', protect, authorize('admin'), getOrders);

// Invoice PDF generator (Owner or Admin)
router.get('/:id/invoice', protect, getInvoice);

// Order actions
router.route('/:id')
  .get(protect, getOrder);

router.post('/:id/cancel', protect, cancelOrder);

// Admin actions
router.put('/:id/confirm', protect, authorize('admin'), confirmOrderManually);
router.put('/:id/status', protect, authorize('admin'), updateOrderStatus);
router.put('/:id/tracking', protect, authorize('admin'), addTrackingNumber);

module.exports = router;

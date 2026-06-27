const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  addReview,
  getProductReviews,
  getAllReviews,
  approveReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

// Public read of product reviews (mounted as subresource /api/products/:productId/reviews)
router.route('/')
  .get(getProductReviews)
  .post(protect, addReview);

// Admin moderation routes
router.get('/all', protect, authorize('admin'), getAllReviews);
router.put('/:id/approve', protect, authorize('admin'), approveReview);
router.delete('/:id', protect, authorize('admin'), deleteReview);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  createStripePaymentIntent,
  stripeWebhook,
  initJazzCashPayment,
  initEasyPaisaPayment,
} = require('../controllers/paymentController');

router.post('/stripe/create-intent', createStripePaymentIntent);
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

router.post('/jazzcash/init', initJazzCashPayment);
router.post('/easypaisa/init', initEasyPaisaPayment);

module.exports = router;

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'stripe-stub-key');
const Order = require('../models/Order');

// @desc    Create Stripe PaymentIntent
// @route   POST /api/payments/stripe/create-intent
// @access  Public
exports.createStripePaymentIntent = async (req, res, next) => {
  try {
    const { amount, orderId } = req.body;

    if (!amount) {
      return res.status(400).json({ success: false, message: 'Amount is required' });
    }

    if (process.env.STRIPE_SECRET_KEY) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Stripe expects cents
        currency: 'pkr',
        metadata: { orderId: orderId || '' },
      });

      res.status(200).json({
        success: true,
        clientSecret: paymentIntent.client_secret,
      });
    } else {
      // Stub response for development if Stripe key is missing
      res.status(200).json({
        success: true,
        clientSecret: 'stripe_mock_client_secret_' + Date.now(),
        message: 'Mock Stripe active (STRIPE_SECRET_KEY is missing in backend env)',
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe Webhook (handles payment success events async)
// @route   POST /api/payments/stripe/webhook
// @access  Public
exports.stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    if (process.env.STRIPE_WEBHOOK_SECRET) {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } else {
      event = req.body; // Mock or dev passthrough
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata.orderId;

      if (orderId) {
        const order = await Order.findById(orderId);
        if (order) {
          order.paymentStatus = 'Paid';
          order.paymentIntentId = paymentIntent.id;
          await order.save();
        }
      }
    }

    res.json({ received: true });
  } catch (err) {
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
};

// @desc    JazzCash Payment Process Stub
// @route   POST /api/payments/jazzcash/init
// @access  Public
exports.initJazzCashPayment = async (req, res, next) => {
  try {
    const { orderId, amount } = req.body;
    
    // In real Pakistan merchant setup, you would create a post form with security signatures
    // and redirect the customer to JazzCash checkout url, or use their API.
    res.status(200).json({
      success: true,
      message: 'JazzCash payment stub triggered',
      orderId,
      amount,
      checkoutUrl: 'https://sandbox.jazzcash.com.pk/CustomerPortal/transaction/...',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    EasyPaisa Payment Process Stub
// @route   POST /api/payments/easypaisa/init
// @access  Public
exports.initEasyPaisaPayment = async (req, res, next) => {
  try {
    const { orderId, amount } = req.body;

    res.status(200).json({
      success: true,
      message: 'EasyPaisa payment stub triggered',
      orderId,
      amount,
      checkoutUrl: 'https://easypay.easypaisa.com.pk/easypay/Index.jsf?...',
    });
  } catch (error) {
    next(error);
  }
};

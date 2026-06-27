const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const User = require('../models/User');
const generateOrderNumber = require('../utils/generateOrderNumber');
const { sendAdminOrderNotification, sendOrderConfirmedEmail, sendOrderShippedEmail } = require('../utils/sendEmail');
const { generateConfirmToken, verifyConfirmToken } = require('../utils/generateToken');
const { generateInvoicePDF } = require('../utils/pdfInvoice');
const APIFeatures = require('../utils/apiFeatures');

// @desc    Place a new order
// @route   POST /api/orders
// @access  Public (supports Guest Checkout)
exports.placeOrder = async (req, res, next) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod,
      couponCode,
      notes,
      guestInfo,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    // Verify stock availability & calculate amounts
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found` });
      }

      // Check product variant stock
      const variant = product.variants.find(
        (v) => v.size === item.size && v.color === item.color
      );
      if (!variant) {
        return res.status(400).json({
          success: false,
          message: `Size/Color option ${item.size}/${item.color} for product ${product.name} is unavailable`,
        });
      }

      if (variant.stock < item.qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ${product.name}. Only ${variant.stock} available.`,
        });
      }

      const itemPrice = product.effectivePrice;
      subtotal += itemPrice * item.qty;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || '',
        price: itemPrice,
        qty: item.qty,
        size: item.size,
        color: item.color,
        sku: variant.sku,
      });
    }

    // Coupon Validation
    let discount = 0;
    let couponApplied = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon) {
        const userId = req.user ? req.user._id : null;
        const validation = coupon.isValid(subtotal, userId);
        if (validation.valid) {
          discount = coupon.calcDiscount(subtotal);
          couponApplied = {
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
          };
          
          // Increment coupon usage
          coupon.usedCount += 1;
          if (userId) {
            coupon.usedBy.push(userId);
          }
          await coupon.save();
        }
      }
    }

    const shippingCost = subtotal > 5000 ? 0 : 250; // Free shipping above PKR 5000, else flat rate
    const totalAmount = Math.max(0, subtotal + shippingCost - discount);

    const orderNumber = await generateOrderNumber();

    // Create Order object in DB
    const orderData = {
      orderNumber,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      shippingCost,
      discount,
      totalAmount,
      couponApplied,
      notes,
      orderStatus: 'Pending Confirmation',
    };

    if (req.user) {
      orderData.user = req.user._id;
    } else {
      if (!guestInfo || !guestInfo.email || !guestInfo.name || !guestInfo.phone) {
        return res.status(400).json({
          success: false,
          message: 'Guest info (name, email, phone) is required for guest checkout',
        });
      }
      orderData.guestInfo = guestInfo;
    }

    // Generate secure email confirm token linked to order
    const confirmToken = generateConfirmToken(orderNumber);
    orderData.confirmToken = confirmToken;
    orderData.confirmTokenExpiry = Date.now() + 48 * 60 * 60 * 1000; // 48 hours expiry

    const order = await Order.create(orderData);

    // Build signed url for admin notification email
    const confirmUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/api/orders/confirm-email?id=${order.orderNumber}&token=${confirmToken}`;

    // Send immediate email to store Admin
    try {
      await sendAdminOrderNotification({ order, confirmUrl });
    } catch (err) {
      console.error('Failed to send admin order notification email:', err.message);
    }

    res.status(201).json({
      success: true,
      message: 'Order received. Pending confirmation.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Tokenized Email Confirmation Endpoint (No login required)
// @route   GET /api/orders/confirm-email
// @access  Public
exports.confirmOrderViaEmail = async (req, res, next) => {
  try {
    const { id, token } = req.query;

    if (!id || !token) {
      return res.status(400).send('<h1>Error</h1><p>Missing order ID or token parameters.</p>');
    }

    const order = await Order.findOne({ orderNumber: id });
    if (!order) {
      return res.status(404).send('<h1>Error</h1><p>Order not found.</p>');
    }

    if (order.orderStatus !== 'Pending Confirmation') {
      return res.status(200).send(`<h1>Already Processed</h1><p>Order ${id} is already in status: ${order.orderStatus}.</p>`);
    }

    if (order.confirmTokenExpiry < new Date()) {
      return res.status(400).send('<h1>Expired Link</h1><p>The confirmation link has expired (48 hour validity).</p>');
    }

    // Verify HMAC signature
    const isValid = verifyConfirmToken(id, token);
    if (!isValid || order.confirmToken !== token) {
      return res.status(401).send('<h1>Unauthorized</h1><p>Invalid confirmation token.</p>');
    }

    // Update stock levels
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        const variant = product.variants.find(
          (v) => v.size === item.size && v.color === item.color
        );
        if (variant) {
          variant.stock = Math.max(0, variant.stock - item.qty);
        }
        product.soldCount += item.qty;
        await product.save();
      }
    }

    // Confirm order
    order.orderStatus = 'Confirmed';
    order.confirmToken = undefined;
    order.confirmTokenExpiry = undefined;
    await order.save();

    // Send customer email
    const customerEmail = order.user ? (await User.findById(order.user)).email : order.guestInfo.email;
    const customerName = order.user ? (await User.findById(order.user)).name : order.guestInfo.name;

    try {
      await sendOrderConfirmedEmail({ order, customerEmail, customerName });
    } catch (err) {
      console.error('Failed to send customer order confirmation email:', err.message);
    }

    res.status(200).send(`
      <div style="max-width: 500px; margin: 50px auto; padding: 40px; border-radius: 12px; background: #fff; font-family: sans-serif; box-shadow: 0 4px 20px rgba(0,0,0,0.05); text-align: center; color: #2B2B2B; border-top: 4px solid #C9A66B;">
        <h1 style="color: #C9A66B; font-family: Georgia, serif;">Order Confirmed!</h1>
        <p>Order <strong>${id}</strong> has been successfully confirmed.</p>
        <p>The customer has been notified via email.</p>
        <p style="margin-top: 30px;"><a href="${process.env.CLIENT_URL}/admin/orders" style="display: inline-block; padding: 12px 24px; background: #2B2B2B; color: #fff; text-decoration: none; border-radius: 8px; font-weight: bold;">Go to Admin Portal</a></p>
      </div>
    `);
  } catch (error) {
    next(error);
  }
};

// @desc    Admin manually confirms order via portal
// @route   PUT /api/orders/:id/confirm
// @access  Private/Admin
exports.confirmOrderManually = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.orderStatus !== 'Pending Confirmation') {
      return res.status(400).json({ success: false, message: `Order already in status: ${order.orderStatus}` });
    }

    // Update stock levels
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        const variant = product.variants.find(
          (v) => v.size === item.size && v.color === item.color
        );
        if (variant) {
          variant.stock = Math.max(0, variant.stock - item.qty);
        }
        product.soldCount += item.qty;
        await product.save();
      }
    }

    order.orderStatus = 'Confirmed';
    order.confirmToken = undefined;
    order.confirmTokenExpiry = undefined;
    await order.save();

    // Send customer email
    const customerEmail = order.user ? (await User.findById(order.user)).email : order.guestInfo.email;
    const customerName = order.user ? (await User.findById(order.user)).name : order.guestInfo.name;

    try {
      await sendOrderConfirmedEmail({ order, customerEmail, customerName });
    } catch (err) {
      console.error('Failed to send customer order confirmation email:', err.message);
    }

    res.status(200).json({ success: true, message: 'Order confirmed successfully', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const customerEmail = order.user ? (await User.findById(order.user)).email : order.guestInfo.email;
    const customerName = order.user ? (await User.findById(order.user)).name : order.guestInfo.name;

    order.orderStatus = status;

    if (status === 'Shipped') {
      try {
        await sendOrderShippedEmail({ order, customerEmail, customerName });
      } catch (err) {
        console.error('Failed to send order shipped email:', err.message);
      }
    }

    await order.save();
    res.status(200).json({ success: true, message: `Order status updated to ${status}`, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Add tracking number
// @route   PUT /api/orders/:id/tracking
// @access  Private/Admin
exports.addTrackingNumber = async (req, res, next) => {
  try {
    const { trackingNumber } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { trackingNumber },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.status(200).json({ success: true, message: 'Tracking number updated', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order history for customer
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt');
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order details
// @route   GET /api/orders/:id
// @access  Private (Owner or Admin)
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Ensure user owns order or is admin
    if (req.user.role !== 'admin' && order.user?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Private/Admin
exports.getOrders = async (req, res, next) => {
  try {
    const features = new APIFeatures(Order.find(), req.query)
      .filter()
      .sort()
      .paginate(20);

    const orders = await features.query;
    const totalCount = await Order.countDocuments();

    res.status(200).json({
      success: true,
      count: orders.length,
      totalCount,
      totalPages: Math.ceil(totalCount / features.limit),
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an order
// @route   POST /api/orders/:id/cancel
// @access  Private (Owner or Admin)
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Role check / Owner check
    if (req.user.role !== 'admin' && order.user?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Can only cancel if Pending Confirmation
    if (order.orderStatus !== 'Pending Confirmation') {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage. Please contact customer support.',
      });
    }

    order.orderStatus = 'Cancelled';
    await order.save();

    res.status(200).json({ success: true, message: 'Order cancelled successfully', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Invoice PDF
// @route   GET /api/orders/:id/invoice
// @access  Private (Owner or Admin)
exports.getInvoice = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (req.user.role !== 'admin' && order.user?._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="invoice-${order.orderNumber}.pdf"`);

    generateInvoicePDF(order, res);
  } catch (error) {
    next(error);
  }
};

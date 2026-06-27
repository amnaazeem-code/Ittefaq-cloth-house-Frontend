const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Banner = require('../models/Banner');

// @desc    Get dashboard metrics (revenue, orders count, low-stock warnings, etc.)
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
  try {
    // KPI Counters
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalCustomers = await User.countDocuments({ role: 'customer' });

    // Sum revenue of Paid/Confirmed/Processing/Shipped/Delivered orders
    const revenueStats = await Order.aggregate([
      {
        $match: {
          orderStatus: { $nin: ['Cancelled', 'Refunded', 'Pending Confirmation'] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
        },
      },
    ]);

    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    // Low stock variants checking (less than 5 units)
    const products = await Product.find({ isActive: true });
    const lowStockAlerts = [];
    products.forEach((p) => {
      p.variants.forEach((v) => {
        if (v.stock <= 5) {
          lowStockAlerts.push({
            id: p._id,
            name: p.name,
            size: v.size,
            color: v.color,
            stock: v.stock,
            sku: v.sku,
          });
        }
      });
    });

    // Recent orders log
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort('-createdAt')
      .limit(10);

    // Sales by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          orderStatus: { $nin: ['Cancelled', 'Refunded', 'Pending Confirmation'] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        lowStockCount: lowStockAlerts.length,
        lowStockAlerts: lowStockAlerts.slice(0, 5),
        recentOrders,
        weeklySales,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get registered customers list
// @route   GET /api/admin/customers
// @access  Private/Admin
exports.getCustomers = async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' }).sort('-createdAt');

    // Aggregate lifetime values
    const customerList = [];
    for (const c of customers) {
      const orders = await Order.find({ user: c._id, orderStatus: { $nin: ['Cancelled', 'Refunded'] } });
      const ltv = orders.reduce((sum, o) => sum + o.totalAmount, 0);

      customerList.push({
        id: c._id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        isBlocked: c.isBlocked,
        createdAt: c.createdAt,
        orderCount: orders.length,
        ltv,
      });
    }

    res.status(200).json({ success: true, count: customerList.length, customers: customerList });
  } catch (error) {
    next(error);
  }
};

// @desc    Block or Unblock a customer
// @route   PUT /api/admin/customers/:id/block
// @access  Private/Admin
exports.toggleBlockCustomer = async (req, res, next) => {
  try {
    const customer = await User.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (customer.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Administrators cannot be blocked' });
    }

    customer.isBlocked = !customer.isBlocked;
    await customer.save();

    res.status(200).json({
      success: true,
      message: `Customer ${customer.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      customer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Sales Report details
// @route   GET /api/admin/reports/sales
// @access  Private/Admin
exports.getSalesReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let query = {
      orderStatus: { $nin: ['Cancelled', 'Refunded', 'Pending Confirmation'] },
    };

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const orders = await Order.find(query).sort('-createdAt');

    // Stats breakdown
    const report = {
      totalSales: 0,
      totalOrders: orders.length,
      itemCount: 0,
      averageOrderValue: 0,
      paymentBreakdown: { COD: 0, Stripe: 0, JazzCash: 0, EasyPaisa: 0 },
    };

    orders.forEach((o) => {
      report.totalSales += o.totalAmount;
      o.items.forEach((i) => {
        report.itemCount += i.qty;
      });
      if (report.paymentBreakdown[o.paymentMethod] !== undefined) {
        report.paymentBreakdown[o.paymentMethod] += o.totalAmount;
      }
    });

    report.averageOrderValue = report.totalOrders > 0 ? Math.round(report.totalSales / report.totalOrders) : 0;

    res.status(200).json({ success: true, report, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Banners list
// @route   GET /api/admin/banners
// @access  Public
exports.getBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find({ isActive: true }).sort('order');
    res.status(200).json({ success: true, banners });
  } catch (error) {
    next(error);
  }
};

// @desc    Create banner slider
// @route   POST /api/admin/banners
// @access  Private/Admin
exports.createBanner = async (req, res, next) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, banner });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete banner slider
// @route   DELETE /api/admin/banners/:id
// @access  Private/Admin
exports.deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }
    res.status(200).json({ success: true, message: 'Banner deleted successfully' });
  } catch (error) {
    next(error);
  }
};

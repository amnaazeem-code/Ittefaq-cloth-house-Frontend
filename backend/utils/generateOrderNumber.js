const Order = require('../models/Order');

const generateOrderNumber = async () => {
  const today = new Date();
  const datePart = today.getFullYear().toString() +
    String(today.getMonth() + 1).padStart(2, '0') +
    String(today.getDate()).padStart(2, '0');

  // Count orders today
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));
  const count = await Order.countDocuments({ createdAt: { $gte: startOfDay, $lte: endOfDay } });

  const seq = String(count + 1).padStart(4, '0');
  return `ICH-${datePart}-${seq}`;
};

module.exports = generateOrderNumber;

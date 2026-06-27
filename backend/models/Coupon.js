const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    discountType: {
      type: String,
      required: true,
      enum: ['percentage', 'flat'],
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: 0,
    },
    expiryDate: { type: Date, required: [true, 'Expiry date is required'] },
    usageLimit: { type: Number, default: null }, // null = unlimited
    usedCount: { type: Number, default: 0 },
    minOrderValue: { type: Number, default: 0 },
    maxDiscountAmount: { type: Number, default: null }, // cap for percentage discounts
    isActive: { type: Boolean, default: true },
    usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// Check if coupon is valid
couponSchema.methods.isValid = function (orderTotal, userId) {
  if (!this.isActive) return { valid: false, message: 'Coupon is inactive' };
  if (this.expiryDate < new Date()) return { valid: false, message: 'Coupon has expired' };
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit)
    return { valid: false, message: 'Coupon usage limit reached' };
  if (orderTotal < this.minOrderValue)
    return {
      valid: false,
      message: `Minimum order value of PKR ${this.minOrderValue} required`,
    };
  return { valid: true };
};

// Calculate discount amount
couponSchema.methods.calcDiscount = function (orderTotal) {
  let discount = 0;
  if (this.discountType === 'percentage') {
    discount = (orderTotal * this.discountValue) / 100;
    if (this.maxDiscountAmount) discount = Math.min(discount, this.maxDiscountAmount);
  } else {
    discount = Math.min(this.discountValue, orderTotal);
  }
  return Math.round(discount);
};

module.exports = mongoose.model('Coupon', couponSchema);

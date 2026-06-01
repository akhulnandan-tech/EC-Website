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
      enum: ['percentage', 'fixed'],
      required: [true, 'Discount type is required'],
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0, 'Discount value cannot be negative'],
    },
    minimumPurchase: {
      type: Number,
      default: 0,
    },
    maxUses: {
      type: Number,
      default: null,
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index


// Check if coupon is valid
couponSchema.methods.isValid = function (cartTotal) {
  if (!this.active) return { valid: false, message: 'Coupon is inactive' };
  if (this.expiryDate < new Date())
    return { valid: false, message: 'Coupon has expired' };
  if (this.maxUses !== null && this.usedCount >= this.maxUses)
    return { valid: false, message: 'Coupon usage limit reached' };
  if (cartTotal < this.minimumPurchase)
    return {
      valid: false,
      message: `Minimum purchase of ₹${this.minimumPurchase} required`,
    };
  return { valid: true, message: 'Coupon is valid' };
};

// Calculate discount amount
couponSchema.methods.calculateDiscount = function (cartTotal) {
  if (this.discountType === 'percentage') {
    return Math.round((cartTotal * this.discountValue) / 100);
  }
  return Math.min(this.discountValue, cartTotal);
};

module.exports = mongoose.model('Coupon', couponSchema);

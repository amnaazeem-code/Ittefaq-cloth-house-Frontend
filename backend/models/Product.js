const mongoose = require('mongoose');
const slugify = require('slugify');

const variantSchema = new mongoose.Schema({
  size: { type: String, required: true },
  color: { type: String, required: true },
  colorHex: { type: String, default: '#000000' },
  stock: { type: Number, required: true, min: 0, default: 0 },
  sku: { type: String, default: '' },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 200 },
    slug: { type: String, unique: true },
    description: { type: String, required: [true, 'Description is required'], maxlength: 5000 },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    discountPrice: { type: Number, min: 0, default: null },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Women', 'Men', 'Accessories'],
    },
    type: {
      type: String,
      enum: ['Stitched', 'Unstitched', null],
      default: null,
    },
    season: {
      type: String,
      enum: ['Summer', 'Winter', 'Both'],
      default: 'Both',
    },
    subCategory: { type: String, trim: true, default: '' },
    fabric: { type: String, trim: true, default: '' },
    images: [{ type: String }],
    variants: [variantSchema],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isOnSale: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    soldCount: { type: Number, default: 0 },
    notifyList: [{ type: String }], // emails for "notify me when available"
    tags: [{ type: String, lowercase: true }],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Auto-generate slug
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Date.now();
  }
  next();
});

// Virtual: effective price
productSchema.virtual('effectivePrice').get(function () {
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
});

// Virtual: total stock
productSchema.virtual('totalStock').get(function () {
  return this.variants.reduce((sum, v) => sum + v.stock, 0);
});

// Text index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text', subCategory: 'text' });

module.exports = mongoose.model('Product', productSchema);

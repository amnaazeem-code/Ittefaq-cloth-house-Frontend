const mongoose = require('mongoose');
const slugify = require('slugify');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      enum: ['Women', 'Men', 'Accessories'],
      unique: true,
    },
    slug: { type: String, unique: true },
    description: { type: String, maxlength: 500 },
    image: { type: String, default: '' },
    allowedTypes: {
      type: [String],
      enum: ['Stitched', 'Unstitched'],
      default: [],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true });
  }
  next();
});

module.exports = mongoose.model('Category', categorySchema);

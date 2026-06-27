const Product = require('../models/Product');
const APIFeatures = require('../utils/apiFeatures');
const slugify = require('slugify');

// @desc    Get all products (with sorting, pagination, filtering)
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    // Basic Active Check for public
    let baseQuery = Product.find({ isActive: true });

    // Built-in query builder
    const features = new APIFeatures(baseQuery, req.query)
      .filter()
      .search(['name', 'description', 'subCategory', 'fabric'])
      .sort();

    // Clone query for counting before pagination
    const countQuery = features.query.clone();
    const totalCount = await countQuery.countDocuments();

    // Paginate
    features.paginate(12);
    const products = await features.query;

    res.status(200).json({
      success: true,
      count: products.length,
      totalPages: Math.ceil(totalCount / features.limit),
      currentPage: features.page,
      totalCount,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/:slug
// @access  Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    // Add default SKU logic if empty
    if (req.body.variants) {
      req.body.variants = req.body.variants.map((v, idx) => ({
        ...v,
        sku: v.sku || `${req.body.name.substring(0, 3).toUpperCase()}-${v.color.substring(0, 2).toUpperCase()}-${v.size.toUpperCase()}-${idx}`,
      }));
    }

    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Auto-update slug if name changes
    if (req.body.name && req.body.name !== product.name) {
      req.body.slug = slugify(req.body.name, { lower: true, strict: true }) + '-' + Date.now();
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Archive/Delete product (soft-delete / toggling active state)
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product.isActive = false; // Soft-delete
    await product.save();

    res.status(200).json({ success: true, message: 'Product archived successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Register email for out of stock notifications
// @route   POST /api/products/:id/notify
// @access  Public
exports.notifyMe = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (!product.notifyList.includes(email)) {
      product.notifyList.push(email);
      await product.save();
    }

    res.status(200).json({ success: true, message: "We'll notify you as soon as this item is back in stock!" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get live search suggestions
// @route   GET /api/products/search/suggestions
// @access  Public
exports.getSearchSuggestions = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.status(200).json({ success: true, suggestions: [] });
    }

    const products = await Product.find({
      name: { $regex: q, $options: 'i' },
      isActive: true,
    })
      .select('name slug price discountPrice images')
      .limit(5);

    res.status(200).json({ success: true, suggestions: products });
  } catch (error) {
    next(error);
  }
};

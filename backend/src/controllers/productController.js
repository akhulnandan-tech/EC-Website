const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/apiFeatures');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');
const { mockProducts, mockCategories } = require('../mockData');

// @desc    Get all products (with filters, search, sort, pagination)
// @route   GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    // Try to query database, fall back to mock data
    try {
      // Count total for pagination metadata
      const countQuery = new APIFeatures(Product.find(), req.query)
        .search()
        .filter();

      const total = await Product.countDocuments(countQuery.query.getFilter());

      const features = new APIFeatures(Product.find(), req.query)
        .search()
        .filter()
        .sort()
        .limitFields()
        .paginate();

      const products = await features.query.populate('category', 'name slug');

      res.status(200).json({
        success: true,
        count: products.length,
        total,
        page: features.page,
        pages: Math.ceil(total / features.limit),
        products,
      });
    } catch (dbError) {
      // Fall back to mock data if database fails
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 9;
      const skip = (page - 1) * limit;
      
      let filteredProducts = [...mockProducts];
      
      // Search functionality
      if (req.query.search) {
        filteredProducts = filteredProducts.filter(p =>
          p.name.toLowerCase().includes(req.query.search.toLowerCase()) ||
          p.description.toLowerCase().includes(req.query.search.toLowerCase())
        );
      }
      
      // Category filter
      if (req.query.category) {
        filteredProducts = filteredProducts.filter(p => p.category === req.query.category);
      }
      
      // Price filter
      if (req.query.price && req.query.price.lte) {
        filteredProducts = filteredProducts.filter(p => p.price <= parseInt(req.query.price.lte));
      }
      
      const total = filteredProducts.length;
      const pages = Math.ceil(total / limit);
      const products = filteredProducts.slice(skip, skip + limit);

      res.status(200).json({
        success: true,
        count: products.length,
        total,
        page,
        pages,
        products,
        source: 'mock',
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID or slug
// @route   GET /api/products/:id
exports.getProduct = async (req, res, next) => {
  try {
    let product;

    // Try finding by slug first, then by ID
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(req.params.id).populate('category', 'name slug');
    } else {
      product = await Product.findOne({ slug: req.params.id }).populate('category', 'name slug');
    }

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 8;
    
    try {
      const products = await Product.find({ featured: true })
        .limit(limit)
        .populate('category', 'name slug')
        .sort('-createdAt');

      res.status(200).json({
        success: true,
        count: products.length,
        products,
      });
    } catch (dbError) {
      // Fall back to mock data
      const featuredProducts = mockProducts.filter(p => p.featured).slice(0, limit);
      res.status(200).json({
        success: true,
        count: featuredProducts.length,
        products: featuredProducts,
        source: 'mock',
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get related products
// @route   GET /api/products/:id/related
exports.getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .limit(4)
      .populate('category', 'name slug');

    res.status(200).json({
      success: true,
      count: relatedProducts.length,
      products: relatedProducts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    // Handle multiple image uploads
    if (req.files && req.files.length > 0) {
      const images = [];
      for (const file of req.files) {
        const b64 = Buffer.from(file.buffer).toString('base64');
        const dataURI = `data:${file.mimetype};base64,${b64}`;
        const result = await uploadToCloudinary(dataURI, 'premium-ecommerce/products');
        images.push(result);
      }
      req.body.images = images;
    }

    // Parse specifications if sent as JSON string
    if (typeof req.body.specifications === 'string') {
      req.body.specifications = JSON.parse(req.body.specifications);
    }

    // Parse variants if sent as JSON string
    if (typeof req.body.variants === 'string') {
      req.body.variants = JSON.parse(req.body.variants);
    }

    // Parse tags
    if (typeof req.body.tags === 'string') {
      req.body.tags = req.body.tags.split(',').map((t) => t.trim());
    }

    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      const images = [];
      for (const file of req.files) {
        const b64 = Buffer.from(file.buffer).toString('base64');
        const dataURI = `data:${file.mimetype};base64,${b64}`;
        const result = await uploadToCloudinary(dataURI, 'premium-ecommerce/products');
        images.push(result);
      }

      // If replaceImages flag is set, delete old images
      if (req.body.replaceImages === 'true') {
        for (const img of product.images) {
          if (img.public_id) await deleteFromCloudinary(img.public_id);
        }
        req.body.images = images;
      } else {
        req.body.images = [...product.images, ...images];
      }
    }

    // Parse JSON strings
    if (typeof req.body.specifications === 'string') {
      req.body.specifications = JSON.parse(req.body.specifications);
    }
    if (typeof req.body.variants === 'string') {
      req.body.variants = JSON.parse(req.body.variants);
    }
    if (typeof req.body.tags === 'string') {
      req.body.tags = req.body.tags.split(',').map((t) => t.trim());
    }

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');

    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    // Delete images from Cloudinary
    for (const img of product.images) {
      if (img.public_id) await deleteFromCloudinary(img.public_id);
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

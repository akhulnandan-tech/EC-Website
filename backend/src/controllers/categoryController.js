const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const { uploadToCloudinary, deleteFromCloudinary } = require('../config/cloudinary');
const { mockCategories } = require('../mockData');

// @desc    Get all categories
// @route   GET /api/categories
exports.getCategories = async (req, res, next) => {
  try {
    try {
      const categories = await Category.find().sort('name');
      res.status(200).json({
        success: true,
        count: categories.length,
        categories,
      });
    } catch (dbError) {
      // Fall back to mock data
      res.status(200).json({
        success: true,
        count: mockCategories.length,
        categories: mockCategories,
        source: 'mock',
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category
// @route   GET /api/categories/:id
exports.getCategory = async (req, res, next) => {
  try {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        throw new Error('Not found');
      }
      res.status(200).json({ success: true, category });
    } catch (dbError) {
      // Fall back to mock data
      const category = mockCategories.find(c => c._id === req.params.id);
      if (!category) {
        return next(new AppError('Category not found', 404));
      }
      res.status(200).json({ success: true, category, source: 'mock' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create category
// @route   POST /api/categories
exports.createCategory = async (req, res, next) => {
  try {
    // Handle image upload
    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;
      const result = await uploadToCloudinary(dataURI, 'premium-ecommerce/categories');
      req.body.image = result;
    }

    const category = await Category.create(req.body);
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
exports.updateCategory = async (req, res, next) => {
  try {
    let category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    // Handle image upload
    if (req.file) {
      // Delete old image
      if (category.image && category.image.public_id) {
        await deleteFromCloudinary(category.image.public_id);
      }
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      const dataURI = `data:${req.file.mimetype};base64,${b64}`;
      const result = await uploadToCloudinary(dataURI, 'premium-ecommerce/categories');
      req.body.image = result;
    }

    category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    // Delete image from Cloudinary
    if (category.image && category.image.public_id) {
      await deleteFromCloudinary(category.image.public_id);
    }

    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

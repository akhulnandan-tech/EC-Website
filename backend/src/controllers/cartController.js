const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const AppError = require('../utils/AppError');

// @desc    Get user's cart
// @route   GET /api/cart
exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate({
      path: 'items.product',
      select: 'name slug price discountPrice images stock',
    });

    if (!cart) {
      cart = { items: [], totalPrice: 0, discount: 0 };
    }

    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    if (product.stock < quantity) {
      return next(new AppError(`Only ${product.stock} items available in stock`, 400));
    }

    const effectivePrice = product.discountPrice && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    // Check if product already in cart
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.price = effectivePrice;
    } else {
      cart.items.push({
        product: productId,
        quantity,
        price: effectivePrice,
      });
    }

    cart.calculateTotal();
    await cart.save();

    await cart.populate({
      path: 'items.product',
      select: 'name slug price discountPrice images stock',
    });

    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
exports.updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return next(new AppError('Cart not found', 404));
    }

    const item = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (!item) {
      return next(new AppError('Item not found in cart', 404));
    }

    // Check stock
    const product = await Product.findById(productId);
    if (product.stock < quantity) {
      return next(new AppError(`Only ${product.stock} items available`, 400));
    }

    if (quantity <= 0) {
      cart.items = cart.items.filter(
        (item) => item.product.toString() !== productId
      );
    } else {
      item.quantity = quantity;
    }

    cart.calculateTotal();
    await cart.save();

    await cart.populate({
      path: 'items.product',
      select: 'name slug price discountPrice images stock',
    });

    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:id
exports.removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return next(new AppError('Cart not found', 404));
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== req.params.id
    );

    cart.calculateTotal();
    await cart.save();

    await cart.populate({
      path: 'items.product',
      select: 'name slug price discountPrice images stock',
    });

    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndDelete({ user: req.user.id });
    res.status(200).json({
      success: true,
      message: 'Cart cleared',
      cart: { items: [], totalPrice: 0 },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply coupon to cart
// @route   POST /api/cart/apply-coupon
exports.applyCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) {
      return next(new AppError('Invalid coupon code', 404));
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart || cart.items.length === 0) {
      return next(new AppError('Cart is empty', 400));
    }

    // Validate coupon
    const validation = coupon.isValid(cart.totalPrice);
    if (!validation.valid) {
      return next(new AppError(validation.message, 400));
    }

    // Calculate discount
    cart.coupon = coupon._id;
    cart.discount = coupon.calculateDiscount(cart.totalPrice);
    await cart.save();

    await cart.populate({
      path: 'items.product',
      select: 'name slug price discountPrice images stock',
    });

    res.status(200).json({
      success: true,
      message: 'Coupon applied successfully',
      cart,
      discount: cart.discount,
    });
  } catch (error) {
    next(error);
  }
};

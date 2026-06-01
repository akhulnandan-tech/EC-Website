const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const AppError = require('../utils/AppError');
const { sendEmail, getOrderConfirmationHTML } = require('../utils/sendEmail');

// @desc    Create order from cart
// @route   POST /api/orders
exports.createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'cod', notes } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id }).populate({
      path: 'items.product',
      select: 'name price discountPrice stock images',
    });

    if (!cart || cart.items.length === 0) {
      return next(new AppError('Cart is empty', 400));
    }

    // Validate stock and build order items
    const orderItems = [];
    for (const item of cart.items) {
      if (!item.product) {
        return next(new AppError('A product in your cart is no longer available', 400));
      }
      if (item.product.stock < item.quantity) {
        return next(
          new AppError(`Insufficient stock for "${item.product.name}". Only ${item.product.stock} available.`, 400)
        );
      }
      orderItems.push({
        product: item.product._id,
        name: item.product.name,
        quantity: item.quantity,
        price: item.price,
        image: item.product.images[0]?.url || '',
      });
    }

    // Calculate totals
    const subtotal = cart.totalPrice;
    const taxAmount = Math.round(subtotal * 0.18); // 18% GST
    const shippingCost = subtotal > 999 ? 0 : 99; // Free shipping above ₹999
    const discount = cart.discount || 0;
    const totalAmount = subtotal + taxAmount + shippingCost - discount;

    // Create order
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      totalAmount,
      taxAmount,
      shippingCost,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      discount,
      coupon: cart.coupon,
      notes,
      statusHistory: [{ status: 'processing', note: 'Order placed successfully' }],
    });

    // Decrement product stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Increment coupon usage
    if (cart.coupon) {
      await Coupon.findByIdAndUpdate(cart.coupon, {
        $inc: { usedCount: 1 },
      });
    }

    // Clear cart
    await Cart.findOneAndDelete({ user: req.user.id });

    // Send order confirmation email (non-blocking)
    try {
      await sendEmail({
        email: req.user.email,
        subject: `Order Confirmed - ${order.orderNumber}`,
        html: getOrderConfirmationHTML(order, req.user.firstName),
      });
    } catch (emailError) {
      console.error('Order confirmation email failed:', emailError.message);
    }

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my orders
// @route   GET /api/orders
exports.getMyOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const total = await Order.countDocuments({ user: req.user.id });
    const orders = await Order.find({ user: req.user.id })
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      'user',
      'firstName lastName email'
    );

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    // Users can only see their own orders (unless admin)
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to view this order', 403));
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (order.user.toString() !== req.user.id) {
      return next(new AppError('Not authorized', 403));
    }

    if (!['processing', 'confirmed'].includes(order.orderStatus)) {
      return next(new AppError('Order cannot be cancelled at this stage', 400));
    }

    order.orderStatus = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      note: 'Cancelled by customer',
    });

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    await order.save();

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
exports.getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.orderStatus = req.query.status;
    if (req.query.payment) filter.paymentStatus = req.query.payment;

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('user', 'firstName lastName email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, trackingNumber } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    order.orderStatus = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;

    // Update payment status when delivered
    if (status === 'delivered' && order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
    }

    order.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`,
    });

    await order.save();

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

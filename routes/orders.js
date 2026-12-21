const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Settings = require("../models/Settings");
const { protect, adminOnly } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();
const statuses = ["pending", "shipped", "delivered", "cancelled"];

// POST /api/orders  (create an order)
router.post(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const { items, shippingAddress } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ message: "Your bag is empty" });

    const orderItems = [];
    let total = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: "Invalid quantity" });
      }
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ message: "A product is no longer available" });
      if (product.stock < quantity) {
        return res.status(400).json({ message: `Not enough stock for ${product.name}` });
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price, // the price comes from the database, never from the browser
        image: product.image,
        size: item.size,
        quantity,
      });
      total += product.price * quantity;
    }

    const settings = await Settings.getSingle();
    const deliveryFee = settings.deliveryFee;

    // Everything is valid: now reduce the stock
    for (const it of orderItems) {
      await Product.findByIdAndUpdate(it.product, { $inc: { stock: -it.quantity } });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      deliveryFee,
      total: total + deliveryFee,
      shippingAddress,
    });
    res.status(201).json(order);
  })
);

// GET /api/orders/mine  (my orders)
router.get(
  "/mine",
  protect,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  })
);

// GET /api/orders/stats  (admin dashboard numbers)
router.get(
  "/stats",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const notCancelled = { $match: { status: { $ne: "cancelled" } } };
    const [totalOrders, pendingOrders, products, users, revenueAgg, bestSellers] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: "pending" }),
      Product.countDocuments(),
      User.countDocuments(),
      Order.aggregate([notCancelled, { $group: { _id: null, total: { $sum: "$total" } } }]),
      Order.aggregate([
        notCancelled,
        { $unwind: "$items" },
        { $group: { _id: "$items.name", sold: { $sum: "$items.quantity" } } },
        { $sort: { sold: -1 } },
        { $limit: 5 },
      ]),
    ]);
    res.json({
      totalOrders,
      pendingOrders,
      products,
      users,
      revenue: revenueAgg[0] ? revenueAgg[0].total : 0,
      bestSellers,
    });
  })
);

// GET /api/orders  (admin: all orders)
router.get(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    res.json(orders);
  })
);

// PUT /api/orders/:id/status  (admin)
router.put(
  "/:id/status",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!statuses.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status === "cancelled") {
      return res.status(400).json({ message: "A cancelled order cannot be changed" });
    }
    if (status === "cancelled") {
      // Put the pieces back in stock
      for (const it of order.items) {
        await Product.findByIdAndUpdate(it.product, { $inc: { stock: it.quantity } });
      }
    }
    order.status = status;
    await order.save();
    res.json(order);
  })
);

module.exports = router;
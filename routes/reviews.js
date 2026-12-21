const express = require("express");
const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { protect } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();

const updateRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const ratings = reviews.map((r) => Number(r.rating)).filter((n) => Number.isFinite(n));
  const count = ratings.length;
  const average = count ? ratings.reduce((sum, n) => sum + n, 0) / count : 0;
  await Product.findByIdAndUpdate(productId, {
    ratingAverage: Math.round(average * 10) / 10,
    ratingCount: count,
  });
};
router.get(
  "/product/:productId",
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name")
      .sort({ createdAt: -1 });
    res.json(reviews);
  })
);

router.post(
  "/product/:productId",
  protect,
  asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;
    const productId = req.params.productId;
    const stars = Number(rating);
    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const bought = await Order.exists({
      user: req.user._id,
      "items.product": productId,
      status: { $ne: "cancelled" },
    });
    if (!bought) {
      return res.status(403).json({ message: "You can review a piece after ordering it" });
    }

    await Review.findOneAndUpdate(
      { user: req.user._id, product: productId },
      { rating: stars, comment },
      { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true }
    );
    await updateRating(productId);
    res.status(201).json({ message: "Review saved" });
  })
);

module.exports = router;
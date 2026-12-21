const express = require("express");
const User = require("../models/User");
require("../models/Product"); // makes sure the Product model is loaded before populate()
const { protect } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();

// GET /api/wishlist  (full products)
router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json(user.wishlist);
  })
);

// POST /api/wishlist/:productId  (add if absent, remove if present)
router.post(
  "/:productId",
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    const id = req.params.productId;
    const exists = user.wishlist.some((p) => p.toString() === id);
    if (exists) user.wishlist = user.wishlist.filter((p) => p.toString() !== id);
    else user.wishlist.push(id);
    await user.save();
    res.json(user.wishlist);
  })
);

module.exports = router;
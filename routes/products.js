const express = require("express");
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();

const allowedFields = ["name", "description", "price", "category", "subcategory", "image", "images", "sizes", "stock", "featured"];
// Keep only the fields an admin is allowed to set
const pickFields = (body) =>
  Object.fromEntries(allowedFields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const sortOptions = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  rating: { ratingAverage: -1 },
};

// GET /api/products?category=women&subcategory=dresses-skirts&q=dress&sort=price-asc&maxPrice=100
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { category, subcategory, q, sort, maxPrice, featured } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (featured === "true") filter.featured = true;
    if (maxPrice) filter.price = { $lte: Number(maxPrice) };
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape special characters
      filter.name = { $regex: safe, $options: "i" };
    }
    const products = await Product.find(filter).sort(sortOptions[sort] || sortOptions.newest);
    res.json(products);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  })
);

router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = await Product.create(pickFields(req.body));
    res.status(201).json(product);
  })
);

router.put(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, pickFields(req.body), {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  })
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  })
);

module.exports = router;
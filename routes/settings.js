const express = require("express");
const Settings = require("../models/Settings");
const { protect, adminOnly } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();

const publicData = (s) => ({
  announcement: s.announcement,
  deliveryFee: s.deliveryFee,
  heroImage: s.heroImage,
});

// GET /api/settings  (everyone: the website needs these values)
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const settings = await Settings.getSingle();
    res.json(publicData(settings));
  })
);

// PUT /api/settings  (admin only)
router.put(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { announcement, deliveryFee, heroImage } = req.body;
    const settings = await Settings.getSingle();

    if (announcement !== undefined) {
      const text = String(announcement).trim();
      if (!text) return res.status(400).json({ message: "The sentence at the top cannot be empty" });
      if (text.length > 160) return res.status(400).json({ message: "The sentence at the top is too long (160 characters maximum)" });
      settings.announcement = text;
    }

    if (deliveryFee !== undefined) {
      const fee = Number(deliveryFee);
      if (String(deliveryFee).trim() === "" || !Number.isFinite(fee) || fee < 0) {
        return res.status(400).json({ message: "The delivery price must be a number, zero or higher" });
      }
      settings.deliveryFee = fee;
    }

    if (heroImage !== undefined) settings.heroImage = String(heroImage);

    await settings.save();
    res.json(publicData(settings));
  })
);

module.exports = router;
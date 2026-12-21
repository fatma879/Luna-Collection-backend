const express = require("express");
const Image = require("../models/Image");
const { protect, adminOnly } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();
const MAX_BYTES = 5 * 1024 * 1024;

// POST /api/images  (admin: upload a photo)
router.post(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { data } = req.body;
    const match = typeof data === "string" && data.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!match) return res.status(400).json({ message: "Please choose a valid image (JPG, PNG or WebP)" });

    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > MAX_BYTES) return res.status(400).json({ message: "This image is too large (5 MB maximum)" });

    const image = await Image.create({ data: buffer, contentType: match[1] });
    res.status(201).json({ url: `/api/images/${image._id}` });
  })
);

// GET /api/images/:id  (everyone: show the photo)
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const image = await Image.findById(req.params.id);
    if (!image) return res.status(404).json({ message: "Image not found" });
    res.set("Content-Type", image.contentType);
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.send(image.data);
  })
);

module.exports = router;
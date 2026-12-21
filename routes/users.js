const express = require("express");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();

// GET /api/users  (admin: list everyone)
router.get(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });
    res.json(users);
  })
);

// PUT /api/users/:id/role  (admin: choose who can enter the dashboard)
router.put(
  "/:id/role",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) return res.status(400).json({ message: "Invalid access" });
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot change your own access" });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.role = role;
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  })
);

module.exports = router;
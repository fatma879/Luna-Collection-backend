const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errors");

const router = express.Router();

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const userData = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  wishlist: u.wishlist,
});

// POST /api/auth/register
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must have at least 6 characters" });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: "This email is already registered" });

    const user = await User.create({ name, email, password });
    res.status(201).json({ token: signToken(user._id), user: userData(user) });
  })
);

// POST /api/auth/login
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await user.comparePassword(password || ""))) {
      return res.status(401).json({ message: "Wrong email or password" });
    }
    res.json({ token: signToken(user._id), user: userData(user) });
  })
);

// GET /api/auth/me  (used by React to restore the session)
router.get("/me", protect, (req, res) => res.json(userData(req.user)));

module.exports = router;
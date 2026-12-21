const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Only logged-in users can pass
const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please log in first" });
  }
  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) return res.status(401).json({ message: "User no longer exists" });
    next();
  } catch (err) {
    console.log("AUTH ERROR:", err.message);
    res.status(401).json({ message: "Session expired, please log in again" });
  }
};

// Only admins can pass (always used after protect)
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403).json({ message: "Admins only" });
};

module.exports = { protect, adminOnly };
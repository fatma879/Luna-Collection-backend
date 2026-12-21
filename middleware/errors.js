const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
const errorHandler = (err, req, res, next) => {
  console.error("SERVER ERROR:", err.message);
  if (err.type === "entity.too.large") return res.status(413).json({ message: "This file is too large" });
  if (err.name === "CastError") return res.status(404).json({ message: "Not found" });
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  if (err.code === 11000) return res.status(400).json({ message: "This already exists" });
  res.status(500).json({ message: "Something went wrong" });
};

module.exports = { asyncHandler, errorHandler };
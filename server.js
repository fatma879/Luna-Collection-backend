require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path")
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");
const reviewRoutes = require("./routes/reviews");
const wishlistRoutes = require("./routes/wishlist");
const settingsRoutes = require("./routes/settings");
const imageRoutes = require("./routes/images");
const userRoutes = require("./routes/users");
const { errorHandler } = require("./middleware/errors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "8mb" })); // photos arrive as text, so the limit is higher

// Host React build artifacts
app.use(express.static(path.join(__dirname, '../client/build')));

// Frontend route fallback: all non-API requests return index.html
app.get('"/{*splat}"', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});
app.get("/", (req, res) => res.send("Luna Collection API is running"));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/users", userRoutes);

app.use(errorHandler); // must stay last

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
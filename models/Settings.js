const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    announcement: { type: String, default: "Free delivery over 150 TND ✦ Cash on delivery ✦ Easy returns" },
    deliveryFee: { type: Number, default: 8, min: 0 },
    heroImage: { type: String, default: "" },
  },
  { timestamps: true }
);

settingsSchema.statics.getSingle = function () {
  return this.findOneAndUpdate(
    { key: "main" },
    { $setOnInsert: { key: "main" } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

module.exports = mongoose.model("Settings", settingsSchema);
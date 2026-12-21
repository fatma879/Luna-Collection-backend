require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const map = {
  "Satin Slip Dress": "dresses-skirts",
  "Ribbed Knit Cardigan": "sweatshirts-sweaters",
  "Linen Wide-Leg Trousers": "jeans-pants",
  "Pleated Midi Skirt": "dresses-skirts",
  "Oversized Cotton Shirt": "tshirts-shirts",
  "Wool Blend Overcoat": "coats-vests",
  "Cloud Soft Hoodie": "sweatshirts-sweaters",
  "Little Bloom Dress": "dresses-skirts",
};

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const [name, subcategory] of Object.entries(map)) {
    await Product.updateOne({ name }, { subcategory });
  }
  console.log("Sub-categories added to the sample products");
  process.exit(0);
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
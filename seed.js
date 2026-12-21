require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const User = require("./models/User");


const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany();
  await Product.insertMany(products);

  const adminEmail = "admin@luna.com";
  if (!(await User.findOne({ email: adminEmail }))) {
    await User.create({ name: "Luna Admin", email: adminEmail, password: "Admin123!", role: "admin" });
  }
  console.log("Seed done: products added, admin = admin@luna.com / Admin123!");
  process.exit(0);
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
const mongoose = require("mongoose");

const Product = mongoose.model("Product", new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: String,
  brand: String,
  price: Number,
  category: String,
  image: String,
  description: String
}));

const User = mongoose.model("User", new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }   // stores the bcrypt hash only
}));

const Order = mongoose.model("Order", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ productId: Number, name: String, price: Number, qty: Number }],
  total: Number,
  shipping: { name: String, email: String, phone: String, address: String },
  createdAt: { type: Date, default: Date.now }
}));

module.exports = { Product, User, Order };
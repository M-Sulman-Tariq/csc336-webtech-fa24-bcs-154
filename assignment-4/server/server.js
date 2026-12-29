require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const { Product, User, Order } = require("./models");

const app = express();
app.use(express.json());

// ---------- Custom middleware 1: request logger ----------
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

// ---------- Custom middleware 2: auth check ----------
function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Login required" });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ---------- Products ----------
app.get("/api/products", async (req, res) => {
  const products = await Product.find().select("-_id -__v").sort("id");
  res.status(200).json(products);
});

app.get("/api/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid product id" });
  }
  const product = await Product.findOne({ id }).select("-_id -__v");
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.status(200).json(product);
});

// ---------- Auth ----------
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: "Name, email and a password of at least 6 characters are required" });
  }
  const cleanEmail = email.toLowerCase();
  if (await User.findOne({ email: cleanEmail })) {
    return res.status(409).json({ error: "Email is already registered" });
  }
  const hash = await bcrypt.hash(password, 10);
  await User.create({ name, email: cleanEmail, password: hash });
  res.status(201).json({ message: "Account created" });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "2h" });
  res.status(200).json({ token, name: user.name });
});

// ---------- Orders (protected) ----------
app.post("/api/orders", auth, async (req, res) => {
  const { items, shipping } = req.body || {};
  if (!Array.isArray(items) || items.length === 0 || !shipping) {
    return res.status(400).json({ error: "Cart items and shipping details are required" });
  }

  // prices are read from the database, never trusted from the browser
  const lines = [];
  let total = 0;
  for (const item of items) {
    const qty = Number(item.qty);
    const product = await Product.findOne({ id: Number(item.id) });
    if (!product || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ error: "Invalid item in cart" });
    }
    lines.push({ productId: product.id, name: product.name, price: product.price, qty });
    total += product.price * qty;
  }
  total = Math.round(total * 100) / 100;

  const order = await Order.create({ user: req.userId, items: lines, total, shipping });
  res.status(201).json({ message: "Order placed", orderId: order._id, total });
});

// ---------- Frontend files ----------
app.use(express.static(path.join(__dirname, "..", "frontend")));

// ---------- Error handler ----------
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: "Server error" });
});

// ---------- Start ----------
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log("Server running at http://localhost:" + port));
  })
  .catch(err => console.error("MongoDB connection failed:", err.message));
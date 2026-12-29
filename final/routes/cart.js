const express = require("express");
const Product = require("../models/Product");
const router = express.Router();

const Q = 7;            // max quantity of one product (N = 54)
const T = 5400;         // free shipping from this subtotal, in Rs. (N x 100)
const SHIPPING = 200;   // flat shipping fee, in Rs.

// GET /cart
router.get("/", async (req, res) => {
  const cart = req.session.cart || [];

  // ONE database query for every product in the cart
  const ids = cart.map(item => item.productId);
  const products = await Product.find({ _id: { $in: ids } });

  // keep only the cart lines whose product still exists
  const validCart = cart.filter(item =>
    products.some(p => p._id.toString() === item.productId)
  );

  // a product was deleted from the database: clean the cart, tell the user, reload
  if (validCart.length !== cart.length) {
    req.session.cart = validCart;
    req.flash("error", "An item in your cart is no longer available and was removed");
    return res.redirect("/cart");
  }

  const items = cart.map(item => {
    const product = products.find(p => p._id.toString() === item.productId);
    return { product, qty: item.qty, lineTotal: product.price * item.qty };
  });

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = items.length === 0 || subtotal >= T ? 0 : SHIPPING;
  const grandTotal = subtotal + shipping;
  const remaining = T - subtotal;

  res.render("cart", { title: "ShopFast - Cart", items, subtotal, shipping, grandTotal, remaining, T });
});

// POST /cart/add/:id
router.post("/add/:id", async (req, res) => {
  const back = req.get("Referer") || "/";
  const id = req.params.id;

  const product = /^[0-9a-fA-F]{24}$/.test(id) ? await Product.findById(id) : null;
  if (!product) {
    req.flash("error", "Product not found");
    return res.redirect(back);
  }
  if (product.stock <= 0) {
    req.flash("error", product.name + " is out of stock");
    return res.redirect(back);
  }

  const qty = req.body.qty === undefined ? 1 : Number(req.body.qty);
  if (!Number.isInteger(qty) || qty < 1) {
    req.flash("error", "Please enter a valid quantity");
    return res.redirect(back);
  }

  if (!req.session.cart) req.session.cart = [];
  const cart = req.session.cart;
  const existing = cart.find(item => item.productId === id);
  const current = existing ? existing.qty : 0;

  // never more than Q, and never more than the stock
  const limit = Math.min(Q, product.stock);
  if (current + qty > limit) {
    req.flash("error", "Limit reached: you can only have " + limit + " of " +
      product.name + " in your cart (max " + Q + " per product, " + product.stock + " in stock)");
    return res.redirect(back);
  }

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ productId: id, qty: qty });
  }

  req.flash("success", product.name + " added to cart");
  res.redirect(back);
});

// POST /cart/update/:id
router.post("/update/:id", async (req, res) => {
  const id = req.params.id;
  const cart = req.session.cart || [];
  const line = cart.find(item => item.productId === id);

  if (!line) {
    req.flash("error", "That item is not in your cart");
    return res.redirect("/cart");
  }

  const qty = Number(req.body.qty);
  if (!Number.isInteger(qty)) {
    req.flash("error", "Please enter a valid quantity");
    return res.redirect("/cart");
  }

  // 0 or less removes the item
  if (qty <= 0) {
    req.session.cart = cart.filter(item => item.productId !== id);
    req.flash("success", "Item removed from cart");
    return res.redirect("/cart");
  }

  const product = await Product.findById(id);
  if (!product) {
    req.session.cart = cart.filter(item => item.productId !== id);
    req.flash("error", "An item in your cart is no longer available and was removed");
    return res.redirect("/cart");
  }

  // same limits as Task 4: never more than Q or more than the stock
  const limit = Math.min(Q, product.stock);
  if (qty > limit) {
    req.flash("error", "Limit reached: you can only have " + limit + " of " +
      product.name + " in your cart (max " + Q + " per product, " + product.stock + " in stock)");
    return res.redirect("/cart");
  }

  line.qty = qty;
  req.flash("success", "Cart updated");
  res.redirect("/cart");
});

// POST /cart/remove/:id
router.post("/remove/:id", (req, res) => {
  const cart = req.session.cart || [];
  req.session.cart = cart.filter(item => item.productId !== req.params.id);
  req.flash("success", "Item removed from cart");
  res.redirect("/cart");
});

// POST /cart/clear
router.post("/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Cart cleared");
  res.redirect("/cart");
});

module.exports = router;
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

  // join each cart line with its product (lines with a missing product are skipped)
  const items = cart
    .map(item => {
      const product = products.find(p => p._id.toString() === item.productId);
      return product ? { product, qty: item.qty, lineTotal: product.price * item.qty } : null;
    })
    .filter(item => item !== null);

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = items.length === 0 || subtotal >= T ? 0 : SHIPPING;
  const grandTotal = subtotal + shipping;
  const remaining = T - subtotal;   // used for "Add Rs. X more for free shipping"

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

module.exports = router;
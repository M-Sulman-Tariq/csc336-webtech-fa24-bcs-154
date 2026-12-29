const express = require("express");
const Product = require("/models/Product");
const router = express.Router();

// Home page: all products from the database
router.get("/", async (req, res) => {
  const products = await Product.find();
  res.render("index", { products });
});

// Product page
router.get("/products/:id", async (req, res) => {
  const id = req.params.id;

  // a valid Mongo id is exactly 24 hex characters
  const product = /^[0-9a-fA-F]{24}$/.test(id) ? await Product.findById(id) : null;

  if (!product) {
    return res.status(404).render("404", { title: "Product not found", message: "Product not found" });
  }
  res.render("product", { product });
});

module.exports = router;
const express = require("express");
const router = express.Router();

// TEMPORARY sample data: replaced by database queries in Task 3
const sample = [
  { _id: "1", name: "Wireless Headphones", price: 4999, category: "audio",
    image: "p1.jpg", description: "Comfortable wireless headphones with clear sound.", stock: 10 }
];

router.get("/", (req, res) => {
  res.render("index", { products: sample });
});

router.get("/products/:id", (req, res) => {
  res.render("product", { product: sample[0] });
});

module.exports = router;
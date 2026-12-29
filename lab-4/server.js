const express = require("express");
const app = express();

const products = [
  { id: 1, name: "Wireless Headphones", price: 49.99 },
  { id: 2, name: "Running Shoes", price: 175.0 },
  { id: 3, name: "Smart Watch", price: 95.0 },
  { id: 4, name: "Sunglasses", price: 120.0 },
  { id: 5, name: "Backpack", price: 60.0 }
];

// the one API route
app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

// serve the HTML page from the public folder
app.use(express.static("public"));

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
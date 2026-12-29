require("dotenv").config();
const mongoose = require("mongoose");
const { Product } = require("./models");

const products = [
  { id: 1, name: "Wireless Headphones", brand: "ShopFast", price: 49.99, category: "audio", image: "p1.jpg",
    description: "Comfortable wireless headphones with clear sound and soft ear cushions. Up to 30 hours of playback." },
  { id: 2, name: "Free Flyknit Running Shoes", brand: "Nike", price: 175.0, category: "shoes", image: "p2.jpg",
    description: "Lightweight knit running shoes with a flexible sole for everyday training." },
  { id: 3, name: "Smart Watch", brand: "ShopFast", price: 5999.0, category: "wear", image: "p3.jpg",
    description: "A minimal smart watch with a round display and a soft silicone strap." },
  { id: 4, name: "New Wayfarer Sunglasses", brand: "Ray-Ban", price: 120.0, category: "wear", image: "p4.jpg",
    description: "Classic black polarised sunglasses with a timeless wayfarer frame." },
  { id: 5, name: "Product 5", brand: "Brand", price: 60.0, category: "audio", image: "p5.jpg",
    description: "Description for product 5." },
  { id: 6, name: "Product 6", brand: "Brand", price: 185.0, category: "shoes", image: "p6.jpg",
    description: "Description for product 6." },
  { id: 7, name: "Product 7", brand: "Brand", price: 75.0, category: "wear", image: "p7.jpg",
    description: "Description for product 7." },
  { id: 8, name: "Product 8", brand: "Brand", price: 140.0, category: "wear", image: "p8.jpg",
    description: "Description for product 8." }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("Seeded " + products.length + " products");
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
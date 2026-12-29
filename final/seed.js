require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

// P = 12 products (N = 54, so P = (54 mod 5) + 8)
const products = [
  { name: "Wireless Headphones", price: 4999, category: "audio", image: "p1.jpg",
    description: "Comfortable over-ear wireless headphones with soft cushions and up to 30 hours of playback." },
  { name: "Free Flyknit Running Shoes", price: 17500, category: "shoes", image: "p2.jpg",
    description: "Lightweight knit running shoes with a flexible sole for everyday training." },
  { name: "Smart Watch", price: 5999, category: "wear", image: "p3.jpg", stock: 3,
    description: "A minimal smart watch with a round display and a soft silicone strap." },
  { name: "New Wayfarer Sunglasses", price: 12000, category: "wear", image: "p4.jpg",
    description: "Classic black polarised sunglasses with a timeless wayfarer frame." },
  { name: "Bluetooth Earbuds", price: 2499, category: "audio", image: "p5.jpg",
    description: "Compact true wireless earbuds with a charging case and clear calls." },
  { name: "Casual Sneakers", price: 6500, category: "shoes", image: "p6.jpg",
    description: "Everyday sneakers with a cushioned insole and a durable rubber sole." },
  { name: "Cotton Hoodie", price: 3200, category: "wear", image: "p7.jpg",
    description: "Soft cotton hoodie with a front pocket, warm and easy to wear all year." },
  { name: "Baseball Cap", price: 1200, category: "wear", image: "p8.jpg",
    description: "Adjustable cotton cap with a curved brim and a simple embroidered logo." },
  { name: "Portable Speaker", price: 3800, category: "audio", image: "placeholder.svg",
    description: "Water-resistant Bluetooth speaker with deep bass and 12 hours of battery." },
  { name: "Trail Running Shoes", price: 8900, category: "shoes", image: "placeholder.svg",
    description: "Grippy trail shoes with a reinforced toe cap for rough ground." },
  { name: "Leather Wallet", price: 1800, category: "wear", image: "placeholder.svg",
    description: "Slim leather wallet with card slots and a coin pocket." },
  { name: "Wired Earphones", price: 999, category: "audio", image: "placeholder.svg", stock: 0,
    description: "Simple in-ear wired earphones with a built-in microphone." }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("Seeded " + products.length + " products");
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
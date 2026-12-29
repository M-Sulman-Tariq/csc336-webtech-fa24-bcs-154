# Final Lab Exam

**Name:** YOUR NAME
**Roll number:** FA24-BCS-154
**N** = 54 | **P** = 12 | **Q** = 7 | **T** = Rs. 5400

## How to run
Environment variables (in `.env`, copy `.env.example`):
- `MONGO_URI`: MongoDB connection string (for example `mongodb://127.0.0.1:27017/shopfast_final`)
- `SESSION_SECRET`: any long random text
- `PORT`: optional, defaults to 3000Open http://localhost:3000

## Routes
- `GET /` : home page, products from the database
- `GET /products/:id` : product page (404 page for invalid or missing id)
- `GET /cart` : cart page with subtotal, shipping and total
- `POST /cart/add/:id` : add a product (checks stock and the limit Q)
- `POST /cart/update/:id` : change a quantity (0 or less removes the item)
- `POST /cart/remove/:id` : remove one item
- `POST /cart/clear` : empty the cart
- Any other URL : styled 404 page; errors : generic 500 page

## Files changed
- `app.js`, `seed.js`, `package.json`, `.env.example`, `.gitignore`
- `models/Product.js`
- `routes/shop.js`, `routes/cart.js`
- `middleware/locals.js`, `middleware/requestLogger.js`
- `views/index.ejs`, `product.ejs`, `cart.ejs`, `404.ejs`, `500.ejs`
- `views/partials/header.ejs`, `footer.ejs`
- `public/style.css` and images (moved from the baseline, unchanged)

## AI tools used
Claude
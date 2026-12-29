require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(require("./middleware/requestLogger"));   // logs every request
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));   // reads HTML form data into req.body

// server-side session: the cart lives here, not in the browser
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 1000          // 1 hour
  }
}));
app.use(flash());
app.use(require("./middleware/locals"));           // cartCount + flash for every view

app.use("/", require("./routes/shop"));
app.use("/cart", require("./routes/cart"));

// catch-all 404 for unknown URLs
app.use((req, res) => {
  res.status(404).render("404", { title: "Page not found", message: "Page not found" });
});

// error-handling middleware (4 parameters), registered last
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("500");
});

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log("Server running at http://localhost:" + PORT));
  })
  .catch(err => {
    console.error("Could not connect to MongoDB. Check MONGO_URI in .env. " + err.message);
    process.exit(1);
  });
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

app.use("/", require("./routes/shop"));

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
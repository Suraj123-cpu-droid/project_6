import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
dotenv.config();

const app = express();

// Handle __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public"))); // For serving images and static files

// Set view engine to EJS
app.set("view engine", "ejs");

// Connect MongoDB
mongoose
  .connect( process.env.MONGODB_URI )
    
  .then(() => console.log("MongoDB Connected..!"))
  .catch((err) => console.error("MongoDB Connection Error:", err));

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
});

const User = mongoose.model("User", userSchema);

// Routes

// Login Page
app.get("/", (req, res) => {
  res.render("login", { error: null });
});

// Register Page
app.get("/register", (req, res) => {
  res.render("register", { error: null });
});

// Handle Registration
app.post("/register", async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.render("register", { error: "Passwords do not match!" });
  }

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.render("register", { error: "User already exists!" });
    }

    await User.create({ name, email, password });
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.render("register", { error: "Error creating user!" });
  }
});

// Handle Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.render("login", { error: "Invalid email or password!" });
    }

    // Instead of sending plain text, render dashboard page
    res.render("dashboard", { name: user.name });

  } catch (err) {
    console.error(err);
    res.render("login", { error: "Something went wrong!" });
  }
});

// Start Server
const port = 4000;
app.listen(port, () =>
  console.log(`Server is running on http://localhost:${port}`)
);

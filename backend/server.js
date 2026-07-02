const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const bcrypt = require("bcrypt");
const path = require("path"); // 👈 Added path module

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// SQLite DB - Forces it to always stay in the exact folder where server.js lives
const dbPath = path.join(__dirname, "database.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("Database connection error:", err.message);
  else console.log(`Connected to SQLite database at: ${dbPath}`);
});

// Create table directly without serialize
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    email TEXT UNIQUE,
    password TEXT
  )
`, (err) => {
  if (err) console.error("Table creation error:", err.message);
  else console.log("Users table verified/created successfully.");
});

// Home route
app.get("/", (req, res) => {
  res.send("Site launched");
});

// REGISTER
app.post("/register", (req, res) => {
  const { first_name, email, password } = req.body;

  console.log("REGISTER BODY RECEIVED:", req.body); 

  if (!first_name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(
    "INSERT INTO users (first_name, email, password) VALUES (?, ?, ?)",
    [first_name, email, hashedPassword],
    function (err) {
      if (err) {
        console.error("DB INSERT ERROR:", err.message); 

        if (err.message.includes("UNIQUE")) {
          return res.status(400).json({ message: "Email already exists" });
        }

        return res.status(500).json({ message: "Registration failed" });
      }

      console.log(`SUCCESS: User inserted with row ID: ${this.lastID}`);
      res.json({ message: "User registered!" });
    }
  );
});

// LOGIN
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE email = ?",
    [email],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(401).json({ message: "Invalid login" });
      }

      const isValid = bcrypt.compareSync(password, user.password);

      if (!isValid) {
        return res.status(401).json({ message: "Invalid login" });
      }

      res.json({ message: "Login successful", user });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
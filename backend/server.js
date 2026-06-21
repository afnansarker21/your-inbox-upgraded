const express = require("express");
const { Pool } = require('pg');
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  pool.query(`
    CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        first_name TEXT,
        email TEXT UNIQUE,
        password TEXT
    );
    `).then(() => {
        console.log("Users table ready");
    }).catch(err => {
        console.error(err);
    });


    app.get("/", (req, res) => {
        res.send("Site launched");
    });


  app.post("/register", async (req, res) => {
    const { first_name, email, password } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            "INSERT INTO users (first_name, email, password) VALUES ($1, $2, $3)",
            [first_name, email, hashedPassword]
        );

        res.json({ message: "User registered successfully!" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    console.log("DEBUG - CURRENT DATABASE URL IS:", process.env.DATABASE_URL);
    
    try {
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        const user = result.rows[0];

        if (user) {
            const match = await bcrypt.compare(password, user.password);

            if (match) {
                res.json({ 
                    message: "Login successful!", 
                    firstName: user.first_name 
                });
            } else {
                res.status(401).json({ error: "Invalid password" });
            }
        } else {
            res.status(401).json({ error: "User not found" });
        }

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});




app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;

//hi 
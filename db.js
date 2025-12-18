require("dotenv").config();
const mysql = require("mysql2");

// In cloud (Planetscale), we must use SSL. Locally, we usually don't.
const isProd = process.env.DB_SSL === "true";

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  ...(isProd ? { ssl: { rejectUnauthorized: true } } : {})
});

db.connect((err) => {
  if (err) console.error("❌ Database connection failed:", err);
  else console.log("✅ Connected to MySQL Database");
});

module.exports = db;

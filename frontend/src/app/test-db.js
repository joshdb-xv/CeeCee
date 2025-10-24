// test-db.js
import { pool } from "./src/lib/db.js";

async function testConnection() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("✅ Database connected successfully!");
    console.log("Current time from DB:", result.rows[0].now);
    await pool.end();
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
  }
}

testConnection();

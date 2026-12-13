import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DB_URL,
});

pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});

console.log("=== DATABASE ENV CHECK ===");
console.log("DB_URL tersedia:", Boolean(process.env.DB_URL));

if (process.env.DB_URL) {
  try {
    const dbUrl = new URL(process.env.DB_URL);
    console.log("Database host:", dbUrl.hostname);
    console.log("Database name:", dbUrl.pathname);
  } catch {
    console.log("DB_URL memiliki format yang tidak valid");
  }
}

export default pool;

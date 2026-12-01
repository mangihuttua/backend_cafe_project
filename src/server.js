import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/database.js";
import menuRoutes from "./routers/menuRoutes.js";
import orderRoutes from "./routers/orderRoutes.js";
import authRoutes from "./routers/authRoutes.js";
import adminRoutes from "./routers/adminRoutes.js";
import { connectRedis } from "./config/redis.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);


// test database connection
pool.query("SELECT NOW()")
  .then((result) => {
    console.log("Database berhasil terhubung");
    console.log("Database time:", result.rows[0]);
  })
  .catch((error) => {
    console.error("Database connection gagal:", error);
  });

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Cafe Delight API is running"
  });
});


const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Menghubungkan Redis
  await connectRedis();

  // Menjalankan Express
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
};

startServer();

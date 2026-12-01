import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

// Menangani error Redis
redisClient.on("error", (error) => {
  console.error("Redis Error:", error);
});

// Informasi ketika Redis terhubung
redisClient.on("connect", () => {
  console.log("Menghubungkan ke Redis...");
});

redisClient.on("ready", () => {
  console.log("Redis berhasil terhubung");
});

// Fungsi koneksi Redis
export const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
  } catch (error) {
    console.error("Koneksi Redis gagal:", error);
  }
};

export default redisClient;

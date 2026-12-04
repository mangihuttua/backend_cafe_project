
import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://127.0.0.1:6379",

  // Mencoba menghubungkan kembali jika Redis terputus
  socket: {
    reconnectStrategy: (retries) => {
      const delay = Math.min(retries * 1000, 5000);

      console.log(`Redis mencoba reconnect dalam ${delay} ms`);

      return delay;
    },
  },
});

// Menangani error Redis
redisClient.on("error", (error) => {
  console.error("Redis Error:", error.message);
});


redisClient.on("connect", () => {
  console.log("Menghubungkan ke Redis...");
});

redisClient.on("ready", () => {
  console.log("Redis berhasil terhubung");
});

redisClient.on("reconnecting", () => {
  console.log("Redis mencoba menghubungkan kembali...");
});

redisClient.on("end", () => {
  console.log("Koneksi Redis terputus");
});

// Fungsi koneksi Redis
export const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
  } catch (error) {
    console.error("Koneksi Redis gagal:", error.message);
  }
};

// Mengambil cache
export const safeRedisGet = async (key) => {
  try {
    if (!redisClient.isReady) return null;

    return await redisClient.get(key);
  } catch (error) {
    console.error("Redis GET gagal:", error.message);
    return null;
  }
};

// Menyimpan cache
export const safeRedisSet = async (key, ttl, value) => {
  try {
    if (!redisClient.isReady) return false;

    await redisClient.setEx(key, ttl, value);
    return true;
  } catch (error) {
    console.error("Redis SET gagal:", error.message);
    return false;
  }
};

// Menghapus cache
export const safeRedisDel = async (keys) => {
  try {
    if (!redisClient.isReady) return false;

    if (!keys || keys.length === 0) return true;

    await redisClient.del(keys);
    return true;
  } catch (error) {
    console.error("Redis DELETE gagal:", error.message);
    return false;
  }
};

export default redisClient;

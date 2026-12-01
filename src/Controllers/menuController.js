import pool from "../config/database.js";
import redisClient from "../config/redis.js";

// Menghapus cache daftar menu dan detail menu
export const invalidateMenuCache = async (id = null) => {
  await redisClient.del("menu:all");

  if (id !== null) {
    await redisClient.del(`menu:${id}`);
  }
};

// GET semua menu dengan Redis Cache
export const getMenus = async (req, res) => {
  try {
    const cacheKey = "menu:all";

    // 1. Periksa apakah data tersedia di Redis
    const cachedMenus = await redisClient.get(cacheKey);

    if (cachedMenus) {
      console.log("Cache HIT: Mengambil menu dari Redis");

      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        data: JSON.parse(cachedMenus),
      });
    }

    // 2. Jika tidak ada, ambil dari PostgreSQL
    console.log("Cache MISS: Mengambil menu dari PostgreSQL");

    const result = await pool.query(
      "SELECT * FROM menu_items ORDER BY id ASC"
    );

    // 3. Simpan data ke Redis selama 60 detik
    await redisClient.setEx(
      cacheKey,
      60,
      JSON.stringify(result.rows)
    );

    // 4. Kirim data ke frontend
    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Error mengambil menu:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data menu",
    });
  }
};



// GET menu berdasarkan ID dengan Redis Cache
export const getMenuById = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `menu:${id}`;

    // 1. Periksa Redis
    const cachedMenu = await redisClient.get(cacheKey);

    if (cachedMenu) {
      console.log(`Cache HIT: Menu ${id} dari Redis`);

      res.set("X-Cache", "HIT");

      return res.status(200).json({
        success: true,
        data: JSON.parse(cachedMenu),
      });
    }

    // 2. Ambil dari PostgreSQL jika cache kosong
    console.log(`Cache MISS: Menu ${id} dari PostgreSQL`);

    const result = await pool.query(
      "SELECT * FROM menu_items WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    // 3. Simpan ke Redis selama 60 detik
    await redisClient.setEx(
      cacheKey,
      60,
      JSON.stringify(result.rows[0])
    );

    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
    console.error("Error mengambil detail menu:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil detail menu",
    });
  }
};


// CREATE MENU
export const createMenu = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      category,
    } = req.body || {};

    const parsedPrice = Number(price);

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      price === undefined ||
      price === "" ||
      !Number.isSafeInteger(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Nama menu, kategori, dan harga harus valid",
      });
    }

    const imageName = req.file?.filename || null;

    const result = await pool.query(
      `INSERT INTO menu_items
       (title, description, price, category, image)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        title.trim(),
        description || "",
        parsedPrice,
        category.trim(),
        imageName,
      ]
    );
      await invalidateMenuCache();


    return res.status(201).json({
      success: true,
      message: "Menu berhasil ditambahkan",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error menambahkan menu:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal menambahkan menu",
    });
  }
};


// UPDATE menu

export const updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, category } = req.body || {};
    const parsedPrice = Number(price);

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      price === undefined ||
      price === "" ||
      !Number.isSafeInteger(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Nama menu, kategori, dan harga harus valid",
      });
    }

    // Cari gambar menu yang tersimpan saat ini.
    const existing = await pool.query(
      "SELECT image FROM menu_items WHERE id = $1",
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    // Jika ada gambar baru, gunakan nama file baru.
    // Jika tidak, pertahankan gambar lama.
    const imageName =
      req.file?.filename ?? existing.rows[0].image;

    const result = await pool.query(
      `UPDATE menu_items
       SET title = $1,
           description = $2,
           price = $3,
           category = $4,
           image = $5
       WHERE id = $6
       RETURNING *`,
      [
        title.trim(),
        description || "",
        parsedPrice,
        category.trim(),
        imageName,
        id,
      ]
    );
    await invalidateMenuCache();

    return res.status(200).json({
      success: true,
      message: "Menu berhasil diperbarui",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error update menu:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui menu",
    });
  }
};


// DELETE menu
export const deleteMenu = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM menu_items WHERE id = $1 RETURNING *",
      [id]
    );
    await invalidateMenuCache(id);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Menu tidak ditemukan",
      });
    }

    res.status(200).json({
      success: true,
      message: "Menu berhasil dihapus",
    });

  } catch (error) {
    console.error("Error menghapus menu:", error);

    res.status(500).json({
      success: false,
      message: "Gagal menghapus menu",
    });
  }
};

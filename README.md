# Cafe Delight Backend

Backend Cafe Delight adalah REST API yang dibangun dengan Node.js dan Express.js. API ini menangani autentikasi pengguna, pengelolaan menu, pemrosesan pesanan, cache Redis, dashboard admin, dan laporan penjualan.

## Teknologi

- Node.js
- Express.js
- PostgreSQL
- Redis
- JSON Web Token (JWT)
- bcrypt
- Multer
- CORS
- dotenv

## Fitur Backend

### Autentikasi dan Otorisasi

- Registrasi pengguna baru dengan role `user`.
- Validasi nama, email, dan password.
- Pemeriksaan email agar tidak digunakan oleh lebih dari satu akun.
- Password disimpan dalam bentuk hash bcrypt.
- Login dengan verifikasi email dan password.
- Pembuatan token JWT dengan masa berlaku satu jam.
- Middleware autentikasi untuk memverifikasi Bearer token.
- Middleware otorisasi untuk membatasi endpoint tertentu hanya bagi admin.
- Endpoint untuk memeriksa apakah token masih valid.

### Pengelolaan Menu

- Menampilkan seluruh menu.
- Menampilkan detail menu berdasarkan ID.
- Menambah menu beserta gambar.
- Memperbarui data dan gambar menu.
- Menghapus menu.
- Validasi nama, kategori, harga, dan format gambar.
- Membatasi ukuran gambar.
- Membatasi format gambar.

### Pemrosesan Pesanan

- Membuat pesanan Dine In atau Take Away.
- Validasi nama pelanggan, nomor telepon, tipe pesanan, dan item pesanan.
- Menyimpan nomor meja untuk pesanan Dine In.
- Mendukung catatan tambahan dari pelanggan.
- Mengambil harga menu langsung dari PostgreSQL saat pesanan dibuat.
- Menghitung total harga di server.
- Menyimpan pesanan dan seluruh item pesanan dalam satu transaksi       PostgreSQL.
- Rollback seluruh transaksi jika terjadi kegagalan.
- Menampilkan seluruh pesanan untuk admin.
- Menampilkan detail pesanan beserta nama, jumlah, dan harga item.
- Memperbarui status pesanan.

### Cache Redis

- Cache daftar menu 
- Cache detail menu
- Penghapusan cache menu setelah menu ditambah, diubah, atau dihapus.
- Fallback ke PostgreSQL jika Redis tidak aktif atau cache tidak tersedia.
- Mengurangi beban query database untuk permintaan data menu berulang.

## Struktur Backend

```text
backend/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── redis.js
│   ├── Controllers/
│   │   ├── authController.js
│   │   ├── menuController.js
│   │   ├── orderController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── uploadMenuImages.js
│   ├── routers/
│   │   ├── authRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── orderRoutes.js
│   │   └── adminRoutes.js
│   └── server.js
├── .env
└── package.json
```

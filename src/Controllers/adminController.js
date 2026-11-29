
import pool from "../config/database.js";

export const getDashboardStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM menu_items)::int AS total_menu,

        (SELECT COUNT(*) FROM orders)::int AS total_orders,

        (
          SELECT COALESCE(SUM(total_price), 0)
          FROM orders
          WHERE status = 'Completed'
        ) AS total_revenue,

        (
          SELECT COUNT(*)
          FROM users
          WHERE role = 'user'
        )::int AS total_users
    `);

    res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil statistik dashboard",
    });
  }
};


// GET DAILY REVENUE - 7 HARI TERAKHIR
export const getDailyRevenue = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(days.date, 'YYYY-MM-DD') AS date,
        COALESCE(SUM(orders.total_price), 0)::bigint AS revenue,
        COUNT(orders.id)::int AS total_orders
      FROM generate_series(
        CURRENT_DATE - INTERVAL '6 days',
        CURRENT_DATE,
        INTERVAL '1 day'
      ) AS days(date)
      LEFT JOIN orders
        ON orders.created_at >= days.date
        AND orders.created_at < days.date + INTERVAL '1 day'
        AND orders.status = 'Completed'
      GROUP BY days.date
      ORDER BY days.date ASC
    `);

    res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Daily revenue error:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data pendapatan harian",
    });
  }
};


// GET MONTHLY REVENUE - 12 BULAN TERAKHIR
export const getMonthlyRevenue = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        TO_CHAR(months.month, 'YYYY-MM') AS month,
        COALESCE(SUM(orders.total_price), 0)::bigint AS revenue,
        COUNT(orders.id)::int AS total_orders
      FROM generate_series(
        DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '11 months',
        DATE_TRUNC('month', CURRENT_DATE),
        INTERVAL '1 month'
      ) AS months(month)
      LEFT JOIN orders
        ON orders.created_at >= months.month
        AND orders.created_at < months.month + INTERVAL '1 month'
        AND orders.status = 'Completed'
      GROUP BY months.month
      ORDER BY months.month ASC
    `);

    res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Monthly revenue error:", error);

    res.status(500).json({
      success: false,
      message: "Gagal mengambil data pendapatan bulanan",
    });
  }
};

// GET SALES REPORT
export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const status = req.query.status || "all";

    // Validasi tanggal
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !datePattern.test(startDate || "") ||
      !datePattern.test(endDate || "") ||
      Number.isNaN(Date.parse(startDate)) ||
      Number.isNaN(Date.parse(endDate)) ||
      startDate > endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Tanggal mulai atau tanggal akhir tidak valid.",
      });
    }

    // Validasi status
    const allowedStatuses = [
      "all",
      "Pending",
      "Processing",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status pesanan tidak valid.",
      });
    }

    // Mengambil daftar transaksi
    const ordersQuery = await pool.query(
      `SELECT
        id,
        customer_name,
        phone,
        order_type,
        table_number,
        total_price,
        status,
        created_at
      FROM orders
      WHERE created_at >= $1::date
        AND created_at < ($2::date + INTERVAL '1 day')
        AND ($3 = 'all' OR status = $3)
      ORDER BY created_at DESC`,
      [startDate, endDate, status]
    );

    // Menghitung ringkasan laporan
    const summaryQuery = await pool.query(
      `SELECT
        COUNT(*) AS total_orders,
        COUNT(*) FILTER (WHERE status = 'Completed') AS completed_orders,
        COALESCE(
          SUM(total_price) FILTER (WHERE status = 'Completed'),
          0
        ) AS total_revenue
      FROM orders
      WHERE created_at >= $1::date
        AND created_at < ($2::date + INTERVAL '1 day')
        AND ($3 = 'all' OR status = $3)`,
      [startDate, endDate, status]
    );

    const summary = summaryQuery.rows[0];

    return res.status(200).json({
      success: true,
      message: "Laporan penjualan berhasil diambil.",
      data: {
        summary: {
          total_orders: Number(summary.total_orders),
          completed_orders: Number(summary.completed_orders),
          total_revenue: Number(summary.total_revenue),
        },
        orders: ordersQuery.rows,
      },
    });
  } catch (error) {
    console.error("Get Sales Report Error:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal mengambil laporan penjualan.",
    });
  }
};

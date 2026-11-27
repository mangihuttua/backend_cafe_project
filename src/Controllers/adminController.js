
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


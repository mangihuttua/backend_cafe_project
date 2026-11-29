import express from "express";

import {
  getDashboardStats,
  getDailyRevenue,
  getMonthlyRevenue,
  getSalesReport,
} from "../Controllers/adminController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Middleware untuk seluruh route admin
router.use(authenticateToken, authorizeRole("admin"));

// Dashboard Statistics
router.get("/dashboard", getDashboardStats);

// Analytics
router.get("/analytics/daily", getDailyRevenue);
router.get("/analytics/monthly", getMonthlyRevenue);

// Sales Report
router.get("/reports/sales", getSalesReport);

export default router;

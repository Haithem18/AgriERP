import express from "express";
import {
  getAllHistory,
  getHistoryById,
  createHistory,
  deleteHistory,
  clearHistory,
  getDailyStock,
  getStockByDate
} from "./stockHistory.controller.js";

const router = express.Router();

// =========================
// DAILY ROUTES (FIXED ORDER)
// =========================
router.get("/daily-stock", getDailyStock);
router.get("/daily-stock/:date", getStockByDate);

// =========================
// CRUD
// =========================
router.get("/", getAllHistory);
router.post("/", createHistory);
router.delete("/", clearHistory);

// IMPORTANT: must stay last
router.get("/:id", getHistoryById);
router.delete("/:id", deleteHistory);

export default router;

import express from "express";
import * as controller from "./stock.controller.js";
import Stock from "./stock.model.js";

const router = express.Router();

// =====================
// CREATE
// =====================
router.post("/", controller.createStock);

// =====================
// GET ALL
// =====================
router.get("/", controller.getStock);

// =====================
// CRITICAL STOCK (MUST BE BEFORE /:id)
// =====================
router.get("/critical", async (req, res) => {
  try {
    const data = await Stock.find();

    const critical = data.filter((item) => {
      const q = Number(item.quantity);
      const m = Number(item.minThreshold ?? 10);
      return q === 0 || q <= m;
    });

    res.json(critical);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// =====================
// GET ONE
// =====================
router.get("/:id", controller.getStockById);

// =====================
// UPDATE
// =====================
router.put("/:id", controller.updateStock);

// =====================
// DELETE
// =====================
router.delete("/:id", controller.deleteStock);

export default router;

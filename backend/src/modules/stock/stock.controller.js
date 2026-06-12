import stockService from "./stock.service.js";
import StockHistory from "../stockHistory/stockHistory.model.js";

// =====================
// CREATE STOCK
// =====================
export const createStock = async (req, res) => {
  try {
    const stock = await stockService.createStock(req.body);

    await StockHistory.create({
      productId: stock._id,
      productName: stock.productName,
      type: "CREATE",
      oldQty: 0,
      newQty: stock.quantity,
      changeQty: stock.quantity,
      reason: "New stock created",
      user: "Admin",
    });

    const io = req.app.get("io");
    if (io) io.emit("stockCreated", stock);

    res.status(201).json(stock);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =====================
// GET ALL STOCK
// =====================
export const getStock = async (req, res) => {
  try {
    const data = await stockService.getAllStock();
    res.json(Array.isArray(data) ? data : []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =====================
// DELETE STOCK
// =====================
export const deleteStock = async (req, res) => {
  try {
    const oldStock = await stockService.getStockById(req.params.id);

    await stockService.deleteStock(req.params.id);

    if (oldStock) {
      await StockHistory.create({
        productId: oldStock._id,
        productName: oldStock.productName,
        type: "DELETE",
        oldQty: oldStock.quantity,
        newQty: 0,
        changeQty: -oldStock.quantity,
        reason: "Stock deleted",
        user: "Admin",
      });
    }

    const io = req.app.get("io");
    if (io) io.emit("stockDeleted", req.params.id);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =====================
// UPDATE STOCK
// =====================
export const updateStock = async (req, res) => {
  try {
    console.log("🔥 UPDATE CONTROLLER IS RUNNING");

    const oldStock = await stockService.getStockById(req.params.id);

    if (!oldStock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    const oldQty = oldStock.quantity || 0;

    const updatedStock = await stockService.updateStock(
      req.params.id,
      req.body
    );

    if (!updatedStock) {
      return res.status(404).json({ message: "Stock not found after update" });
    }

    try {
      await StockHistory.create({
        productId: updatedStock._id,
        productName: updatedStock.productName,
        type: "UPDATE",
        oldQty: oldQty,
        newQty: updatedStock.quantity,
        changeQty: updatedStock.quantity - oldQty,
        reason: "Stock updated",
        user: "Admin",
      });
    } catch (historyErr) {
      console.log("History error:", historyErr.message);
    }

    const io = req.app.get("io");
    if (io) io.emit("stockUpdated", updatedStock);

    return res.json(updatedStock);
  } catch (err) {
    console.log("UPDATE ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

// =====================
// GET ONE STOCK
// =====================
export const getStockById = async (req, res) => {
  try {
    const stock = await stockService.getStockById(req.params.id);

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.json(stock);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =====================
// CRITICAL STOCK
// =====================
export const getCriticalStock = async (req, res) => {
  try {
    const data = await stockService.getCriticalStock();
    res.json(Array.isArray(data) ? data : []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

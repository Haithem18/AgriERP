import stockHistoryService from "./stockHistory.service.js";
import StockHistory from "./stockHistory.model.js";

// CREATE
export const createHistory = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ message: "Invalid data" });
    }

    const history = await stockHistoryService.createHistory(req.body);
    res.status(201).json(history);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ALL
export const getAllHistory = async (req, res) => {
  try {
    const data = await stockHistoryService.getAllHistory();
    res.json(Array.isArray(data) ? data : []);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ONE
export const getHistoryById = async (req, res) => {
  try {
    const item = await stockHistoryService.getHistoryById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "History not found" });
    }

    res.json(item);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE ONE
export const deleteHistory = async (req, res) => {
  try {
    await stockHistoryService.deleteHistory(req.params.id);
    res.json({ success: true });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CLEAR ALL
export const clearHistory = async (req, res) => {
  try {
    await stockHistoryService.clearHistory();
    res.json({ success: true });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// =========================
// DAILY STOCK
// =========================
export const getDailyStock = async (req, res) => {
  try {
    const data = await StockHistory.find();
    res.json(Array.isArray(data) ? data : []);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET BY DATE
export const getStockByDate = async (req, res) => {
  try {
    const { date } = req.params;

    const data = await StockHistory.findOne({ date });

    res.json(data || null);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

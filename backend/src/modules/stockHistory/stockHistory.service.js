import StockHistory from "./stockHistory.model.js";

// CREATE
const createHistory = (data) => StockHistory.create(data);

// GET ALL
const getAllHistory = () =>
  StockHistory.find().sort({ createdAt: -1 });

// GET BY ID
const getHistoryById = (id) =>
  StockHistory.findById(id);

// DELETE ONE
const deleteHistory = (id) =>
  StockHistory.findByIdAndDelete(id);

// CLEAR ALL
const clearHistory = () =>
  StockHistory.deleteMany({});

export default {
  createHistory,
  getAllHistory,
  getHistoryById,
  deleteHistory,
  clearHistory,
};

import Stock from "./stock.model.js";

// =====================
// CREATE STOCK
// =====================
const createStock = async (data) => {
  return await Stock.create(data);
};

// =====================
// GET ALL STOCK
// =====================
const getAllStock = async () => {
  return await Stock.find();
};

// =====================
// GET BY ID
// =====================
const getStockById = async (id) => {
  return await Stock.findById(id);
};

// =====================
// UPDATE STOCK
// =====================
const updateStock = async (id, data) => {
  return await Stock.findByIdAndUpdate(id, data, { new: true });
};

// =====================
// DELETE STOCK
// =====================
const deleteStock = async (id) => {
  return await Stock.findByIdAndDelete(id);
};

// =====================
// CRITICAL STOCK
// =====================
const getCriticalStock = async () => {
  const data = await Stock.find();

  return data.filter((item) => {
    const q = Number(item.quantity);
    const m = Number(item.minThreshold ?? 10);

    return q === 0 || q <= m;
  });
};

// =====================
// EXPORT DEFAULT
// =====================
export default {
  createStock,
  getAllStock,
  getStockById,
  updateStock,
  deleteStock,
  getCriticalStock,
};

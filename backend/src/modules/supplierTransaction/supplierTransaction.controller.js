import mongoose from "mongoose";
import SupplierTransaction from "./supplierTransaction.model.js";
import Stock from "../stock/stock.model.js";
import StockMovement from "../stockMovement/stockMovement.model.js";

// =====================================
// CREATE SUPPLIER PURCHASE (IN STOCK)
// =====================================
export const createTransaction = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let created = null;

    await session.withTransaction(async () => {
      const { supplierId, productId, quantity, price } = req.body;

      const qty = Number(quantity);
      const unitPrice = Number(price);

      if (!supplierId) throw new Error("Supplier required");
      if (!productId) throw new Error("Product required");
      if (qty <= 0) throw new Error("Invalid quantity");
      if (unitPrice < 0) throw new Error("Invalid price");

      const stock = await Stock.findById(productId).session(session);

      if (!stock) throw new Error("Stock not found");

      const beforeQty = Number(stock.quantity || 0);
      const afterQty = beforeQty + qty;

      // =========================
      // UPDATE STOCK (INCREASE)
      // =========================
      stock.quantity = afterQty;
      await stock.save({ session });

      // =========================
      // CREATE SUPPLIER TRANSACTION
      // =========================
      const trx = await SupplierTransaction.create(
        [
          {
            supplierId,
            productId,
            quantity: qty,
            price: unitPrice,
            total: qty * unitPrice,
          },
        ],
        { session }
      );

      created = trx[0];

      // =========================
      // STOCK MOVEMENT (FIXED)
      // =========================
      await StockMovement.create(
        [
          {
            stockId: stock._id,
            productName: stock.productName,
            type: "IN",

            // ✅ FIX HERE
            source: "SUPPLIER_TRANSACTION",

            quantityChange: qty,
            beforeQty,
            afterQty,

            referenceId: created._id,
            sourceModel: "SupplierTransaction",

            reason: "Purchase from supplier",
            user: "Admin",
          },
        ],
        { session }
      );
    });

    session.endSession();

    res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    session.endSession();

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =====================================
// GET ALL TRANSACTIONS
// =====================================
export const getTransactions = async (req, res) => {
  try {
    const data = await SupplierTransaction.find()
      .populate("supplierId")
      .populate("productId")
      .sort({ createdAt: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =====================================
// DELETE TRANSACTION (REVERSE STOCK)
// =====================================
export const deleteTransaction = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const trx = await SupplierTransaction.findById(
        req.params.id
      ).session(session);

      if (!trx) throw new Error("Transaction not found");

      const stock = await Stock.findById(trx.productId).session(session);

      if (!stock) throw new Error("Stock not found");

      const beforeQty = Number(stock.quantity || 0);
      const afterQty = beforeQty - trx.quantity;

      if (afterQty < 0)
        throw new Error("Cannot delete transaction, stock too low");

      // UPDATE STOCK (DECREASE)
      stock.quantity = afterQty;
      await stock.save({ session });

      // DELETE TRANSACTION
      await SupplierTransaction.findByIdAndDelete(
        req.params.id
      ).session(session);

      // STOCK MOVEMENT LOG
      await StockMovement.create(
        [
          {
            stockId: stock._id,
            productName: stock.productName,
            type: "OUT",

            // ✅ FIX HERE
            source: "DELETE",

            quantityChange: trx.quantity,
            beforeQty,
            afterQty,

            referenceId: trx._id,
            sourceModel: "SupplierTransaction",

            reason: "Delete supplier purchase",
            user: "Admin",
          },
        ],
        { session }
      );
    });

    session.endSession();

    res.json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (err) {
    session.endSession();

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

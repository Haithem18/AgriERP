import mongoose from "mongoose";
import ClientTransaction from "./clientTransaction.model.js";
import Stock from "../stock/stock.model.js";
import StockMovement from "../stockMovement/stockMovement.model.js";

// ======================================================
// CREATE TRANSACTION (CLIENT BUYS FROM STOCK)
// ======================================================
export const createTransaction = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let createdTransaction = null;

    await session.withTransaction(async () => {
      const { clientId, productId, quantity, price } = req.body;

      const qty = Number(quantity);
      const unitPrice = Number(price);

      if (qty <= 0) throw new Error("Invalid quantity");
      if (unitPrice <= 0) throw new Error("Invalid price");

      const stock = await Stock.findById(productId).session(session);

      if (!stock) throw new Error("Stock not found");

      const beforeQty = stock.quantity;

      if (beforeQty < qty) {
        throw new Error("Not enough stock");
      }

      const afterQty = beforeQty - qty;

      stock.quantity = afterQty;
      await stock.save({ session });

      // CREATE TRANSACTION
      const [transaction] = await ClientTransaction.create(
        [
          {
            clientId,
            productId,
            quantity: qty,
            price: unitPrice,
            total: qty * unitPrice,
            type: "SELL_TO_CLIENT",
          },
        ],
        { session }
      );

      createdTransaction = transaction;

      // ✅ FIXED STOCK MOVEMENT
      await StockMovement.create(
        [
          {
            stockId: stock._id,
            productName: stock.productName,

            type: "OUT",

            // 🔥 IMPORTANT FIX
            source: "CLIENT_TRANSACTION",

            quantityChange: qty,
            beforeQty,
            afterQty,

            referenceId: transaction._id,
            sourceModel: "ClientTransaction",

            reason: "Client bought from stock",
            user: "Admin",
          },
        ],
        { session }
      );
    });

    session.endSession();

    res.status(201).json(createdTransaction);
  } catch (err) {
    session.endSession();

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================================
// GET ALL
// ======================================================
export const getTransactions = async (req, res) => {
  try {
    const data = await ClientTransaction.find()
      .populate("clientId")
      .populate("productId")
      .sort({ createdAt: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// GET ONE
// ======================================================
export const getTransactionById = async (req, res) => {
  try {
    const data = await ClientTransaction.findById(req.params.id)
      .populate("clientId")
      .populate("productId");

    if (!data) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================================================
// DELETE TRANSACTION (RESTORE STOCK)
// ======================================================
export const deleteTransaction = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const transaction = await ClientTransaction.findById(
        req.params.id
      ).session(session);

      if (!transaction) throw new Error("Transaction not found");

      const stock = await Stock.findById(
        transaction.productId
      ).session(session);

      if (!stock) throw new Error("Stock not found");

      const beforeQty = stock.quantity;

      const afterQty = beforeQty + transaction.quantity;

      stock.quantity = afterQty;
      await stock.save({ session });

      await ClientTransaction.findByIdAndDelete(
        req.params.id
      ).session(session);

      await StockMovement.create(
        [
          {
            stockId: stock._id,
            productName: stock.productName,

            type: "IN",

            source: "DELETE",

            quantityChange: transaction.quantity,
            beforeQty,
            afterQty,

            referenceId: transaction._id,
            sourceModel: "ClientTransaction",

            reason: "Delete client transaction",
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

// ======================================================
// GET BY CLIENT
// ======================================================
export const getTransactionsByClient = async (req, res) => {
  try {
    const { clientId } = req.params;

    const data = await ClientTransaction.find({ clientId })
      .populate("clientId")
      .populate("productId")
      .sort({ createdAt: -1 });

    res.json(data || []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

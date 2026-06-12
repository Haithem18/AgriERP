import mongoose from "mongoose";

const stockHistorySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
    },
    productName: String,
    type: String,
    oldQty: Number,
    newQty: Number,
    changeQty: Number,
    reason: String,
    user: String,
  },
  { timestamps: true }
);

const StockHistory =
  mongoose.models.StockHistory ||
  mongoose.model("StockHistory", stockHistorySchema);

export default StockHistory;

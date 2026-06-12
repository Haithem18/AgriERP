import mongoose from "mongoose";

const dailyStockSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    snapshot: [
      {
        productId: String,
        productName: String,
        quantity: Number,
        unit: String,
      },
    ],
  },
  { timestamps: true }
);

// IMPORTANT: default export
export default mongoose.model("DailyStock", dailyStockSchema);

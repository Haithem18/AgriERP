import mongoose from "mongoose";

const stockMovementSchema = new mongoose.Schema(
  {
    stockId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["IN", "OUT", "ADJUSTMENT"],
      required: true,
    },

    source: {
      type: String,
      enum: [
        "CLIENT_TRANSACTION",
        "SUPPLIER_TRANSACTION",
        "MANUAL",
        "DELETE",
        "SYSTEM",
      ],
      default: "SYSTEM",
    },

    quantityChange: {
      type: Number,
      required: true,
    },

    beforeQty: {
      type: Number,
      required: true,
    },

    afterQty: {
      type: Number,
      required: true,
    },

    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    sourceModel: {
      type: String,
      enum: ["ClientTransaction", "SupplierTransaction", "Stock"],
      required: true,
    },

    reason: {
      type: String,
      default: "",
    },

    user: {
      type: String,
      default: "Admin",
    },
  },
  { timestamps: true }
);

const StockMovement =
  mongoose.models.StockMovement ||
  mongoose.model("StockMovement", stockMovementSchema);

export default StockMovement;

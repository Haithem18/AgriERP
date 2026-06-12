import mongoose from "mongoose";

const clientTransactionSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true,
    },

    productName: {
      type: String,
      required: false,
    },

    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be greater than 0"],
    },

    price: {
      type: Number,
      required: true,
      min: [0.01, "Price must be greater than 0"],
    },

    // 🔥 AUTO CALCULATED FIELD
    total: {
      type: Number,
    },

    type: {
      type: String,
      enum: ["BUY_FROM_CLIENT", "SELL_TO_CLIENT"],
      required: true,
    },
  },
  { timestamps: true }
);

// =======================
// AUTO TOTAL CALCULATION
// =======================
clientTransactionSchema.pre("save", function (next) {
  this.total = this.quantity * this.price;
  next();
});

export default mongoose.model(
  "ClientTransaction",
  clientTransactionSchema
);

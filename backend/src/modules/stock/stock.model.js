import mongoose from "mongoose";

const stockSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      default: 0,

      // 🚨 BLOCK NEGATIVE STOCK (IMPORTANT FIX)
      min: [0, "Stock cannot be negative"],
    },

    unit: {
      type: String,
      required: true,
      trim: true,
    },

    minThreshold: {
      type: Number,
      default: 10,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// 🚨 EXTRA SAFETY (PREVENT SAVE NEGATIVE STOCK)
stockSchema.pre("save", function (next) {
  if (this.quantity < 0) {
    return next(new Error("Stock cannot be negative"));
  }
  next();
});

const Stock =
  mongoose.models.Stock || mongoose.model("Stock", stockSchema);

export default Stock;

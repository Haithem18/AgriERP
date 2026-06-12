import mongoose from "mongoose";

const oliveBatchSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    quantityKg: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["WAITING", "PROCESSING", "DONE"],
      default: "WAITING",
    },

    oilYieldLiters: {
      type: Number,
      default: 0,
    },


    createdBy: {
      type: String,
      default: "Admin",
    },
  },
  { timestamps: true }
);

const OliveBatch =
  mongoose.models.OliveBatch ||
  mongoose.model("OliveBatch", oliveBatchSchema);

export default OliveBatch;
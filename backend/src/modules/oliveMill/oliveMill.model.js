import mongoose from "mongoose";

const oliveMillSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
    },

    quantityKg: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["WAITING", "PROCESSING", "DONE"],
      default: "PROCESSING",
    },
  },
  { timestamps: true }
);

const OliveMill =
  mongoose.models.OliveMill ||
  mongoose.model("OliveMill", oliveMillSchema);

export default OliveMill;
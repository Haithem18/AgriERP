import mongoose from "mongoose";

const oilProductionSchema = new mongoose.Schema(
  {
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OliveBatch",
      required: true,
    },

    inputKg: {
      type: Number,
      required: true,
    },

    outputLiters: {
      type: Number,
      required: true,
    },

    lossKg: {
      type: Number,
      default: 0,
    },

    productionDate: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["PENDING", "IN_PROGRESS", "DONE"],
      default: "PENDING",
    },

    notes: {
      type: String,
      default: "",
    },

    createdBy: {
      type: String,
      default: "Admin",
    },
  },
  { timestamps: true }
);

const OilProduction =
  mongoose.models.OilProduction ||
  mongoose.model("OilProduction", oilProductionSchema);

export default OilProduction;

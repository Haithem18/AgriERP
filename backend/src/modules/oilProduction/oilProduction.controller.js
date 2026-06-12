import mongoose from "mongoose";
import OilProduction from "./oilProduction.model.js";
import OliveBatch from "../oliveBatch/oliveBatch.model.js";

// ======================================
// CREATE PRODUCTION (OLIVE → OIL)
// ======================================
export const createProduction = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let result = null;

    await session.withTransaction(async () => {
      const { batchId, outputLiters, notes } = req.body;

      const batch = await OliveBatch.findById(batchId).session(session);

      if (!batch) throw new Error("Batch not found");

      if (batch.status === "DONE") {
        throw new Error("Batch already processed");
      }

      const inputKg = batch.quantityKg;

      // simple yield logic (can be improved later)
      const lossKg = inputKg - outputLiters * 0.2;

      // =========================
      // UPDATE BATCH STATUS
      // =========================
      batch.status = "DONE";
      batch.oilYieldLiters = outputLiters;

      await batch.save({ session });

      // =========================
      // CREATE PRODUCTION RECORD
      // =========================
      const [production] = await OilProduction.create(
        [
          {
            batchId,
            inputKg,
            outputLiters,
            lossKg,
            status: "DONE",
            notes,
            createdBy: "Admin",
          },
        ],
        { session }
      );

      result = production;
    });

    session.endSession();

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (err) {
    session.endSession();

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================
// GET ALL PRODUCTIONS
// ======================================
export const getProductions = async (req, res) => {
  try {
    const data = await OilProduction.find()
      .populate("batchId")
      .sort({ createdAt: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================
// GET ONE
// ======================================
export const getProductionById = async (req, res) => {
  try {
    const data = await OilProduction.findById(req.params.id).populate(
      "batchId"
    );

    if (!data) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ======================================
// DELETE PRODUCTION (ROLLBACK LOGIC)
// ======================================
export const deleteProduction = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const production = await OilProduction.findById(
        req.params.id
      ).session(session);

      if (!production) throw new Error("Production not found");

      const batch = await OliveBatch.findById(
        production.batchId
      ).session(session);

      if (batch) {
        batch.status = "IN_STOCK";
        batch.oilYieldLiters = 0;
        await batch.save({ session });
      }

      await OilProduction.findByIdAndDelete(
        req.params.id
      ).session(session);
    });

    session.endSession();

    res.json({
      success: true,
      message: "Deleted successfully",
    });
  } catch (err) {
    session.endSession();

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

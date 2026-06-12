import OliveMill from "./oliveMill.model.js";
import StockMovement from "../stockMovement/stockMovement.model.js";
import Stock from "../stock/stock.model.js";

// ============================
// CREATE BATCH (OLIVE ARRIVAL)
// ============================
export const createBatchService = async (data, session) => {
  const batch = await OliveMill.create([data], { session });
  return batch[0];
};

// ============================
// START PRESSING (IN_PROGRESS)
// ============================
export const startProcessingService = async (batchId, session) => {
  const batch = await OliveMill.findById(batchId).session(session);

  if (!batch) throw new Error("Batch not found");
  if (batch.status !== "WAITING")
    throw new Error("Batch not in waiting state");

  batch.status = "IN_PROGRESS";
  await batch.save({ session });

  return batch;
};

// ============================
// FINISH PRESSING → PRODUCE OIL
// ============================
export const finishProcessingService = async (batchId, session) => {
  const batch = await OliveMill.findById(batchId).session(session);

  if (!batch) throw new Error("Batch not found");

  const oilLiters = batch.oliveQuantityKg * 0.2; // conversion ratio

  batch.status = "DONE";
  batch.oilProducedLiters = oilLiters;

  await batch.save({ session });

  // Update oil stock
  const oilStock = await Stock.findOne({ productName: "Olive Oil" }).session(session);

  if (oilStock) {
    const before = oilStock.quantity;
    oilStock.quantity += oilLiters;
    await oilStock.save({ session });

    await StockMovement.create(
      [
        {
          stockId: oilStock._id,
          productName: "Olive Oil",
          type: "IN",
          source: "SYSTEM",
          quantityChange: oilLiters,
          beforeQty: before,
          afterQty: oilStock.quantity,
          referenceId: batch._id,
          sourceModel: "OliveMill",
          reason: "Oil production from olives",
          user: "System",
        },
      ],
      { session }
    );
  }

  return batch;
};

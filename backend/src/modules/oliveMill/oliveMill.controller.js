import OliveMill from "./oliveMill.model.js";
import OliveBatch from "../oliveBatch/oliveBatch.model.js";


// CREATE
export const createBatch = async (req, res) => {
  try {
    const batch = await OliveMill.create(req.body);

    res.status(201).json(batch);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// GET ALL
export const getBatches = async (req, res) => {
  try {
    const data = await OliveMill.find().sort({
      createdAt: -1,
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// DELETE
export const deleteBatch = async (req, res) => {
  try {
    await OliveMill.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// SEND BATCH TO MILL
export const sendToMill = async (req, res) => {
  try {
    const batch = await OliveBatch.findById(req.params.id);

    if (!batch) {
      return res.status(404).json({
        message: "Batch not found",
      });
    }

    const mill = await OliveMill.create({
      customerName: batch.customerName,
      quantityKg: batch.quantityKg,
      status: "PROCESSING",
    });

    batch.status = "PROCESSING";
    await batch.save();

    res.status(201).json(mill);

  } catch (err) {
  console.log(err);

  res.status(500).json({
    message: err.message,
  });
}
};

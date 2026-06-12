import OliveBatch from "./oliveBatch.model.js";

// ==============================
// CREATE BATCH (FIXED SAFE VALIDATION)
// ==============================
export const createBatch = async (req, res) => {
  try {
    const { customerName, phone, quantityKg, notes } = req.body;

    // ✅ SAFE TRIM + VALIDATION (FIX ONLY)
    if (!customerName || customerName.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Customer name required",
      });
    }

    const qty = Number(quantityKg);

    if (!qty || isNaN(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantityKg",
      });
    }

    const batch = await OliveBatch.create({
      customerName: customerName.trim(),
      phone: phone || "",
      quantityKg: qty,

      status: "WAITING",
    });

    res.status(201).json({
      success: true,
      data: batch,
    });
  } catch (err) {
    console.log("CREATE BATCH ERROR:", err); // 👈 important debug
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ==============================
// GET ALL
// ==============================
export const getBatches = async (req, res) => {
  try {
    const data = await OliveBatch.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ==============================
// DELETE
// ==============================
export const deleteBatch = async (req, res) => {
  try {
    await OliveBatch.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Batch deleted",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
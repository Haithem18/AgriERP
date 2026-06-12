import * as service from "./supplier.service.js";

// CREATE
export const createSupplier = async (req, res) => {
  try {
    const data = await service.createSupplier(req.body);
    return res.status(201).json(data);
  } catch (err) {
    console.error("CREATE SUPPLIER ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

// GET ALL
export const getSuppliers = async (req, res) => {
  try {
    const data = await service.getSuppliers();
    return res.json(data);
  } catch (err) {
    console.error("GET SUPPLIERS ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

// GET ONE
export const getSupplierById = async (req, res) => {
  try {
    const data = await service.getSupplierById(req.params.id);

    if (!data) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    return res.json(data);
  } catch (err) {
    console.error("GET SUPPLIER BY ID ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

// UPDATE
export const updateSupplier = async (req, res) => {
  try {
    const data = await service.updateSupplier(req.params.id, req.body);

    if (!data) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    return res.json(data);
  } catch (err) {
    console.error("UPDATE SUPPLIER ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

// DELETE
export const deleteSupplier = async (req, res) => {
  try {
    const id = req.params.id;

    console.log("🗑 DELETE SUPPLIER ID:", id);

    const deleted = await service.deleteSupplier(id);

    if (!deleted) {
      return res.status(404).json({ message: "Supplier not found" });
    }

    return res.json({
      success: true,
      message: "Supplier deleted successfully",
    });
  } catch (err) {
    console.error("DELETE SUPPLIER ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

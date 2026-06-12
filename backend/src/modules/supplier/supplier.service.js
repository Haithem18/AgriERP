import Supplier from "./supplier.model.js";

// CREATE
export const createSupplier = (data) => Supplier.create(data);

// READ ALL
export const getSuppliers = () => Supplier.find();

// READ ONE
export const getSupplierById = (id) => Supplier.findById(id);

// UPDATE
export const updateSupplier = (id, data) =>
  Supplier.findByIdAndUpdate(id, data, { new: true });

// DELETE
export const deleteSupplier = (id) =>
  Supplier.findByIdAndDelete(id);

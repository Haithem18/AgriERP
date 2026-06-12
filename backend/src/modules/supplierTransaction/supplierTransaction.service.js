import SupplierTransaction from "./supplierTransaction.model.js";

// CREATE
export const createSupplierTransaction = (data, options = {}) =>
  SupplierTransaction.create(data, options);

// GET ALL
export const getSupplierTransactions = () =>
  SupplierTransaction.find()
    .populate("supplierId")
    .populate("productId")
    .sort({ createdAt: -1 });

// GET ONE
export const getSupplierTransactionById = (id) =>
  SupplierTransaction.findById(id);

// DELETE
export const deleteSupplierTransaction = (id) =>
  SupplierTransaction.findByIdAndDelete(id);

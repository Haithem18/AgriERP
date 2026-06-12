import Transaction from "./clientTransaction.model.js";

export const createTransaction = (data) =>
  Transaction.create(data);

export const getTransactions = () =>
  Transaction.find().populate("clientId productId");

export const deleteTransaction = (id) =>
  Transaction.findByIdAndDelete(id);

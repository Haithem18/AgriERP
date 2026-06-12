import express from "express";
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  deleteTransaction,
  getTransactionsByClient
} from "./clientTransaction.controller.js";

const router = express.Router();

router.post("/", createTransaction);
router.get("/", getTransactions);
router.get("/:id", getTransactionById);
router.delete("/:id", deleteTransaction);
router.get("/client/:clientId", getTransactionsByClient);


export default router;

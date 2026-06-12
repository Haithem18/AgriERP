import express from "express";

import {
  createProduction,
  getProductions,
  getProductionById,
  deleteProduction,
} from "./oilProduction.controller.js";

const router = express.Router();

// CREATE
router.post("/", createProduction);

// GET ALL
router.get("/", getProductions);

// GET ONE
router.get("/:id", getProductionById);

// DELETE
router.delete("/:id", deleteProduction);

export default router;
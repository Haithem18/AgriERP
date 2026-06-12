import express from "express";

import {
  createBatch,
  getBatches,
  deleteBatch,
  sendToMill,
} from "./oliveMill.controller.js";

const router = express.Router();

// CREATE
router.post("/", createBatch);

// GET
router.get("/", getBatches);

// SEND TO MILL
router.post("/send/:id", sendToMill);

// DELETE
router.delete("/:id", deleteBatch);

export default router;
import express from "express";
import {
  createBatch,
  getBatches,
  deleteBatch,
} from "./oliveBatch.controller.js";

const router = express.Router();

router.post("/", createBatch);
router.get("/", getBatches);
router.delete("/:id", deleteBatch);

export default router;
import express from "express";
import {
  createClient,
  getClients,
  deleteClient,
  getClientById,
  updateClient,
} from "./client.controller.js";

const router = express.Router();

router.post("/", createClient);
router.get("/", getClients);
router.get("/:id", getClientById);
router.put("/:id", updateClient);
router.delete("/:id", deleteClient); // ⭐ THIS IS REQUIRED

export default router;

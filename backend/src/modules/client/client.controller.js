import * as service from "./client.service.js";

// CREATE
export const createClient = async (req, res) => {
  try {
    const data = await service.createClient(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ALL
export const getClients = async (req, res) => {
  try {
    const data = await service.getClients();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ONE
export const getClientById = async (req, res) => {
  try {
    const data = await service.getClientById(req.params.id);
    if (!data) return res.status(404).json({ message: "Not found" });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE
export const updateClient = async (req, res) => {
  try {
    const data = await service.updateClient(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE
export const deleteClient = async (req, res) => {
  try {
    await service.deleteClient(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

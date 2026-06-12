import Client from "./client.model.js";

// CREATE
export const createClient = (data) => Client.create(data);

// GET ALL
export const getClients = () => Client.find();

// GET ONE
export const getClientById = (id) => Client.findById(id);

// UPDATE
export const updateClient = (id, data) =>
  Client.findByIdAndUpdate(id, data, { new: true });

// DELETE
export const deleteClient = (id) =>
  Client.findByIdAndDelete(id);

import API from "./api";

// GET all stock
export const getStock = () => API.get("/stock");

// GET ONE stock
export const getStockById = (id) => API.get(`/stock/${id}`);

// CREATE
export const createStock = (data) => API.post("/stock", data);

// UPDATE
export const updateStock = (id, data) =>
  API.put(`/stock/${id}`, data);

// DELETE
export const deleteStock = (id) => API.delete(`/stock/${id}`);

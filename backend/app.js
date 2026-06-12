import express from "express";
import cors from "cors";

import clientRoutes from "./src/modules/client/client.routes.js";
import supplierRoutes from "./src/modules/supplier/supplier.routes.js";
import stockRoutes from "./src/modules/stock/stock.routes.js";
import stockHistoryRoutes from "./src/modules/stockHistory/stockHistory.routes.js";
import clientTransactionRoutes from "./src/modules/clientTransaction/clientTransaction.routes.js";
import supplierTransactionRoutes from "./src/modules/supplierTransaction/supplierTransaction.routes.js";
import oliveBatchRoutes from "./src/modules/oliveBatch/oliveBatch.routes.js";
import oilProductionRoutes from "./src/modules/oilProduction/oilProduction.routes.js";
import oliveMillRoutes from "./src/modules/oliveMill/oliveMill.routes.js";

const app = express();

app.use(express.json());
app.use(cors());

// =========================
// ROUTES
// =========================
app.use("/api/clients", clientRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/stock-history", stockHistoryRoutes);
app.use("/api/client-transactions", clientTransactionRoutes);
app.use("/api/supplier-transactions", supplierTransactionRoutes);
app.use("/api/olive-batches", oliveBatchRoutes);
app.use("/api/oil-production", oilProductionRoutes);
app.use("/api/olive-mill", oliveMillRoutes);

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("API is running...");
});

export default app;
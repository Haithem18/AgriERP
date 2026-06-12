import http from "http";
import mongoose from "mongoose";
import { Server } from "socket.io";
import dotenv from "dotenv";

import app from "./app.js";
import dailyStockJob from "./src/modules/stockHistory/dailyStock.cron.js";
import supplierTransactionRoutes from "./src/modules/supplierTransaction/supplierTransaction.routes.js";


dotenv.config();

// =========================
// HTTP SERVER
// =========================
const server = http.createServer(app);

// =========================
// SOCKET.IO
// =========================
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

// attach io globally
app.set("io", io);

// socket connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.join("stock-room");

  socket.emit("connected", { status: "ok" });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// =========================
// MONGO DB CONNECTION
// =========================
mongoose
  .connect(process.env.MONGO_URI)   // ✅ FIX HERE
  .then(() => {
    console.log("DB connected");

    // start cron AFTER DB connection
    dailyStockJob();

    server.listen(5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((err) => {
    console.error("DB error:", err);
  });

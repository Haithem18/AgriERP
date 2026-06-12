import cron from "node-cron";
import Stock from "../stock/stock.model.js";
import DailyStock from "./dailyStock.model.js";

// run every day at 23:59
const dailyStockJob = () => {
  cron.schedule("59 23 * * *", async () => {
    try {
      console.log("📸 Running Daily Stock Snapshot...");

      const stocks = await Stock.find();

      const snapshot = stocks.map((item) => ({
        productId: item._id,
        productName: item.productName,
        quantity: item.quantity,
        unit: item.unit,
      }));

      const today = new Date().toISOString().split("T")[0];

      await DailyStock.create({
        date: today,
        snapshot,
      });

      console.log("✅ Daily stock saved:", today);
    } catch (err) {
      console.log("❌ Cron error:", err.message);
    }
  });
};

export default dailyStockJob;

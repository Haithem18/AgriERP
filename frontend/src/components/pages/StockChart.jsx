import { useEffect, useState } from "react";
import API from "../services/api";
import MainLayout from "../layout/MainLayout";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from "recharts";

export default function StockChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const res = await API.get("/stock");

        const formatted = (Array.isArray(res.data) ? res.data : []).map((item) => ({
          name: item.productName,
          quantity: Number(item.quantity),
          unit: item.unit
        }));

        setData(formatted);
      } catch (err) {
        console.error(err);
      }
    };

    fetchStock();
  }, []);

  return (
    <MainLayout>

      {/* ODOO HEADER */}
      <div className="bg-white p-4 rounded shadow mb-6 flex justify-between items-center">

        <h1 className="text-xl font-bold text-gray-800">
          Stock Analytics
        </h1>

        <div className="flex gap-2">
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Refresh
          </button>
        </div>

      </div>

      {/* ODOO KPI CARDS */}
      <div className="grid grid-cols-3 gap-4 mb-6">

        <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
          <p className="text-gray-500">Total Products</p>
          <h2 className="text-2xl font-bold">{data.length}</h2>
        </div>

        <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
          <p className="text-gray-500">Total Quantity</p>
          <h2 className="text-2xl font-bold">
            {data.reduce((sum, item) => sum + item.quantity, 0)}
          </h2>
        </div>

        <div className="bg-white p-4 rounded shadow border-l-4 border-purple-500">
          <p className="text-gray-500">Average Stock</p>
          <h2 className="text-2xl font-bold">
            {data.length > 0
              ? Math.round(
                  data.reduce((sum, item) => sum + item.quantity, 0) /
                    data.length
                )
              : 0}
          </h2>
        </div>

      </div>

      {/* CHART CARD (ODOO STYLE) */}
      <div className="bg-white p-6 rounded shadow">

        <h2 className="text-lg font-semibold mb-4 text-gray-700">
          Stock Quantity Overview
        </h2>

        <div className="w-full h-[420px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-20}
                textAnchor="end"
              />

              <YAxis />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  border: "1px solid #ddd"
                }}
              />

              <Legend />

              <Bar
                dataKey="quantity"
                fill="#3b82f6"
                radius={[6, 6, 0, 0]}
              />

            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

    </MainLayout>
  );
}

import { useEffect, useState } from "react";
import API from "../services/api";
import MainLayout from "../layout/MainLayout";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

export default function Dashboard() {
  const [stock, setStock] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get("/stock");
        setStock(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  // KPIs (LOGIC NOT CHANGED)
  const total = stock.length;

  const ok = stock.filter(
    (i) => Number(i.quantity) > Number(i.minThreshold ?? 10)
  ).length;

  const low = stock.filter(
    (i) =>
      Number(i.quantity) > 0 &&
      Number(i.quantity) <= Number(i.minThreshold ?? 10)
  ).length;

  const out = stock.filter((i) => Number(i.quantity) === 0).length;

  const data = [
    { name: "OK", value: ok },
    { name: "LOW", value: low },
    { name: "OUT", value: out }
  ];

  const COLORS = ["#22c55e", "#facc15", "#ef4444"];

  return (
    <MainLayout>

      {/* ODOO HEADER */}
      <div className="bg-white p-4 rounded shadow mb-6 flex justify-between items-center">

        <h1 className="text-xl font-bold text-gray-800">
          Dashboard Overview
        </h1>

        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Refresh
        </button>

      </div>

      {/* ODOO KPI CARDS */}
      <div className="grid grid-cols-4 gap-4 mb-8">

        <div className="bg-white p-5 rounded shadow border-l-4 border-gray-500">
          <p className="text-gray-500">Total Products</p>
          <h2 className="text-2xl font-bold">{total}</h2>
        </div>

        <div className="bg-white p-5 rounded shadow border-l-4 border-green-500">
          <p className="text-green-600">OK Stock</p>
          <h2 className="text-2xl font-bold text-green-600">{ok}</h2>
        </div>

        <div className="bg-white p-5 rounded shadow border-l-4 border-yellow-500">
          <p className="text-yellow-600">Low Stock</p>
          <h2 className="text-2xl font-bold text-yellow-600">{low}</h2>
        </div>

        <div className="bg-white p-5 rounded shadow border-l-4 border-red-500">
          <p className="text-red-600">Out of Stock</p>
          <h2 className="text-2xl font-bold text-red-600">{out}</h2>
        </div>

      </div>

      {/* CHART SECTION (ODOO STYLE CARD) */}
      <div className="bg-white p-6 rounded shadow">

        <h2 className="text-lg font-semibold mb-4 text-gray-700">
          Stock Distribution
        </h2>

        <div className="w-full h-[420px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>

              <Pie
                data={data}
                dataKey="value"
                outerRadius={140}
                label
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index]} />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  border: "1px solid #ddd"
                }}
              />

              <Legend />

            </PieChart>
          </ResponsiveContainer>
        </div>

      </div>

    </MainLayout>
  );
}

import { useEffect, useState } from "react";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";

export default function OilStock() {
  const [oilStock, setOilStock] = useState([]);
  const [loading, setLoading] = useState(false);

  // =========================
  // FETCH OIL STOCK
  // =========================
  const fetchOilStock = async () => {
    try {
      setLoading(true);
      const res = await API.get("/oil-production");
      setOilStock(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setOilStock([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOilStock();
  }, []);

  // =========================
  // KPI CALCULATIONS (ODOO STYLE)
  // =========================
  const totalBatches = oilStock.length;

  const totalOil = oilStock.reduce(
    (sum, item) => sum + Number(item.outputLiters || 0),
    0
  );

  const totalOlives = oilStock.reduce(
    (sum, item) => sum + Number(item.inputKg || 0),
    0
  );

  const avgYield =
    totalOlives > 0 ? ((totalOil / totalOlives) * 100).toFixed(2) : 0;

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen space-y-6">

        {/* =========================
            HEADER (ODOO STYLE)
        ========================= */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Oil Stock Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Olive mill production & oil inventory tracking
            </p>
          </div>

          <div className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
            Total Batches: {totalBatches}
          </div>
        </div>

        {/* =========================
            KPI CARDS (ODOO STYLE)
        ========================= */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          <div className="bg-white p-5 rounded-xl shadow border-l-4 border-green-500">
            <p className="text-gray-500 text-sm">Total Oil Produced</p>
            <h2 className="text-2xl font-bold">{totalOil} L</h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border-l-4 border-yellow-500">
            <p className="text-gray-500 text-sm">Total Olives Used</p>
            <h2 className="text-2xl font-bold">{totalOlives} Kg</h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border-l-4 border-blue-500">
            <p className="text-gray-500 text-sm">Yield Efficiency</p>
            <h2 className="text-2xl font-bold">{avgYield} %</h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow border-l-4 border-purple-500">
            <p className="text-gray-500 text-sm">Active Batches</p>
            <h2 className="text-2xl font-bold">{totalBatches}</h2>
          </div>

        </div>

        {/* =========================
            TABLE (ODOO STYLE)
        ========================= */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

          <div className="px-6 py-4 border-b border-gray-200 flex justify-between">
            <h2 className="font-semibold text-gray-700">
              Oil Production Records
            </h2>

            <button
              onClick={fetchOilStock}
              className="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded text-sm"
            >
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3 text-left">Batch</th>
                  <th className="p-3 text-left">Olives (Kg)</th>
                  <th className="p-3 text-left">Oil (L)</th>
                  <th className="p-3 text-left">Loss</th>
                  <th className="p-3 text-left">Yield</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Date</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : oilStock.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-gray-500">
                      No production data found
                    </td>
                  </tr>
                ) : (
                  oilStock.map((item, index) => {

                    const yieldPercent =
                      item.inputKg > 0
                        ? ((item.outputLiters / item.inputKg) * 100).toFixed(2)
                        : 0;

                    return (
                      <tr
                        key={item._id}
                        className={`border-t hover:bg-gray-50 ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        }`}
                      >

                        <td className="p-3 font-medium">
                          {item.batchId?.batchCode || "-"}
                        </td>

                        <td className="p-3">
                          {item.inputKg}
                        </td>

                        <td className="p-3 font-semibold text-green-600">
                          {item.outputLiters}
                        </td>

                        <td className="p-3 text-red-500">
                          {item.lossKg}
                        </td>

                        <td className="p-3">
                          {yieldPercent}%
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold
                            ${
                              item.status === "DONE"
                                ? "bg-green-100 text-green-700"
                                : item.status === "IN_PROGRESS"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="p-3 text-gray-500">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "-"}
                        </td>

                      </tr>
                    );
                  })
                )}

              </tbody>

            </table>

          </div>

        </div>

      </div>
    </MainLayout>
  );
}

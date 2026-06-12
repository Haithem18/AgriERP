import { useEffect, useState } from "react";
import API from "../services/api";
import MainLayout from "../layout/MainLayout";

export default function StockMovement() {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  // ==========================
  // FETCH DATA
  // ==========================
  const fetchData = async () => {
    try {
      const res = await API.get("/stock-movement");
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setData([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================
  // FILTER
  // ==========================
  const filtered = data
    .filter((item) => {
      if (filter === "ALL") return true;
      return item.type === filter;
    })
    .filter((item) =>
      item.productName
        ?.toLowerCase()
        .includes(search.toLowerCase())
    );

  // ==========================
  // TOTALS
  // ==========================
  const totalIn = data
    .filter((i) => i.type === "IN")
    .reduce((a, b) => a + Number(b.quantityChange), 0);

  const totalOut = data
    .filter((i) => i.type === "OUT")
    .reduce((a, b) => a + Number(b.quantityChange), 0);

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen">

        {/* HEADER */}
        <div className="bg-white p-4 rounded shadow mb-5 flex justify-between items-center">
          <h1 className="text-2xl font-bold">
            Stock Movements
          </h1>
        </div>

        {/* KPI */}
        <div className="grid grid-cols-3 gap-4 mb-5">

          <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
            <p>Total Logs</p>
            <h2 className="text-2xl font-bold">
              {data.length}
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
            <p>Total IN</p>
            <h2 className="text-2xl font-bold text-green-600">
              {totalIn}
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-red-500">
            <p>Total OUT</p>
            <h2 className="text-2xl font-bold text-red-600">
              {totalOut}
            </h2>
          </div>

        </div>

        {/* FILTER BAR */}
        <div className="bg-white p-4 rounded shadow mb-5 flex gap-3">

          <input
            type="text"
            placeholder="Search product..."
            className="border p-2 rounded w-1/3"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <button
            onClick={() => setFilter("ALL")}
            className="px-3 py-1 border rounded"
          >
            ALL
          </button>

          <button
            onClick={() => setFilter("IN")}
            className="px-3 py-1 border rounded text-green-600"
          >
            IN
          </button>

          <button
            onClick={() => setFilter("OUT")}
            className="px-3 py-1 border rounded text-red-600"
          >
            OUT
          </button>

          <button
            onClick={() => setFilter("ADJUSTMENT")}
            className="px-3 py-1 border rounded text-yellow-600"
          >
            ADJUST
          </button>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded shadow overflow-hidden">

          <table className="w-full text-sm">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Type</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Before</th>
                <th className="p-3">After</th>
                <th className="p-3">Source</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>

            <tbody>

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="p-4 text-center text-gray-500"
                  >
                    No movements found
                  </td>
                </tr>
              )}

              {filtered.map((item) => (
                <tr
                  key={item._id}
                  className="border-t text-center"
                >
                  <td className="p-3">
                    {item.productName}
                  </td>

                  <td className="p-3 font-bold">

                    {item.type === "IN" && (
                      <span className="text-green-600">
                        IN
                      </span>
                    )}

                    {item.type === "OUT" && (
                      <span className="text-red-600">
                        OUT
                      </span>
                    )}

                    {item.type === "ADJUSTMENT" && (
                      <span className="text-yellow-600">
                        ADJUST
                      </span>
                    )}

                  </td>

                  <td className="p-3">
                    {item.quantityChange}
                  </td>

                  <td className="p-3">
                    {item.beforeQty}
                  </td>

                  <td className="p-3">
                    {item.afterQty}
                  </td>

                  <td className="p-3">
                    {item.source}
                  </td>

                  <td className="p-3">
                    {new Date(
                      item.createdAt
                    ).toLocaleString()}
                  </td>
                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </div>
    </MainLayout>
  );
}

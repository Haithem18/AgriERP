import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import { getStock, deleteStock } from "../services/stockService";
import {
  Pencil,
  Trash2,
  AlertTriangle,
  CheckCircle,
  XCircle
} from "lucide-react";
import { toast } from "react-toastify";
import socket from "../../utils/socket";

export default function Stock() {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const navigate = useNavigate();
  const lastAlertRef = useRef("");

  // FETCH STOCK
  const fetchStock = async (showLoading = false) => {
    if (showLoading) setLoading(true);

    try {
      const res = await getStock();

      const safeData = Array.isArray(res.data)
        ? res.data.filter(item => item && item._id)
        : [];

      setStock(safeData);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load stock");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // DELETE STOCK
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    try {
      await deleteStock(id);
      setStock((prev) => prev.filter((item) => item && item._id !== id));
      toast.success("Stock deleted successfully");
    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
    }
  };

  // =========================
  // 🔥 FIXED SOCKET (REAL TIME STABLE)
  // =========================
  useEffect(() => {
    fetchStock(true);

    socket.connect();

    const handleCreated = (newItem) => {
      if (!newItem || !newItem._id) return;

      setStock((prev) => {
        const exists = prev.some((i) => i?._id === newItem._id);
        if (exists) return prev;
        return [newItem, ...prev];
      });
    };

    const handleDeleted = (id) => {
      setStock((prev) => prev.filter((item) => item && item._id !== id));
    };

    const handleUpdated = (updatedItem) => {
      if (!updatedItem || !updatedItem._id) return;

      setStock((prev) =>
        prev.map((item) =>
          item && item._id === updatedItem._id ? updatedItem : item
        )
      );
    };
socket.on("stockCreated", (data) => {
  handleCreated(data);
  toast.success(`🟢 ${data.productName} added`);
});

socket.on("stockUpdated", (data) => {
  handleUpdated(data);
  toast.info(`🟡 ${data.productName} updated`);
});

socket.on("stockDeleted", (id) => {
  handleDeleted(id);
  toast.error(`🔴 Stock deleted`);
});
    return () => {
      socket.off("stockCreated", handleCreated);
      socket.off("stockDeleted", handleDeleted);
      socket.off("stockUpdated", handleUpdated);
    };
  }, []);

  // SOCKET CONNECTION TEST
  useEffect(() => {
    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
    };
  }, []);

  // ALERT SYSTEM
  useEffect(() => {
    const criticalItems = stock.filter((item) => {
      if (!item) return false;

      const q = Number(item.quantity);
      const m = Number(item.minThreshold ?? 10);
      return q === 0 || q <= m;
    });

    const signature = criticalItems
      .map((i) => `${i._id}:${i.quantity}`)
      .join("|");

    if (criticalItems.length > 0 && lastAlertRef.current !== signature) {
      toast.warning(
        `⚠ ${criticalItems.length} product(s) LOW or OUT of stock!`
      );

      lastAlertRef.current = signature;
    }
  }, [stock]);

  // CHECK CRITICAL STOCK
  const hasCriticalStock = stock.some((item) => {
    if (!item) return false;

    const q = Number(item.quantity);
    const m = Number(item.minThreshold ?? 10);
    return q === 0 || q <= m;
  });

  // FILTER + SEARCH + SORT
  const filteredStock = stock
    .filter(item =>
      item &&
      (item.productName || "").toLowerCase().includes(search.toLowerCase())
    )
    .filter((item) => {
      if (!item) return false;

      const quantity = Number(item.quantity);
      const min = Number(item.minThreshold ?? 10);

      const status =
        quantity === 0 ? "OUT" :
        quantity <= min ? "LOW" : "OK";

      if (filter === "ALL") return true;
      return status === filter;
    })
    .sort((a, b) => {
      if (!a || !b) return 0;

      const qa = Number(a.quantity);
      const ma = Number(a.minThreshold ?? 10);
      const sa = qa === 0 ? 0 : qa <= ma ? 1 : 2;

      const qb = Number(b.quantity);
      const mb = Number(b.minThreshold ?? 10);
      const sb = qb === 0 ? 0 : qb <= mb ? 1 : 2;

      return sa - sb;
    });

 return (
  <MainLayout>

    {/* ODOO HEADER BAR */}
    <div className="bg-white p-4 rounded shadow mb-4 flex justify-between items-center">

      <h1 className="text-xl font-bold text-gray-800">
        Stock Management
      </h1>

      <div className="flex gap-2">
        
       
      </div>

    </div>

    {/* ALERT (Odoo warning style) */}
    {hasCriticalStock && (
      <div className="mb-4 p-3 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 rounded">
        ⚠ Some products are LOW or OUT of stock!
      </div>
    )}

    {/* KPI CARDS (Odoo dashboard style) */}
    <div className="grid grid-cols-3 gap-4 mb-6">

      <div className="bg-white p-4 rounded shadow border-l-4 border-gray-500">
        <p className="text-gray-500">Total Products</p>
        <h2 className="text-2xl font-bold">{stock.length}</h2>
      </div>

      <div className="bg-white p-4 rounded shadow border-l-4 border-red-500">
        <p className="text-red-500">Out of Stock</p>
        <h2 className="text-2xl font-bold text-red-600">
          {stock.filter(i => i && Number(i.quantity) === 0).length}
        </h2>
      </div>

      <div className="bg-white p-4 rounded shadow border-l-4 border-yellow-500">
        <p className="text-yellow-500">Low Stock</p>
        <h2 className="text-2xl font-bold text-yellow-600">
          {stock.filter(i =>
            i &&
            Number(i.quantity) > 0 &&
            Number(i.quantity) <= Number(i.minThreshold ?? 10)
          ).length}
        </h2>
      </div>

    </div>

    {/* SEARCH + FILTER TOOLBAR (ODOO STYLE) */}
    <div className="bg-white p-3 rounded shadow mb-4 flex gap-2 items-center">

      <input
        type="text"
        placeholder="Search product..."
        className="border p-2 rounded w-1/3"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button onClick={() => setFilter("ALL")} className="px-3 py-1 border rounded">
        All
      </button>

      <button onClick={() => setFilter("OK")} className="px-3 py-1 border rounded text-green-600">
        OK
      </button>

      <button onClick={() => setFilter("LOW")} className="px-3 py-1 border rounded text-yellow-600">
        LOW
      </button>

      <button onClick={() => setFilter("OUT")} className="px-3 py-1 border rounded text-red-600">
        OUT
      </button>

    </div>

    {/* TABLE CONTAINER (ODOO STYLE) */}
    <div className="bg-white rounded shadow overflow-hidden">

      <table className="w-full text-sm">

        {/* HEADER */}
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Product</th>
            <th className="p-3 text-left">Quantity</th>
            <th className="p-3 text-left">Unit</th>
            <th className="p-3 text-center">Actions</th>
          </tr>
        </thead>

        {/* BODY */}
        <tbody>

          {loading && (
            <tr>
              <td colSpan="5" className="p-4 text-center text-gray-500">
                Loading...
              </td>
            </tr>
          )}

          {!loading && filteredStock.length === 0 && (
            <tr>
              <td colSpan="5" className="p-4 text-center text-gray-500">
                No stock found
              </td>
            </tr>
          )}

          {filteredStock.map((item) => {

            const quantity = Number(item.quantity);
            const min = Number(item.minThreshold ?? 10);

            const status =
              quantity === 0 ? "OUT" :
              quantity <= min ? "LOW" : "OK";

            return (
              <tr
                key={item._id}
                className="border-t hover:bg-gray-50"
              >

                {/* STATUS */}
                <td className="p-3">
                  {status === "OUT" && <span className="text-red-600">● OUT</span>}
                  {status === "LOW" && <span className="text-yellow-600">● LOW</span>}
                  {status === "OK" && <span className="text-green-600">● OK</span>}
                </td>

                {/* PRODUCT */}
                <td className="p-3 font-medium">
                  {item.productName}
                </td>

                {/* QTY */}
                <td className="p-3">
                  {quantity}
                </td>

                {/* UNIT */}
                <td className="p-3">
                  {item.unit}
                </td>

                {/* ACTIONS */}
                <td className="p-3 flex justify-center gap-2">

                  <button
                    onClick={() => navigate(`/edit-stock/${item._id}`)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>

                </td>

              </tr>
            );
          })}

        </tbody>

      </table>

    </div>

  </MainLayout>
);

}

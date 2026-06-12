import { useEffect, useState } from "react";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";

export default function SupplierTransactions() {
  const [suppliers, setSuppliers] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    supplierId: "",
    productId: "",
    quantity: "",
    price: "",
  });

  // =========================
  // FETCH SUPPLIERS
  // =========================
  const fetchSuppliers = async () => {
    try {
      const res = await API.get("/suppliers");
      setSuppliers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setSuppliers([]);
    }
  };

  // =========================
  // FETCH STOCK
  // =========================
  const fetchStocks = async () => {
    try {
      const res = await API.get("/stock");
      setStocks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setStocks([]);
    }
  };

  // =========================
  // FETCH TRANSACTIONS
  // =========================
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await API.get("/supplier-transactions");
      setTransactions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    fetchStocks();
    fetchTransactions();
  }, []);

  // =========================
  // CREATE PURCHASE
  // =========================
  const handleCreate = async () => {
    try {
      if (!form.supplierId || !form.productId) {
        alert("Select supplier and product");
        return;
      }

      await API.post("/supplier-transactions", {
        supplierId: form.supplierId,
        productId: form.productId,
        quantity: Number(form.quantity),
        price: Number(form.price),
      });

      setForm({
        supplierId: "",
        productId: "",
        quantity: "",
        price: "",
      });

      fetchTransactions();
      fetchStocks();
    } catch (err) {
      console.log(err.response?.data || err.message);
      alert("Create failed");
    }
  };

  // =========================
  // DELETE PURCHASE
  // =========================
  const handleDelete = async (id) => {
    try {
      await API.delete(`/supplier-transactions/${id}`);
      fetchTransactions();
      fetchStocks();
    } catch (err) {
      alert("Delete failed");
    }
  };

  // =========================
  // KPI
  // =========================
  const totalPurchases = transactions.length;

  const totalAmount = transactions.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0
  );

  const totalQty = transactions.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen">

        {/* HEADER */}
        <div className="bg-white p-4 rounded shadow mb-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">
            Supplier Purchases
          </h1>
        </div>

        {/* KPI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

          <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
            <p className="text-gray-500">Total Purchases</p>
            <h2 className="text-2xl font-bold">{totalPurchases}</h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
            <p className="text-gray-500">Total Quantity</p>
            <h2 className="text-2xl font-bold">{totalQty}</h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-purple-500">
            <p className="text-gray-500">Total Amount</p>
            <h2 className="text-2xl font-bold">{totalAmount}</h2>
          </div>

        </div>

        {/* FORM */}
        <div className="bg-white rounded shadow p-5 mb-6">

          <h2 className="font-semibold text-gray-700 mb-4">
            Create Purchase
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">

            {/* SUPPLIER */}
            <select
              className="border p-2 rounded"
              value={form.supplierId}
              onChange={(e) =>
                setForm({ ...form, supplierId: e.target.value })
              }
            >
              <option value="">Select Supplier</option>

              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>

            {/* PRODUCT */}
            <select
              className="border p-2 rounded"
              value={form.productId}
              onChange={(e) =>
                setForm({ ...form, productId: e.target.value })
              }
            >
              <option value="">Select Product</option>

              {stocks.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.productName}
                </option>
              ))}
            </select>

            {/* QUANTITY */}
            <input
              type="number"
              placeholder="Quantity"
              className="border p-2 rounded"
              value={form.quantity}
              onChange={(e) =>
                setForm({ ...form, quantity: e.target.value })
              }
            />

            {/* PRICE */}
            <input
              type="number"
              placeholder="Price"
              className="border p-2 rounded"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
            />

          </div>

          <button
            onClick={handleCreate}
            className="mt-4 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded"
          >
            Create Purchase
          </button>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded shadow overflow-hidden">

          <table className="w-full text-sm">

            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left">Supplier</th>
                <th className="p-3 text-left">Product</th>
                <th className="p-3 text-left">Qty</th>
                <th className="p-3 text-left">Price</th>
                <th className="p-3 text-left">Total</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              )}

              {!loading && transactions.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-gray-500">
                    No purchases found
                  </td>
                </tr>
              )}

              {!loading &&
                transactions.map((t) => (
                  <tr
                    key={t._id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-3">
                      {t.supplierId?.name || "-"}
                    </td>

                    <td className="p-3">
                      {t.productId?.productName || "-"}
                    </td>

                    <td className="p-3">
                      {t.quantity}
                    </td>

                    <td className="p-3">
                      {t.price}
                    </td>

                    <td className="p-3 font-semibold text-green-700">
                      {t.total}
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleDelete(t._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                      >
                        Delete
                      </button>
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

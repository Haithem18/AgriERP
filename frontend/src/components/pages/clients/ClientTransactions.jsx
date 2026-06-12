import { useEffect, useState } from "react";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";

export default function ClientTransactions() {
  const [clients, setClients] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    clientId: "",
    productId: "",
    quantity: "",
    price: "",
  });

  // =====================
  // FETCH CLIENTS
  // =====================
  const fetchClients = async () => {
    try {
      const res = await API.get("/clients");
      setClients(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setClients([]);
    }
  };

  // =====================
  // FETCH STOCK
  // =====================
  const fetchStocks = async () => {
    try {
      const res = await API.get("/stock");
      setStocks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setStocks([]);
    }
  };

  // =====================
  // FETCH TRANSACTIONS
  // =====================
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await API.get("/client-transactions");
      setTransactions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchStocks();
    fetchTransactions();
  }, []);

  // =====================
  // CREATE
  // =====================
  const handleCreate = async () => {
    try {
      if (!form.clientId || !form.productId) {
        alert("Select client and product");
        return;
      }

      await API.post("/client-transactions", {
        clientId: form.clientId,
        productId: form.productId,
        quantity: Number(form.quantity || 0),
        price: Number(form.price || 0),
        type: "BUY_FROM_CLIENT",
      });

      setForm({
        clientId: "",
        productId: "",
        quantity: "",
        price: "",
      });

      fetchTransactions();
    } catch (err) {
      console.log(err.response?.data || err.message);
      alert("Create failed");
    }
  };

  // =====================
  // DELETE
  // =====================
  const handleDelete = async (id) => {
    try {
      await API.delete(`/client-transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      alert("Delete failed");
    }
  };

  // =====================
  // KPI
  // =====================
  const totalTransactions = transactions.length;

  const totalQty = transactions.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const totalRevenue = transactions.reduce(
    (sum, item) =>
      sum +
      Number(item.quantity || 0) *
        Number(item.price || 0),
    0
  );

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen">

        {/* HEADER */}
        <div className="bg-white p-4 rounded shadow mb-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">
            Client Transactions
          </h1>
        </div>

        {/* KPI */}
        <div className="grid grid-cols-3 gap-4 mb-6">

          <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
            <p className="text-gray-500">Transactions</p>
            <h2 className="text-2xl font-bold">
              {totalTransactions}
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
            <p className="text-gray-500">Total Quantity</p>
            <h2 className="text-2xl font-bold text-green-600">
              {totalQty}
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-purple-500">
            <p className="text-gray-500">Revenue</p>
            <h2 className="text-2xl font-bold text-purple-600">
              {totalRevenue}
            </h2>
          </div>

        </div>

        {/* FORM */}
        <div className="bg-white rounded shadow p-4 mb-6">

          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            Create Transaction
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">

            {/* CLIENT */}
            <select
              className="border p-2 rounded"
              value={form.clientId}
              onChange={(e) =>
                setForm({
                  ...form,
                  clientId: e.target.value,
                })
              }
            >
              <option value="">Select Client</option>

              {clients.map((c) => (
                <option
                  key={c._id}
                  value={c._id}
                >
                  {c.name}
                </option>
              ))}
            </select>

            {/* PRODUCT */}
            <select
              className="border p-2 rounded"
              value={form.productId}
              onChange={(e) =>
                setForm({
                  ...form,
                  productId: e.target.value,
                })
              }
            >
              <option value="">
                Select Product
              </option>

              {stocks.map((s) => (
                <option
                  key={s._id}
                  value={s._id}
                >
                  {s.productName}
                </option>
              ))}
            </select>

            {/* QTY */}
            <input
              type="number"
              className="border p-2 rounded"
              placeholder="Quantity"
              value={form.quantity}
              onChange={(e) =>
                setForm({
                  ...form,
                  quantity: e.target.value,
                })
              }
            />

            {/* PRICE */}
            <input
              type="number"
              className="border p-2 rounded"
              placeholder="Price"
              value={form.price}
              onChange={(e) =>
                setForm({
                  ...form,
                  price: e.target.value,
                })
              }
            />

          </div>

          <button
            onClick={handleCreate}
            className="mt-4 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded"
          >
            Create Transaction
          </button>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded shadow overflow-hidden">

          <table className="w-full text-sm">

            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left">
                  Client
                </th>
                <th className="p-3 text-left">
                  Product
                </th>
                <th className="p-3 text-left">
                  Qty
                </th>
                <th className="p-3 text-left">
                  Price
                </th>
                <th className="p-3 text-left">
                  Total
                </th>
                <th className="p-3 text-left">
                  Type
                </th>
                <th className="p-3 text-center">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td
                    colSpan="7"
                    className="p-4 text-center text-gray-500"
                  >
                    Loading...
                  </td>
                </tr>
              )}

              {!loading &&
                transactions.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="p-4 text-center text-gray-500"
                    >
                      No transactions found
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
                      {t.clientId?.name ||
                        "-"}
                    </td>

                    <td className="p-3">
                      {t.productId
                        ?.productName ||
                        "-"}
                    </td>

                    <td className="p-3">
                      {t.quantity}
                    </td>

                    <td className="p-3">
                      {t.price}
                    </td>

                    <td className="p-3 font-semibold">
                      {Number(
                        t.quantity || 0
                      ) *
                        Number(
                          t.price || 0
                        )}
                    </td>

                    <td className="p-3 text-green-600 font-medium">
                      Sale
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() =>
                          handleDelete(
                            t._id
                          )
                        }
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

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
  });

  // =====================
  // FETCH CLIENTS
  // =====================
  const fetchClients = async () => {
    try {
      setLoading(true);

      const res = await API.get("/clients");

      const data = Array.isArray(res.data) ? res.data : [];

      const fixedClients = data.map((item) => ({
        ...item,
        address: item.address || item.location || "",
      }));

      setClients(fixedClients);
    } catch (err) {
      console.log(err);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  // =====================
  // FETCH TRANSACTIONS
  // =====================
  const fetchTransactions = async () => {
    try {
      const res = await API.get("/client-transactions");
      setTransactions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setTransactions([]);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchTransactions();
  }, []);

  // =====================
  // CREATE / UPDATE
  // =====================
  const handleSubmit = async () => {
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        address: form.address,
      };

      if (editingId) {
        await API.put(`/clients/${editingId}`, payload);
      } else {
        await API.post("/clients", payload);
      }

      resetForm();
      fetchClients();
    } catch (err) {
      console.log(err);
      alert("Operation failed");
    }
  };

  // =====================
  // DELETE
  // =====================
  const handleDelete = async (id) => {
    try {
      await API.delete(`/clients/${id}`);
      fetchClients();
    } catch (err) {
      alert("Delete failed");
    }
  };

  // =====================
  // EDIT
  // =====================
  const handleEdit = (client) => {
    setForm({
      name: client.name || "",
      phone: client.phone || "",
      address: client.address || client.location || "",
    });

    setEditingId(client._id);
  };

  // =====================
  // RESET
  // =====================
  const resetForm = () => {
    setForm({
      name: "",
      phone: "",
      address: "",
    });

    setEditingId(null);
  };

  // =====================
  // COUNT TRANSACTIONS
  // =====================
  const getClientCount = (clientId) => {
    if (!Array.isArray(transactions)) return 0;

    return transactions.filter((t) => {
      const id = t.clientId?._id || t.clientId;
      return id === clientId;
    }).length;
  };

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen">

        {/* HEADER */}
        <div className="bg-white p-4 rounded shadow mb-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">
            Clients Management
          </h1>
        </div>

        {/* KPI */}
        <div className="grid grid-cols-3 gap-4 mb-6">

          <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
            <p className="text-gray-500">Total Clients</p>
            <h2 className="text-2xl font-bold">{clients.length}</h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
            <p className="text-gray-500">With Transactions</p>
            <h2 className="text-2xl font-bold text-green-600">
              {
                clients.filter(
                  (c) => getClientCount(c._id) > 0
                ).length
              }
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-purple-500">
            <p className="text-gray-500">Total Transactions</p>
            <h2 className="text-2xl font-bold text-purple-600">
              {transactions.length}
            </h2>
          </div>

        </div>

        {/* FORM */}
        <div className="bg-white rounded shadow p-4 mb-6">

          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            {editingId ? "Edit Client" : "Create Client"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

            <input
              className="border p-2 rounded"
              placeholder="Client Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              className="border p-2 rounded"
              placeholder="Phone"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
            />

            <input
              className="border p-2 rounded"
              placeholder="Address"
              value={form.address}
              onChange={(e) =>
                setForm({ ...form, address: e.target.value })
              }
            />

          </div>

          <div className="flex gap-2 mt-4">

            <button
              onClick={handleSubmit}
              className={`px-4 py-2 rounded text-white ${
                editingId
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {editingId ? "Update" : "Create"}
            </button>

            {editingId && (
              <button
                onClick={resetForm}
                className="px-4 py-2 rounded bg-gray-500 text-white"
              >
                Cancel
              </button>
            )}

          </div>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded shadow overflow-hidden">

          <table className="w-full text-sm">

            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left">Client</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left">Address</th>
                <th className="p-3 text-left">Transactions</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td colSpan="5" className="p-4 text-center">
                    Loading...
                  </td>
                </tr>
              )}

              {!loading && clients.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="p-4 text-center text-gray-500"
                  >
                    No Clients Found
                  </td>
                </tr>
              )}

              {!loading &&
                clients.map((c) => (
                  <tr
                    key={c._id}
                    className="border-t hover:bg-gray-50"
                  >

                    <td className="p-3 font-medium">
                      {c.name || "-"}
                    </td>

                    <td className="p-3">
                      {c.phone || "-"}
                    </td>

                    <td className="p-3">
                      {c.address || "-"}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() =>
                          navigate(
                            `/client-transactions/${c._id}`
                          )
                        }
                        className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded"
                      >
                        View ({getClientCount(c._id)})
                      </button>
                    </td>

                    <td className="p-3 flex justify-center gap-2">

                      <button
                        onClick={() => handleEdit(c)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(c._id)}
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

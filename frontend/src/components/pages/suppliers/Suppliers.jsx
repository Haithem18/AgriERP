import { useEffect, useState } from "react";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });

  // =========================
  // FETCH SUPPLIERS
  // =========================
  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await API.get("/suppliers");
      setSuppliers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setSuppliers([]);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // CREATE SUPPLIER
  // =========================
  const handleCreate = async () => {
    try {
      if (!form.name.trim()) {
        alert("Name is required");
        return;
      }

      await API.post("/suppliers", form);

      setForm({
        name: "",
        phone: "",
        email: "",
        address: "",
      });

      fetchSuppliers();
    } catch (err) {
      console.log(err);
      alert("Create failed");
    }
  };

  // =========================
  // DELETE SUPPLIER
  // =========================
  const handleDelete = async (id) => {
    try {
      await API.delete(`/suppliers/${id}`);
      fetchSuppliers();
    } catch (err) {
      console.log(err);
      alert("Delete failed");
    }
  };

  // =========================
  // KPI
  // =========================
  const totalSuppliers = suppliers.length;

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen">

        {/* HEADER (same style as SupplierTransactions) */}
        <div className="bg-white p-4 rounded shadow mb-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">
            Suppliers
          </h1>

          <div className="bg-blue-600 text-white px-4 py-2 rounded">
            Total: {totalSuppliers}
          </div>
        </div>

        {/* KPI SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

          <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
            <p className="text-gray-500">Total Suppliers</p>
            <h2 className="text-2xl font-bold">{totalSuppliers}</h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
            <p className="text-gray-500">Active Contacts</p>
            <h2 className="text-2xl font-bold">
              {suppliers.filter(s => s.phone || s.email).length}
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-purple-500">
            <p className="text-gray-500">With Address</p>
            <h2 className="text-2xl font-bold">
              {suppliers.filter(s => s.address).length}
            </h2>
          </div>

        </div>

        {/* FORM */}
        <div className="bg-white rounded shadow p-5 mb-6">

          <h2 className="font-semibold text-gray-700 mb-4">
            Create Supplier
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">

            <input
              type="text"
              placeholder="Name"
              className="border p-2 rounded"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Phone"
              className="border p-2 rounded"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Email"
              className="border p-2 rounded"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Address"
              className="border p-2 rounded"
              value={form.address}
              onChange={(e) =>
                setForm({ ...form, address: e.target.value })
              }
            />

          </div>

          <button
            onClick={handleCreate}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
          >
            Add Supplier
          </button>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded shadow overflow-hidden">

          <table className="w-full text-sm">

            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Address</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              )}

              {!loading && suppliers.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-gray-500">
                    No suppliers found
                  </td>
                </tr>
              )}

              {!loading &&
                suppliers.map((s) => (
                  <tr key={s._id} className="border-t hover:bg-gray-50">

                    <td className="p-3">{s.name || "-"}</td>
                    <td className="p-3">{s.phone || "-"}</td>
                    <td className="p-3">{s.email || "-"}</td>
                    <td className="p-3">{s.address || "-"}</td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleDelete(s._id)}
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

import { useEffect, useState } from "react";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";

export default function OliveBatch() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    quantity: "",
    status: "WAITING",
  });

  // =====================
  // FETCH
  // =====================
  const fetchBatches = async () => {
    try {
      setLoading(true);

      const res = await API.get("/olive-batches");

      setBatches(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  // =====================
  // CREATE BATCH
  // =====================
  const handleCreate = async () => {
    try {
      if (!form.name || !form.quantity) {
        alert("Fill all fields");
        return;
      }

      await API.post("/olive-batches", {
        customerName: form.name,
        phone: "",
        quantityKg: Number(form.quantity),
        notes: "",
      });

      setForm({
        name: "",
        quantity: "",
        status: "WAITING",
      });

      fetchBatches();
    } catch (err) {
      console.log(err);
      alert("Create failed");
    }
  };

  // =====================
  // DELETE
  // =====================
  const handleDelete = async (id) => {
    try {
      await API.delete(`/olive-batches/${id}`);

      fetchBatches();
    } catch (err) {
      console.log(err);
      alert("Delete failed");
    }
  };

  // =====================
  // SEND TO MILL
  // =====================
  const handleSendToMill = async (id) => {
    try {
      await API.post(`/olive-mill/send/${id}`);

      alert("Sent to mill");

      fetchBatches();
    } catch (err) {
      console.log(err);
      alert("Send failed");
    }
  };

  // =====================
  // KPI
  // =====================
  const total = batches.length;

  const waiting = batches.filter(
    (b) => b.status === "WAITING"
  ).length;

  const ready = batches.filter(
    (b) => b.status === "READY"
  ).length;

  const processing = batches.filter(
    (b) => b.status === "PROCESSING"
  ).length;

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen space-y-6">

        {/* HEADER */}
        <div className="bg-white rounded-xl shadow p-5 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              Olive Batches
            </h1>

            <p className="text-gray-500 text-sm">
              Manage olive waiting & production flow
            </p>
          </div>

          <div className="bg-green-600 text-white px-4 py-2 rounded-lg">
            Total: {total}
          </div>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          <div className="bg-white p-4 rounded-xl shadow border-l-4 border-gray-500">
            <p className="text-gray-500 text-sm">
              Total
            </p>

            <h2 className="text-2xl font-bold">
              {total}
            </h2>
          </div>

          <div className="bg-yellow-100 p-4 rounded-xl shadow border-l-4 border-yellow-500">
            <p className="text-gray-600 text-sm">
              Waiting
            </p>

            <h2 className="text-2xl font-bold">
              {waiting}
            </h2>
          </div>

          <div className="bg-blue-100 p-4 rounded-xl shadow border-l-4 border-blue-500">
            <p className="text-gray-600 text-sm">
              Processing
            </p>

            <h2 className="text-2xl font-bold">
              {processing}
            </h2>
          </div>

          <div className="bg-green-100 p-4 rounded-xl shadow border-l-4 border-green-500">
            <p className="text-gray-600 text-sm">
              Ready
            </p>

            <h2 className="text-2xl font-bold">
              {ready}
            </h2>
          </div>

        </div>

        {/* FORM */}
        <div className="bg-white rounded-xl shadow p-5 space-y-4">

          <h2 className="font-semibold text-gray-700">
            Create Olive Batch
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

            <input
              placeholder="Customer Name"
              className="border p-2 rounded-lg"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Quantity (kg)"
              className="border p-2 rounded-lg"
              value={form.quantity}
              onChange={(e) =>
                setForm({
                  ...form,
                  quantity: e.target.value,
                })
              }
            />

            <select
              className="border p-2 rounded-lg"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value,
                })
              }
            >
              <option value="WAITING">
                Waiting
              </option>

              <option value="PROCESSING">
                Processing
              </option>

              <option value="READY">
                Ready
              </option>
            </select>

          </div>

          <button
            onClick={handleCreate}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
          >
            Create Batch
          </button>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl shadow overflow-hidden">

          <div className="p-4 border-b font-semibold">
            Batch List
          </div>

          <table className="w-full text-sm">

            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3 text-left">
                  Customer
                </th>

                <th className="p-3 text-center">
                  Quantity
                </th>

                <th className="p-3 text-center">
                  Status
                </th>

                <th className="p-3 text-center">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="p-6 text-center"
                  >
                    Loading...
                  </td>
                </tr>
              ) : batches.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="p-6 text-center text-gray-500"
                  >
                    No batches found
                  </td>
                </tr>
              ) : (
                batches.map((b, i) => (
                  <tr
                    key={b._id}
                    className={`border-t ${
                      i % 2 === 0
                        ? "bg-white"
                        : "bg-gray-50"
                    }`}
                  >
                    <td className="p-3 font-medium">
                      {b.customerName}
                    </td>

                    <td className="p-3 text-center">
                      {b.quantityKg} kg
                    </td>

                    <td className="p-3 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          b.status === "READY"
                            ? "bg-green-200 text-green-800"
                            : b.status === "PROCESSING"
                            ? "bg-blue-200 text-blue-800"
                            : "bg-yellow-200 text-yellow-800"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>

                    <td className="p-3 text-center flex justify-center gap-2">

                      <button
                        onClick={() =>
                          handleSendToMill(b._id)
                        }
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
                      >
                        Send To Mill
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(b._id)
                        }
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
                      >
                        Delete
                      </button>

                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </div>
    </MainLayout>
  );
}
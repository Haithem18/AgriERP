import { useEffect, useState } from "react";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";

export default function OliveMill() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);

  // =========================
  // FETCH
  // =========================
  const fetchMill = async () => {
    try {
      setLoading(true);

      const res = await API.get("/olive-mill");

      setBatches(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log(err);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMill();
  }, []);

  // =========================
  // START PROCESSING
  // =========================
  const handleStart = async (id) => {
    try {
      await API.put(`/olive-mill/start/${id}`);

      fetchMill();
    } catch (err) {
      console.log(err);
      alert("Start failed");
    }
  };

  // =========================
  // FINISH PROCESSING
  // =========================
  const handleFinish = async (id) => {
    try {
      await API.put(`/olive-mill/finish/${id}`);

      fetchMill();
    } catch (err) {
      console.log(err);
      alert("Finish failed");
    }
  };

  // =========================
  // KPI
  // =========================
  const total = batches.length;

  const waiting = batches.filter(
    (b) => b.status === "WAITING"
  ).length;

  const processing = batches.filter(
    (b) => b.status === "PROCESSING"
  ).length;

  const done = batches.filter(
    (b) => b.status === "DONE"
  ).length;

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen space-y-6">

        {/* HEADER */}
        <div className="bg-white rounded-xl shadow p-5 flex justify-between items-center">

          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Olive Mill
            </h1>

            <p className="text-gray-500 text-sm">
              Olive processing workflow
            </p>
          </div>

          <div className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold">
            Total: {total}
          </div>

        </div>

        {/* KPI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div className="bg-yellow-100 border-l-4 border-yellow-500 p-5 rounded-xl shadow">
            <p className="text-gray-700 text-sm">
              Waiting
            </p>

            <h2 className="text-3xl font-bold">
              {waiting}
            </h2>
          </div>

          <div className="bg-blue-100 border-l-4 border-blue-500 p-5 rounded-xl shadow">
            <p className="text-gray-700 text-sm">
              Processing
            </p>

            <h2 className="text-3xl font-bold">
              {processing}
            </h2>
          </div>

          <div className="bg-green-100 border-l-4 border-green-500 p-5 rounded-xl shadow">
            <p className="text-gray-700 text-sm">
              Done
            </p>

            <h2 className="text-3xl font-bold">
              {done}
            </h2>
          </div>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl shadow overflow-hidden">

          <div className="p-4 border-b font-semibold text-gray-700">
            Mill Queue
          </div>

          <table className="w-full text-sm">

            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3 text-left">
                  Batch Code
                </th>

                <th className="p-3 text-left">
                  Source
                </th>

                <th className="p-3 text-center">
                  Quantity
                </th>

                <th className="p-3 text-center">
                  Status
                </th>

                <th className="p-3 text-center">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-6 text-center"
                  >
                    Loading...
                  </td>
                </tr>
              ) : batches.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-6 text-center text-gray-500"
                  >
                    No olive batches in mill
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
                      {b.batchCode}
                    </td>

                    <td className="p-3">
                      {b.source}
                    </td>

                    <td className="p-3 text-center">
                      {b.oliveQuantityKg} KG
                    </td>

                    <td className="p-3 text-center">

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          b.status === "DONE"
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

                      {b.status === "WAITING" && (
                        <button
                          onClick={() =>
                            handleStart(b._id)
                          }
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
                        >
                          Start
                        </button>
                      )}

                      {b.status === "PROCESSING" && (
                        <button
                          onClick={() =>
                            handleFinish(b._id)
                          }
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg"
                        >
                          Finish
                        </button>
                      )}

                      {b.status === "DONE" && (
                        <span className="text-green-700 font-semibold">
                          Completed
                        </span>
                      )}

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
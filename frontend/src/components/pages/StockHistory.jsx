import { useEffect, useState } from "react";
import API from "../services/api";
import MainLayout from "../layout/MainLayout";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

export default function StockHistory() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [selectedDate, setSelectedDate] = useState(null);

  // =========================
  // FETCH DATA
  // =========================
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await API.get("/stock-history");
        setHistory(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
        setHistory([]);
      }
    };

    fetchHistory();
  }, []);

  // =========================
  // SAFE DATA
  // =========================
  const safeHistory = Array.isArray(history) ? history : [];

  // =========================
  // FILTER TYPE
  // =========================
  const filtered =
    filter === "ALL"
      ? safeHistory
      : safeHistory.filter((h) => h.type === filter);

  // =========================
  // FILTER BY DATE
  // =========================
  const finalData = selectedDate
    ? filtered.filter((item) => {
        if (!item?.createdAt) return false;
        return (
          new Date(item.createdAt).toDateString() ===
          selectedDate.toDateString()
        );
      })
    : filtered;

  // =========================
  // GROUP BY DAY
  // =========================
  const grouped = (finalData || []).reduce((acc, item) => {
    if (!item?.createdAt) return acc;

    const date = new Date(item.createdAt).toDateString();

    if (!acc[date]) acc[date] = [];
    acc[date].push(item);

    return acc;
  }, {});

  // =========================
  // EXPORT ONLY SELECTED DAY
  // =========================
  const exportPDF = () => {
    if (!selectedDate) {
      alert("Please select a day first");
      return;
    }

    const dayData = filtered.filter((item) => {
      if (!item?.createdAt) return false;

      return (
        new Date(item.createdAt).toDateString() ===
        selectedDate.toDateString()
      );
    });

    if (dayData.length === 0) {
      alert("No data for this selected day");
      return;
    }

    const doc = new jsPDF();

    doc.text(
      `Stock History - ${selectedDate.toDateString()}`,
      14,
      10
    );

    const tableData = dayData.map((h) => [
      h.productName || "",
      h.type || "",
      h.oldQty || 0,
      h.newQty || 0,
      h.changeQty || 0,
      h.createdAt ? new Date(h.createdAt).toLocaleTimeString() : "",
    ]);

    autoTable(doc, {
      head: [["Product", "Type", "Old", "New", "Change", "Time"]],
      body: tableData,
    });

    doc.save(
      `stock-history-${selectedDate.toISOString().split("T")[0]}.pdf`
    );
  };

  // =========================
  // STYLE
  // =========================
  const getColor = (type) => {
    switch (type) {
      case "CREATE":
        return "text-green-600";
      case "UPDATE":
        return "text-yellow-600";
      case "DELETE":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  // =========================
  // UI
  // =========================
  return (
    <MainLayout>
      <div className="p-4 space-y-6">

        {/* HEADER */}
        <div className="flex justify-between items-center bg-white p-4 rounded shadow">
          <h1 className="text-xl font-bold">Stock History</h1>

          <button
            onClick={exportPDF}
            disabled={!selectedDate}
            className={`px-4 py-2 rounded text-white transition ${
              selectedDate
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            📄 Export Selected Day
          </button>
        </div>

        {/* CALENDAR */}
        <div className="bg-white p-4 rounded shadow">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold">Filter by Date</h2>

            {selectedDate && (
              <button
                onClick={() => setSelectedDate(null)}
                className="text-red-500 text-sm"
              >
                Clear
              </button>
            )}
          </div>

          <Calendar
            onClickDay={(value) => setSelectedDate(value)}
            className="border-none"
          />
        </div>

        {/* FILTER BUTTONS */}
        <div className="flex gap-2">
          {["ALL", "CREATE", "UPDATE", "DELETE"].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-3 py-1 rounded border ${
                filter === type ? "bg-gray-900 text-white" : ""
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* DATA */}
        {Object.keys(grouped).length === 0 ? (
          <p className="text-gray-500">No history found</p>
        ) : (
          Object.entries(grouped).map(([date, items]) => (
            <div key={date} className="bg-white rounded shadow">

              <div className="p-3 border-b bg-gray-50 font-semibold">
                {date}
              </div>

              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2">Product</th>
                    <th className="p-2">Type</th>
                    <th className="p-2">Old</th>
                    <th className="p-2">New</th>
                    <th className="p-2">Change</th>
                    <th className="p-2">Time</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((h) => (
                    <tr key={h._id} className="text-center border-t">
                      <td className="p-2">{h.productName}</td>
                      <td className={`p-2 font-semibold ${getColor(h.type)}`}>
                        {h.type}
                      </td>
                      <td className="p-2">{h.oldQty}</td>
                      <td className="p-2">{h.newQty}</td>
                      <td className="p-2">{h.changeQty}</td>
                      <td className="p-2">
                        {h.createdAt
                          ? new Date(h.createdAt).toLocaleTimeString()
                          : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

            </div>
          ))
        )}

      </div>
    </MainLayout>
  );
}

import { useEffect, useState } from "react";
import MainLayout from "../layout/MainLayout";
import API from "../services/api";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function StockCalendar() {
  const [days, setDays] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  // =========================
  // FETCH DATA
  // =========================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get("/stock-history/daily-stock");
        setDays(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
        setDays([]);
      }
    };

    fetchData();
  }, []);

  // =========================
  // FORMAT DATE (SAFE)
  // =========================
  const formatDate = (date) => {
    return new Date(date).toISOString().split("T")[0];
  };

  // =========================
  // CLICK DAY (FIXED + ROBUST)
  // =========================
  const handleDayClick = (date) => {
    const clicked = new Date(date).toISOString().split("T")[0];

    const found = days.find((item) => {
      if (!item?.date) return false;

      const itemDate = new Date(item.date).toISOString().split("T")[0];
      return itemDate === clicked;
    });

    // FORCE CLEAN STRUCTURE
    if (!found) {
      setSelectedDay(null);
      return;
    }

    setSelectedDay({
      date: found.date,
      snapshot: Array.isArray(found.snapshot) ? found.snapshot : [],
    });
  };

  // =========================
  // CALENDAR COLORS
  // =========================
  const tileClassName = ({ date }) => {
    const d = new Date(date).toISOString().split("T")[0];

    const found = days.find((item) => {
      if (!item?.date) return false;
      return new Date(item.date).toISOString().split("T")[0] === d;
    });

    if (!found) return "";

    const total = found.snapshot?.length || 0;

    if (total > 5) return "calendar-good";
    if (total > 0) return "calendar-warning";
    return "calendar-bad";
  };

  // =========================
  // EXPORT PDF (ONLY SELECTED DAY)
  // =========================
  const exportDayPDF = () => {
    if (!selectedDay || !Array.isArray(selectedDay.snapshot)) {
      alert("⚠️ Please select a valid day");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text(`Stock Report - ${selectedDay.date}`, 14, 15);

    const tableData = selectedDay.snapshot.map((item) => [
      item.productName || "",
      item.quantity || 0,
      item.unit || "",
    ]);

    autoTable(doc, {
      startY: 25,
      head: [["Product", "Quantity", "Unit"]],
      body: tableData,
      theme: "grid",
      styles: { fontSize: 10 },
      headStyles: { fillColor: [34, 197, 94] },
    });

    doc.save(`stock-report-${selectedDay.date}.pdf`);
  };

  // =========================
  // UI
  // =========================
  return (
    <MainLayout>
      <div className="p-6">

        {/* HEADER */}
        <div className="bg-white p-4 rounded shadow mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">
            📅 Stock Calendar
          </h1>

          {/* EXPORT BUTTON */}
          <button
            onClick={exportDayPDF}
            disabled={!selectedDay}
            className={`px-4 py-2 rounded text-white transition ${
              selectedDay
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            📄 Export PDF
          </button>
        </div>

        {/* CALENDAR */}
        <div className="bg-white p-4 rounded shadow">
          <Calendar
            onClickDay={handleDayClick}
            tileClassName={tileClassName}
            className="border-none w-full"
          />
        </div>

        {/* DETAILS */}
        <div className="mt-6 bg-white p-6 rounded shadow">
          {selectedDay ? (
            <>
              <h2 className="text-xl font-bold mb-4">
                📦 Stock for {selectedDay.date}
              </h2>

              <table className="w-full border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-2">Product</th>
                    <th className="p-2">Quantity</th>
                    <th className="p-2">Unit</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedDay.snapshot.map((item, index) => (
                    <tr key={index} className="text-center border-t">
                      <td className="p-2">{item.productName}</td>
                      <td className="p-2">{item.quantity}</td>
                      <td className="p-2">{item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p className="text-gray-500">
              Click a day to view stock snapshot
            </p>
          )}
        </div>

      </div>

      {/* STYLES */}
      <style>{`
        .calendar-good {
          background: #22c55e !important;
          color: white !important;
          border-radius: 6px;
        }

        .calendar-warning {
          background: #facc15 !important;
          color: black !important;
          border-radius: 6px;
        }

        .calendar-bad {
          background: #ef4444 !important;
          color: white !important;
          border-radius: 6px;
        }

        .react-calendar {
          border: none;
          width: 100%;
        }

        .react-calendar__tile {
          padding: 12px !important;
        }
      `}</style>

    </MainLayout>
  );
}

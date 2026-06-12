import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../services/api";
import MainLayout from "../../layout/MainLayout";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function ClientTransactionsByClient() {
  const { id } = useParams();

  const [transactions, setTransactions] = useState([]);
  const [client, setClient] = useState(null);

  const fetchClient = async () => {
    try {
      const res = await API.get(`/clients/${id}`);
      setClient(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await API.get("/client-transactions");

      const filtered = (res.data || []).filter(
        (t) => t.clientId?._id === id || t.clientId === id
      );

      setTransactions(filtered);
    } catch (err) {
      console.log(err);
      setTransactions([]);
    }
  };

  useEffect(() => {
    fetchClient();
    fetchTransactions();
  }, [id]);

  const totalSell = transactions
    .filter((t) => t.type === "SELL_TO_CLIENT")
    .reduce((sum, t) => sum + t.quantity * t.price, 0);

  const totalBuy = transactions
    .filter((t) => t.type === "BUY_FROM_CLIENT")
    .reduce((sum, t) => sum + t.quantity * t.price, 0);

  const balance = totalSell - totalBuy;

  const bufferToBase64 = (buffer) => {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const exportInvoice = async (t) => {
    const doc = new jsPDF();

    const response = await fetch("/fonts/Amiri-Regular.ttf");
    const fontBuffer = await response.arrayBuffer();

    doc.addFileToVFS("Amiri-Regular.ttf", bufferToBase64(fontBuffer));
    doc.addFont("Amiri-Regular.ttf", "Amiri", "normal");
    doc.setFont("Amiri");

    const subtotal = Number(t.quantity) * Number(t.price);
    const tva = subtotal * 0.19;
    const total = subtotal + tva;

    doc.setFillColor(0, 90, 60);
    doc.rect(0, 0, 210, 32, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text("AGRI ERP", 14, 18);
    doc.text("FACTURE", 190, 18, { align: "right" });

    doc.setTextColor(0, 0, 0);

    doc.roundedRect(14, 40, 182, 30, 3, 3);

    doc.text(`Client : ${client?.name || "-"}`, 18, 50);
    doc.text(`Téléphone : ${client?.phone || "-"}`, 18, 58);

    doc.text(`Date : ${new Date().toLocaleDateString()}`, 190, 50, {
      align: "right",
    });

    doc.text(`Adresse : ${client?.address || "-"}`, 190, 58, {
      align: "right",
    });

    autoTable(doc, {
      startY: 80,
      head: [["Produit", "Qté", "Prix HT", "Total HT"]],
      body: [
        [
          t.productId?.productName || "-",
          t.quantity,
          `${t.price} TND`,
          `${subtotal.toFixed(2)} TND`,
        ],
      ],
      theme: "grid",
    });

    const finalY = doc.lastAutoTable.finalY + 12;

    doc.text(
      `TOTAL TTC : ${total.toFixed(2)} TND`,
      190,
      finalY + 30,
      { align: "right" }
    );

    window.open(doc.output("bloburl"));
  };

  return (
    <MainLayout>
      <div className="p-6 bg-gray-100 min-h-screen space-y-6">

        {/* HEADER (same style as SupplierTransactions) */}
        <div className="bg-white p-4 rounded shadow flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-800">
              Client Statement
            </h1>
            <p className="text-sm text-gray-500">
              {client?.name} - {client?.phone}
            </p>
          </div>
        </div>

        {/* KPI (same style as SupplierTransactions) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
            <p className="text-gray-500">Total Sales</p>
            <h2 className="text-2xl font-bold">
              {totalSell.toFixed(2)} TND
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-red-500">
            <p className="text-gray-500">Total Purchases</p>
            <h2 className="text-2xl font-bold">
              {totalBuy.toFixed(2)} TND
            </h2>
          </div>

          <div className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
            <p className="text-gray-500">Balance</p>
            <h2 className="text-2xl font-bold">
              {balance.toFixed(2)} TND
            </h2>
          </div>

        </div>

        {/* TABLE */}
        <div className="bg-white rounded shadow overflow-hidden">

          <div className="p-4 border-b font-semibold text-gray-700">
            Transactions History
          </div>

          <table className="w-full text-sm">

            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3 text-left">Product</th>
                <th className="p-3 text-center">Type</th>
                <th className="p-3 text-center">Qty</th>
                <th className="p-3 text-center">Price</th>
                <th className="p-3 text-center">Total</th>
                <th className="p-3 text-center">Date</th>
                <th className="p-3 text-center">Invoice</th>
              </tr>
            </thead>

            <tbody>

              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-6 text-center text-gray-500">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t._id} className="border-t hover:bg-gray-50">

                    <td className="p-3">
                      {t.productId?.productName}
                    </td>

                    <td className="p-3 text-center">
                      {t.type === "SELL_TO_CLIENT" ? "SALE" : "PURCHASE"}
                    </td>

                    <td className="p-3 text-center">{t.quantity}</td>
                    <td className="p-3 text-center">{t.price}</td>

                    <td className="p-3 text-center font-semibold">
                      {(t.quantity * t.price).toFixed(2)}
                    </td>

                    <td className="p-3 text-center text-gray-500">
                      {t.createdAt
                        ? new Date(t.createdAt).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => exportInvoice(t)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded"
                      >
                        Factura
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

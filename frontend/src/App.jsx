import { Routes, Route } from "react-router-dom";

import Stock from "./components/pages/Stock";
import CreateStock from "./components/pages/CreateStock";
import EditStock from "./components/pages/EditStock";
import StockHistory from "./components/pages/StockHistory";
import Dashboard from "./components/pages/Dashboard";
import StockChart from "./components/pages/StockChart";
import StockCalendar from "./components/pages/StockCalendar";

import Clients from "./components/pages/clients/Clients";
import Suppliers from "./components/pages/suppliers/Suppliers";

import ClientTransactions from "./components/pages/clients/ClientTransactions";
import ClientTransactionsByClient from "./components/pages/clients/ClientTransactionsByClient";

import SupplierTransactions from "./components/pages/suppliers/SupplierTransactions";

import Reports from "./components/pages/reports/Reports";

// =========================
// OLIVE MILL
// =========================
import OilStock from "./components/pages/oilStock/OilStock";
import OliveBatch from "./components/pages/oliveBatch/OliveBatch";
import OliveMill from "./components/pages/oliveMill/OliveMill";


import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <>
      <Routes>

        <Route path="/" element={<h1>Home Page</h1>} />

        {/* INVENTORY */}
        <Route path="/stock" element={<Stock />} />
        <Route path="/create-stock" element={<CreateStock />} />
        <Route path="/edit-stock/:id" element={<EditStock />} />
        <Route path="/stock-history" element={<StockHistory />} />
        <Route path="/stock-chart" element={<StockChart />} />
        <Route path="/stock-calendar" element={<StockCalendar />} />

        {/* SALES */}
        <Route path="/clients" element={<Clients />} />

        <Route
          path="/client-transactions"
          element={<ClientTransactions />}
        />

        <Route
          path="/client-transactions/:id"
          element={<ClientTransactionsByClient />}
        />

        {/* PURCHASES */}
        <Route path="/suppliers" element={<Suppliers />} />

        <Route
          path="/supplier-transactions"
          element={<SupplierTransactions />}
        />

        {/* OLIVE MILL */}
        <Route path="/olive-batch" element={<OliveBatch />} />

        <Route path="/olive-mill" element={<OliveMill />} />



        <Route path="/oil-stock" element={<OilStock />} />

        {/* REPORTS */}
        <Route path="/reports" element={<Reports />} />

        {/* DASHBOARD */}
        <Route path="/dashboard" element={<Dashboard />} />

      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={2000}
      />
    </>
  );
}

export default App;
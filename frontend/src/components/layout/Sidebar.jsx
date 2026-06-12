// ===============================
// SIDEBAR.jsx
// ===============================
import { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Boxes,
  Plus,
  History,
  BarChart3,
  Users,
  HandCoins,
  Truck,
  ShoppingCart,
  FileBarChart,
  Wheat,
  Droplets,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

export default function Sidebar() {
  const [oliveOpen, setOliveOpen] = useState(false);

  const linkClass =
    "flex items-center gap-2 p-2 rounded hover:bg-gray-800 transition";

  const sectionClass =
    "text-xs uppercase text-gray-400 mt-5 mb-2 px-2 font-semibold tracking-wider";

  return (
    <div className="fixed top-0 left-0 h-screen w-64 bg-gray-900 text-white flex flex-col">

      {/* HEADER */}
      <div className="p-5 text-xl font-bold border-b border-gray-700">
        AgriERP
      </div>

      {/* MENU */}
      <nav className="flex-1 p-4 overflow-y-auto">

        {/* DASHBOARD */}
        <NavLink to="/dashboard" className={linkClass}>
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        {/* INVENTORY */}
        <div className={sectionClass}>Inventory</div>

        <NavLink to="/stock" className={linkClass}>
          <Boxes size={18} />
          Stock
        </NavLink>

        <NavLink to="/create-stock" className={linkClass}>
          <Plus size={18} />
          Add Stock
        </NavLink>

        <NavLink to="/stock-history" className={linkClass}>
          <History size={18} />
          History
        </NavLink>

        <NavLink to="/stock-chart" className={linkClass}>
          <BarChart3 size={18} />
          Chart
        </NavLink>

        {/* SALES */}
        <div className={sectionClass}>Sales</div>

        <NavLink to="/clients" className={linkClass}>
          <Users size={18} />
          Clients
        </NavLink>

        <NavLink to="/client-transactions" className={linkClass}>
          <HandCoins size={18} />
          Transactions
        </NavLink>

        {/* PURCHASES */}
        <div className={sectionClass}>Purchases</div>

        <NavLink to="/suppliers" className={linkClass}>
          <Truck size={18} />
          Suppliers
        </NavLink>

        <NavLink to="/supplier-transactions" className={linkClass}>
          <ShoppingCart size={18} />
          Purchases
        </NavLink>

        {/* OLIVE MILL */}
        <div className={sectionClass}>Olive Mill</div>

        <button
          onClick={() => setOliveOpen(!oliveOpen)}
          className="w-full flex items-center justify-between p-2 rounded hover:bg-gray-800 transition"
        >
          <div className="flex items-center gap-2">
            <Wheat size={18} />
            Olive Mill
          </div>

          {oliveOpen ? (
            <ChevronDown size={16} />
          ) : (
            <ChevronRight size={16} />
          )}
        </button>

        {oliveOpen && (
          <div className="ml-7 mt-2 flex flex-col gap-1">

            <NavLink
              to="/olive-batch"
              className="flex items-center gap-2 p-2 text-sm rounded hover:bg-gray-800 transition"
            >
              <Wheat size={15} />
              Olive Batches
            </NavLink>

            <NavLink
              to="/oil-stock"
              className="flex items-center gap-2 p-2 text-sm rounded hover:bg-gray-800 transition"
            >
              <Droplets size={15} />
              Oil Stock
            </NavLink>

          </div>
        )}

        {/* REPORTS */}
        <div className={sectionClass}>Reports</div>

        <NavLink to="/reports" className={linkClass}>
          <FileBarChart size={18} />
          Reports
        </NavLink>

      </nav>

      {/* FOOTER */}
      <div className="p-4 border-t border-gray-700 text-sm text-gray-400">
        v1.0
      </div>

    </div>
  );
}
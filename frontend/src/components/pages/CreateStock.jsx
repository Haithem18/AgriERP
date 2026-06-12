import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import { createStock } from "../services/stockService";

export default function CreateStock() {
  const [form, setForm] = useState({
    productName: "",
    quantity: "",
    unit: ""
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ❌ LOGIC NOT CHANGED
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await createStock(form);

      if (res) {
        setTimeout(() => {
          navigate("/stock", { replace: true });
        }, 50);
      }

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <MainLayout>

      {/* ODOO HEADER */}
      <div className="bg-white p-4 rounded shadow mb-6 flex justify-between items-center">

        <h1 className="text-xl font-bold text-gray-800">
          Create Stock
        </h1>

        <button
          onClick={() => navigate("/stock")}
          className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          Back
        </button>

      </div>

      {/* ODOO FORM CONTAINER */}
      <div className="bg-white p-6 rounded shadow max-w-2xl mx-auto">

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* PRODUCT NAME */}
          <div>
            <label className="block text-gray-600 mb-1">
              Product Name
            </label>
            <input
              type="text"
              name="productName"
              placeholder="Enter product name"
              value={form.productName}
              onChange={handleChange}
              className="border p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* QUANTITY */}
          <div>
            <label className="block text-gray-600 mb-1">
              Quantity
            </label>
            <input
              type="number"
              name="quantity"
              placeholder="Enter quantity"
              value={form.quantity}
              onChange={handleChange}
              className="border p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* UNIT */}
          <div>
            <label className="block text-gray-600 mb-1">
              Unit
            </label>
            <input
              type="text"
              name="unit"
              placeholder="kg, L, pcs..."
              value={form.unit}
              onChange={handleChange}
              className="border p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* BUTTON */}
          <div className="flex justify-end gap-2">

            <button
              type="button"
              onClick={() => navigate("/stock")}
              className="px-4 py-2 border rounded hover:bg-gray-100"
            >
              Cancel
            </button>

            <button className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
              Save
            </button>

          </div>

        </form>

      </div>

    </MainLayout>
  );
}

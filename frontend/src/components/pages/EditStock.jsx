import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainLayout from "../layout/MainLayout";
import { getStockById, updateStock } from "../services/stockService";
import { toast } from "react-toastify";

export default function EditStock() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    productName: "",
    quantity: "",
    unit: ""
  });

  // LOAD STOCK
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getStockById(id);
        setForm({
          ...res.data,
          quantity: res.data.quantity.toString() // important
        });
      } catch (err) {
        console.error(err);
        toast.error("Failed to load stock");
      }
    };

    fetchData();
  }, [id]);

  // HANDLE CHANGE
  const handleChange = (e) => {
    let value = e.target.value;

    // ✅ FIX: allow comma and convert to dot
    if (e.target.name === "quantity") {
      value = value.replace(",", ".");
    }

    setForm({
      ...form,
      [e.target.name]: value
    });
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateStock(id, {
        ...form,
        quantity: parseFloat(form.quantity) // ✅ convert to number
      });

      toast.success("Stock updated successfully");
      navigate("/stock");
    } catch (err) {
      console.error(err);
      toast.error("Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <h1 className="text-2xl font-bold mb-4">Edit Stock</h1>

      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          name="productName"
          value={form.productName}
          onChange={handleChange}
          className="border p-2 w-full"
          placeholder="Product name"
        />

        {/* ✅ FIXED INPUT */}
        <input
          name="quantity"
          type="text" // ✅ changed from number → text
          value={form.quantity}
          onChange={handleChange}
          className="border p-2 w-full"
          placeholder="Quantity (ex: 10.5)"
        />

        <select
          name="unit"
          value={form.unit}
          onChange={handleChange}
          className="border p-2 w-full"
        >
          <option value="kg">kg</option>
          <option value="L">L</option>
        </select>

        <button
          disabled={loading}
          className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update"}
        </button>

      </form>
    </MainLayout>
  );
}

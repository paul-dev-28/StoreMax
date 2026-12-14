import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPlus,
  FiTrash2,
  FiShoppingCart,
  FiArrowLeft,
  FiAlertCircle,
} from "react-icons/fi";
import axiosInstance from "../services/api";
import SearchableSelect from "../components/SearchableSelect";

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function CreateSale() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ productId: "", quantity: 1 }]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, prodRes] = await Promise.all([
          axiosInstance.get("/customers"),
          axiosInstance.get("/products"),
        ]);
        setCustomers(custRes.data?.customers || custRes.data || []);
        setProducts(prodRes.data?.products || prodRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load customers or products.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const productMap = useMemo(() => {
    const map = {};
    for (const p of products) map[p._id] = p;
    return map;
  }, [products]);

  const handleItemChange = (index, field, val) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { productId: "", quantity: 1 }]);
  };

  const removeItem = (index) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const grandTotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const prod = productMap[item.productId];
        return sum + (prod ? Number(prod.sellingPrice || 0) * Number(item.quantity || 0) : 0);
      }, 0),
    [items, productMap]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validItems = items.filter((i) => i.productId && Number(i.quantity) > 0);
    if (!customerId) return setError("Please select a customer.");
    if (validItems.length === 0) return setError("Please add at least one product.");

    setSubmitting(true);
    try {
      const payload = {
        customer: customerId,
        paymentStatus: "paid",
        products: validItems.map((i) => ({
          product: i.productId,
          quantity: Number(i.quantity),
        })),
      };
      const res = await axiosInstance.post("/sales", payload, {
        headers: { "Idempotency-Key": crypto.randomUUID() },
      });
      const createdId = res.data?.sale?._id || res.data?._id;
      navigate(createdId ? `/invoices/${createdId}` : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create sale.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-8">
        <div className="animate-shimmer h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 max-[480px]:px-4">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-2 inline-flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-xs font-medium text-[#64748b] hover:text-[#0f172a]"
          >
            <FiArrowLeft size={14} /> Back
          </button>
          <h1 className="m-0 text-2xl font-bold tracking-[-0.02em] text-[#0f172a]">
            Create New Sale
          </h1>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]"
        >
          <FiAlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)] max-[480px]:p-4"
      >
        <div className="mb-6">
          <label className="mb-1.5 block text-xs font-semibold tracking-[0.03em] text-[#475569] uppercase">
            Customer *
          </label>
          <SearchableSelect
            options={customers}
            value={customerId}
            onChange={setCustomerId}
            placeholder="Select customer..."
            searchPlaceholder="Search by name or phone..."
            getOptionLabel={(c) => c.name}
            getOptionSubtext={(c) => c.phone || ""}
            getSearchText={(c) => `${c.name || ""} ${c.phone || ""} ${c.email || ""}`}
            emptyMessage="No matching customers"
            required
          />
        </div>

        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-semibold tracking-[0.03em] text-[#475569] uppercase">
            Items
          </span>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dbeafe] bg-[#eff6ff] px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#dbeafe]"
          >
            <FiPlus size={14} /> Add Product
          </button>
        </div>

        <div className="mb-6 flex flex-col gap-3">
          {items.map((item, idx) => {
            const selectedProd = productMap[item.productId];
            const maxStock = selectedProd ? Number(selectedProd.quantity || 0) : undefined;
            const subtotal = selectedProd
              ? Number(selectedProd.sellingPrice || 0) * Number(item.quantity || 0)
              : 0;

            return (
              <div
                key={idx}
                className="grid grid-cols-[1fr_100px_110px_36px] items-center gap-3 rounded-xl border border-[#f1f5f9] bg-[#f8fafc] p-3 max-[640px]:grid-cols-1"
              >
                <SearchableSelect
                  options={products}
                  value={item.productId}
                  onChange={(val) => handleItemChange(idx, "productId", val)}
                  placeholder="Select product..."
                  searchPlaceholder="Search product or category..."
                  getOptionLabel={(p) => p.name}
                  getOptionSubtext={(p) =>
                    `${formatCurrency(p.sellingPrice)} · ${p.quantity ?? 0} left`
                  }
                  getSearchText={(p) =>
                    `${p.name || ""} ${p.category || ""} ${p.sku || ""}`
                  }
                  isOptionDisabled={(p) => Number(p.quantity || 0) <= 0}
                  emptyMessage="No matching products"
                  required
                />

                <input
                  type="number"
                  min={1}
                  max={maxStock}
                  value={item.quantity}
                  onChange={(e) => handleItemChange(idx, "quantity", e.target.value)}
                  aria-label="Quantity"
                  className="w-full rounded-xl border border-[#e2e8f0] bg-white px-3 py-2.5 text-sm font-medium text-[#0f172a] outline-none focus:border-[#2563EB] focus:ring-3 focus:ring-[#2563EB]/12"
                />

                <div className="text-right text-sm font-semibold text-[#0f172a] max-[640px]:text-left">
                  {formatCurrency(subtotal)}
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={items.length === 1}
                  aria-label="Remove item"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-[#94a3b8] transition-colors hover:bg-[#fee2e2] hover:text-[#dc2626] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <FiTrash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#f1f5f9] pt-5">
          <div>
            <span className="block text-xs font-medium text-[#64748b]">Grand Total</span>
            <span className="text-2xl font-bold text-[#0f172a]">
              {formatCurrency(grandTotal)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border-none bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.28)] transition-all hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiShoppingCart size={16} />
            {submitting ? "Creating Sale..." : "Complete Sale"}
          </button>
        </div>
      </form>
    </div>
  );
}
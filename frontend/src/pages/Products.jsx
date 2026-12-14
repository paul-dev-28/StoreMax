import { useState, useEffect } from "react";
import { FiPackage, FiSearch, FiEdit2, FiTrash2 } from "react-icons/fi";
import api from "../services/api";

const emptyForm = {
  name: "",
  category: "",
  purchasePrice: "",
  sellingPrice: "",
  quantity: "",
};

const getStockVariant = (qty) => {
  if (qty >= 20) return "bg-[#dcfce7] text-[#16a34a]";
  if (qty >= 10) return "bg-[#fef9c3] text-[#a16207]";
  return "bg-[#fee2e2] text-[#dc2626]";
};

function SkeletonRow() {
  return (
    <tr aria-hidden="true">
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[160px] rounded-[6px]" />
      </td>
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[90px] rounded-[6px]" />
      </td>
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[70px] rounded-[6px]" />
      </td>
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[70px] rounded-[6px]" />
      </td>
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[52px] rounded-[6px]" />
      </td>
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[120px] rounded-[6px]" />
      </td>
    </tr>
  );
}

function EmptyState({ hasSearch }) {
  return (
    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
      <FiPackage className="mb-4 text-[#cbd5e1]" size={40} aria-hidden="true" />
      <p className="m-0 mb-1.5 text-[0.9375rem] font-semibold text-[#475569]">
        {hasSearch ? "No products match your search." : "No products added yet."}
      </p>
      <p className="m-0 text-sm text-[#94a3b8]">
        {hasSearch
          ? "Try a different search term or clear the search."
          : "Add your first product using the form above."}
      </p>
    </div>
  );
}

const inputClass =
  "box-border w-full rounded-[10px] border border-[#e2e8f0] bg-white px-3.5 py-2.5 font-inherit text-[0.9375rem] text-[#0f172a] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[#94a3b8] focus:border-[#2563EB] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)]";

function Products() {
  const [products, setProducts]     = useState([]);
  const [form, setForm]             = useState(emptyForm);
  const [editingId, setEditingId]   = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [formError, setFormError]   = useState("");
  const [search, setSearch]         = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (err) {
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
      } else {
        await api.post("/products", form);
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchProducts();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name:          product.name,
      category:      product.category,
      purchasePrice: product.purchasePrice,
      sellingPrice:  product.sellingPrice,
      quantity:      product.quantity,
    });
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      setError("Failed to delete product.");
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-[1280px] px-10 max-[900px]:px-6 max-[640px]:px-4">
      {/* Page Header */}
      <div className="mb-7">
        <h1 className="m-0 mb-1.5 text-[1.75rem] font-bold tracking-[-0.025em] text-[#0f172a] max-[640px]:text-2xl">
          Products
        </h1>
        <p className="m-0 text-[0.9375rem] font-normal text-[#64748b]">
          Manage inventory, pricing and stock levels.
        </p>
      </div>

      {/* Add / Edit Form Card */}
      <div className="mb-6 rounded-[18px] border border-[#e2e8f0] bg-white p-7 shadow-[0_8px_24px_rgba(15,23,42,0.05)] max-[640px]:p-5">
        <div className="mb-6">
          <h2 className="m-0 text-base font-semibold text-[#0f172a]">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>
        </div>

        {formError && (
          <p className="m-0 mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
            {formError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Row 1: Name + Category */}
          <div className="mb-4 grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="prod-name">
                Product Name
              </label>
              <input
                id="prod-name"
                className={inputClass}
                name="name"
                placeholder="e.g. Wireless Mouse"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="prod-category">
                Category
              </label>
              <input
                id="prod-category"
                className={inputClass}
                name="category"
                placeholder="e.g. Electronics"
                value={form.category}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Row 2: Purchase Price + Selling Price + Quantity */}
          <div className="mb-4 grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1">
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="prod-purchase">
                Purchase Price (₹)
              </label>
              <input
                id="prod-purchase"
                className={inputClass}
                name="purchasePrice"
                type="number"
                placeholder="0.00"
                value={form.purchasePrice}
                onChange={handleChange}
                required
                min="0"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="prod-selling">
                Selling Price (₹)
              </label>
              <input
                id="prod-selling"
                className={inputClass}
                name="sellingPrice"
                type="number"
                placeholder="0.00"
                value={form.sellingPrice}
                onChange={handleChange}
                required
                min="0"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="prod-qty">
                Quantity
              </label>
              <input
                id="prod-qty"
                className={inputClass}
                name="quantity"
                type="number"
                placeholder="0"
                value={form.quantity}
                onChange={handleChange}
                required
                min="0"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              className="inline-flex cursor-pointer items-center gap-[0.4rem] rounded-full border-none bg-[#2563EB] px-[1.375rem] py-2.5 font-inherit text-[0.9rem] font-semibold text-white outline-none transition-all duration-[250ms] hover:not-disabled:scale-[1.02] hover:not-disabled:bg-[#1D4ED8] hover:not-disabled:shadow-[0_4px_12px_rgba(79,70,229,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transform-none motion-reduce:transition-none"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Saving…" : editingId ? "Update Product" : "Add Product"}
            </button>
            {editingId && (
              <button
                className="inline-flex cursor-pointer items-center rounded-full border border-[#d1d5db] bg-transparent px-5 py-2.5 font-inherit text-[0.9rem] font-medium text-[#374151] outline-none transition-colors duration-[250ms] hover:border-[#9ca3af] hover:bg-[#f8fafc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b7280]"
                type="button"
                onClick={handleCancel}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table Section */}
      <div className="mt-2">
        {/* Search bar */}
        <div className="mb-4">
          <div className="relative max-w-[320px] max-[640px]:max-w-full">
            <FiSearch
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94a3b8]"
              size={15}
              aria-hidden="true"
            />
            <input
              className="box-border w-full rounded-[10px] border border-[#e2e8f0] bg-white py-2.5 pr-3.5 pl-10 font-inherit text-[0.9rem] text-[#0f172a] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[#94a3b8] focus:border-[#2563EB] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)]"
              type="text"
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />
          </div>
        </div>

        {/* Page-level error */}
        {error && (
          <p className="m-0 mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[0.9rem] text-[#dc2626]">
            {error}
          </p>
        )}

        {/* Table */}
        <div className="overflow-x-auto overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Product
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Category
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Purchase Price
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Selling Price
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Stock
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="border-b-0 p-0">
                    <EmptyState hasSearch={search.length > 0} />
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr
                    key={p._id}
                    className="group transition-colors duration-150 hover:bg-[#f8fafc]"
                  >
                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <div className="flex items-center gap-2.5">
                        <FiPackage
                          className="shrink-0 text-[#2563EB]"
                          size={15}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#0f172a]">{p.name}</span>
                      </div>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#f1f5f9] px-2.5 py-[0.2rem] text-[0.775rem] font-medium text-[#475569]">
                        {p.category}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="text-sm text-[#64748b]">₹{p.purchasePrice}</span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="text-[0.9375rem] font-semibold text-[#16a34a]">
                        ₹{p.sellingPrice}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span
                        className={`inline-flex min-w-[48px] items-center justify-center whitespace-nowrap rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold ${getStockVariant(
                          p.quantity
                        )}`}
                      >
                        {p.quantity}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex cursor-pointer items-center gap-[0.35rem] whitespace-nowrap rounded-full border border-[#fcd34d] bg-transparent px-[0.85rem] py-[0.35rem] font-inherit text-[0.8125rem] font-medium text-[#b45309] outline-none transition-all duration-[250ms] hover:scale-[1.03] hover:border-[#f59e0b] hover:bg-[#fffbeb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transform-none motion-reduce:transition-none"
                          onClick={() => handleEdit(p)}
                          aria-label={`Edit ${p.name}`}
                        >
                          <FiEdit2 size={12} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          className="inline-flex cursor-pointer items-center gap-[0.35rem] whitespace-nowrap rounded-full border border-[#fca5a5] bg-transparent px-[0.85rem] py-[0.35rem] font-inherit text-[0.8125rem] font-medium text-[#dc2626] outline-none transition-all duration-[250ms] hover:scale-[1.03] hover:border-[#ef4444] hover:bg-[#fef2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transform-none motion-reduce:transition-none"
                          onClick={() => handleDelete(p._id)}
                          aria-label={`Delete ${p.name}`}
                        >
                          <FiTrash2 size={12} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Products;
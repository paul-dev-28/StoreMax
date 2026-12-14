import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiUser, FiSearch, FiEdit2, FiTrash2, FiEye } from "react-icons/fi";
import api from "../services/api";

const emptyForm = { name: "", phone: "", address: "" };

function SkeletonRow() {
  return (
    <tr aria-hidden="true">
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[160px] rounded-[6px]" />
      </td>
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[110px] rounded-[6px]" />
      </td>
      <td className="border-b border-[#f1f5f9] px-5 py-4">
        <div className="animate-shimmer h-[18px] w-[220px] rounded-[6px]" />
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
      <FiUser className="mb-4 text-[#cbd5e1]" size={40} aria-hidden="true" />
      <p className="m-0 mb-1.5 text-[0.9375rem] font-semibold text-[#475569]">
        {hasSearch ? "No matching customers found." : "No customers added yet."}
      </p>
      <p className="m-0 text-sm text-[#94a3b8]">
        {hasSearch
          ? "Try a different name, phone number, or address."
          : "Add your first customer using the form above."}
      </p>
    </div>
  );
}

const inputClass =
  "box-border w-full rounded-[10px] border border-[#e2e8f0] bg-white px-3.5 py-2.5 font-inherit text-[0.9375rem] text-[#0f172a] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[#94a3b8] focus:border-[#2563EB] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)]";

function Customers() {
  const navigate = useNavigate();

  const [customers, setCustomers]   = useState([]);
  const [form, setForm]             = useState(emptyForm);
  const [editingId, setEditingId]   = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [formError, setFormError]   = useState("");
  const [search, setSearch]         = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await api.get("/customers");
      setCustomers(response.data);
    } catch (err) {
      setError("Failed to load customers.");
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
        await api.put(`/customers/${editingId}`, form);
      } else {
        await api.post("/customers", form);
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchCustomers();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save customer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (customer) => {
    setEditingId(customer._id);
    setForm({ name: customer.name, phone: customer.phone, address: customer.address });
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    try {
      await api.delete(`/customers/${id}`);
      fetchCustomers();
    } catch (err) {
      setError("Failed to delete customer.");
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-[1280px] px-10 max-[900px]:px-6 max-[640px]:px-4">
      {/* Page Header */}
      <div className="mb-7">
        <h1 className="m-0 mb-1.5 text-[1.75rem] font-bold tracking-[-0.025em] text-[#0f172a] max-[640px]:text-2xl">
          Customers
        </h1>
        <p className="m-0 text-[0.9375rem] font-normal text-[#64748b]">
          Manage customer information for sales and billing.
        </p>
      </div>

      {/* Add / Edit Form Card */}
      <div className="mb-6 rounded-[18px] border border-[#e2e8f0] bg-white p-7 shadow-[0_8px_24px_rgba(15,23,42,0.05)] max-[640px]:p-5">
        <div className="mb-6">
          <h2 className="m-0 text-base font-semibold text-[#0f172a]">
            {editingId ? "Edit Customer" : "Add New Customer"}
          </h2>
        </div>

        {formError && (
          <p className="m-0 mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
            {formError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Row 1: Name + Phone */}
          <div className="mb-4 grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="cust-name">
                Customer Name
              </label>
              <input
                id="cust-name"
                className={inputClass}
                name="name"
                placeholder="e.g. Rajesh Kumar"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="cust-phone">
                Phone Number
              </label>
              <input
                id="cust-phone"
                className={inputClass}
                name="phone"
                placeholder="e.g. +91-9876543210"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Row 2: Address */}
          <div className="mb-4 grid grid-cols-1 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="cust-address">
                Address
              </label>
              <input
                id="cust-address"
                className={inputClass}
                name="address"
                placeholder="e.g. 42, MG Road, Kolkata, West Bengal"
                value={form.address}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              className="inline-flex cursor-pointer items-center gap-[0.4rem] rounded-full border-none bg-[#2563EB] px-[1.375rem] py-2.5 font-inherit text-[0.9rem] font-semibold text-white outline-none transition-all duration-[250ms] hover:not-disabled:scale-[1.02] hover:not-disabled:bg-[#1D4ED8] hover:not-disabled:shadow-[0_4px_12px_rgba(79,70,229,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transform-none motion-reduce:transition-none"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Saving…" : editingId ? "Update Customer" : "Add Customer"}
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
              placeholder="Search customers…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search customers"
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
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Customer
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Phone
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Address
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="border-b-0 p-0">
                    <EmptyState hasSearch={search.length > 0} />
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr
                    key={c._id}
                    className="group transition-colors duration-150 hover:bg-[#f8fafc]"
                  >
                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <div className="flex items-center gap-2.5">
                        <FiUser
                          className="shrink-0 text-[#2563EB]"
                          size={15}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#0f172a]">{c.name}</span>
                      </div>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="text-[0.9rem] text-[#374151] tabular-nums">
                        {c.phone}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span
                        className="block max-w-[260px] truncate text-sm text-[#64748b] max-[640px]:max-w-[160px]"
                        title={c.address}
                      >
                        {c.address}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex cursor-pointer items-center gap-[0.35rem] whitespace-nowrap rounded-full border border-[#BFDBFE] bg-transparent px-[0.85rem] py-[0.35rem] font-inherit text-[0.8125rem] font-medium text-[#2563EB] outline-none transition-all duration-[250ms] hover:scale-[1.03] hover:border-[#2563EB] hover:bg-[#DBEAFE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transform-none motion-reduce:transition-none"
                          onClick={() => navigate(`/customers/${c._id}`)}
                          aria-label={`View ${c.name}`}
                        >
                          <FiEye size={12} aria-hidden="true" />
                          View
                        </button>
                        <button
                          className="inline-flex cursor-pointer items-center gap-[0.35rem] whitespace-nowrap rounded-full border border-[#fcd34d] bg-transparent px-[0.85rem] py-[0.35rem] font-inherit text-[0.8125rem] font-medium text-[#b45309] outline-none transition-all duration-[250ms] hover:scale-[1.03] hover:border-[#f59e0b] hover:bg-[#fffbeb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transform-none motion-reduce:transition-none"
                          onClick={() => handleEdit(c)}
                          aria-label={`Edit ${c.name}`}
                        >
                          <FiEdit2 size={12} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          className="inline-flex cursor-pointer items-center gap-[0.35rem] whitespace-nowrap rounded-full border border-[#fca5a5] bg-transparent px-[0.85rem] py-[0.35rem] font-inherit text-[0.8125rem] font-medium text-[#dc2626] outline-none transition-all duration-[250ms] hover:scale-[1.03] hover:border-[#ef4444] hover:bg-[#fef2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transform-none motion-reduce:transition-none"
                          onClick={() => handleDelete(c._id)}
                          aria-label={`Delete ${c.name}`}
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

export default Customers;
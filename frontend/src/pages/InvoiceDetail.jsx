import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiDownload,
  FiUser,
  FiFileText,
  FiAlertTriangle,
  FiRefreshCw,
} from "react-icons/fi";
import api from "../services/api";
import generateInvoicePdf from "../utils/generateInvoicePdf";

const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN")}`;

const formatDateTime = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day:    "2-digit",
    month:  "short",
    year:   "numeric",
    hour:   "2-digit",
    minute: "2-digit",
  });
};

const STATUS_BADGE_STYLES = {
  paid:    "bg-[#dcfce7] text-[#16a34a]",
  partial: "bg-[#fef9c3] text-[#a16207]",
  due:     "bg-[#fee2e2] text-[#dc2626]",
};

function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sale, setSale]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  const fetchInvoice = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/sales/${id}`);
      setSale(response.data);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setError("Invoice not found.");
      } else if (status === 400) {
        setError("Invalid invoice ID.");
      } else {
        setError("Failed to load invoice.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBack = () => {
    if (sale?.customer?._id) {
      navigate(`/customers/${sale.customer._id}`);
    } else {
      navigate("/customers");
    }
  };

  const backBtnClass =
    "inline-flex cursor-pointer items-center gap-[0.4rem] rounded-full border border-[#e2e8f0] bg-transparent px-4 py-[0.45rem] font-inherit text-sm font-medium text-[#64748b] outline-none transition-colors duration-200 hover:border-[#cbd5e1] hover:bg-[#f1f5f9] hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]";

  if (loading) {
    return (
      <div className="mx-auto max-w-[860px] px-10 max-[900px]:px-6 max-[640px]:px-4">
        <div className="mb-6 flex items-center justify-between">
          <button className={backBtnClass} onClick={() => navigate("/customers")}>
            <FiArrowLeft size={16} aria-hidden="true" />
            Back
          </button>
        </div>

        <div className="overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          <div className="bg-[#f1f5f9] px-7 pt-7 pb-6">
            <div className="animate-shimmer mb-2 h-7 w-[160px] rounded-[6px]" />
            <div className="animate-shimmer h-3.5 w-[110px] rounded-[6px]" />
          </div>

          <div className="h-px bg-[#e2e8f0]" />

          <div className="grid grid-cols-3 gap-6 px-7 py-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col">
                <div className="animate-shimmer mb-1.5 h-3 w-[70px] rounded-[6px]" />
                <div className="animate-shimmer h-[0.9375rem] w-[110px] rounded-[6px]" />
              </div>
            ))}
          </div>

          <div className="h-px bg-[#e2e8f0]" />

          <div className="overflow-x-auto overflow-hidden border-t border-b border-[#e2e8f0] bg-white">
            <table className="w-full min-w-[480px] border-collapse">
              <thead>
                <tr>
                  <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                    Product
                  </th>
                  <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                    Qty
                  </th>
                  <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                    Unit Price
                  </th>
                  <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} aria-hidden="true">
                    <td className="border-b border-[#f1f5f9] px-5 py-4">
                      <div className="animate-shimmer h-[18px] w-[220px] rounded-[6px]" />
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-4">
                      <div className="animate-shimmer h-[18px] w-[70px] rounded-[6px]" />
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-4">
                      <div className="animate-shimmer h-[18px] w-[110px] rounded-[6px]" />
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-4">
                      <div className="animate-shimmer h-[18px] w-[110px] rounded-[6px]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[860px] px-10 max-[900px]:px-6 max-[640px]:px-4">
        <div className="mb-6 flex items-center justify-between">
          <button className={backBtnClass} onClick={() => navigate("/customers")}>
            <FiArrowLeft size={16} aria-hidden="true" />
            Back to Customers
          </button>
        </div>
        <div
          className="mb-6 flex items-center gap-3.5 rounded-xl border border-[#fecaca] bg-white px-6 py-5"
          role="alert"
        >
          <FiAlertTriangle
            size={20}
            className="shrink-0 text-[#dc2626]"
            aria-hidden="true"
          />
          <p className="m-0 flex-1 text-[0.9375rem] font-medium text-[#0f172a]">
            {error}
          </p>
          <button
            className="inline-flex shrink-0 cursor-pointer items-center gap-[0.4rem] rounded-full border border-[#d1d5db] bg-transparent px-4 py-[0.45rem] font-inherit text-sm font-medium text-[#374151] transition-colors duration-[250ms] hover:border-[#9ca3af] hover:bg-[#f8fafc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            onClick={fetchInvoice}
          >
            <FiRefreshCw size={14} aria-hidden="true" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const invoiceLabel = sale.invoiceNumber || `#${sale._id.slice(-6).toUpperCase()}`;
  const totalQty     = sale.products.reduce((sum, item) => sum + item.quantity, 0);
  const status       = sale.paymentStatus || "paid";

  return (
    <div className="mx-auto max-w-[860px] px-10 max-[900px]:px-6 max-[640px]:px-4 print:max-w-full print:p-0">
      {/* Top bar: back + download */}
      <div className="mb-6 flex items-center justify-between print:hidden">
        <button className={backBtnClass} onClick={handleBack} aria-label="Back to customer">
          <FiArrowLeft size={16} aria-hidden="true" />
          Back to Customer
        </button>

        <button
          className="inline-flex cursor-pointer items-center gap-[0.45rem] rounded-full border-none bg-[#2563EB] px-5 py-[0.55rem] font-inherit text-[0.9rem] font-semibold text-white outline-none transition-all duration-[250ms] hover:scale-[1.02] hover:bg-[#1D4ED8] hover:shadow-[0_4px_12px_rgba(79,70,229,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] motion-reduce:transform-none motion-reduce:transition-none"
          onClick={() => generateInvoicePdf(sale)}
          aria-label="Download PDF invoice"
        >
          <FiDownload size={15} aria-hidden="true" />
          Download PDF
        </button>
      </div>

      {/* Invoice Card */}
      <div className="overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)] print:border-none print:shadow-none">
        {/* Invoice header */}
        <div className="flex items-start justify-between bg-gradient-to-br from-[#2563EB] to-[#3B82F6] px-7 pt-7 pb-6">
          <div>
            <div className="mb-1 text-[1.375rem] font-bold tracking-[-0.02em] text-white max-[640px]:text-lg">
              StoreMax
            </div>
            <div className="text-[0.8125rem] font-normal text-white/75">
              Inventory &amp; Sales Management System
            </div>
          </div>
          <div className="text-right">
            <div className="mb-1 text-xs font-semibold tracking-[0.08em] text-white/70">
              INVOICE
            </div>
            <div className="text-base font-bold tracking-[0.02em] text-white">
              {invoiceLabel}
            </div>
          </div>
        </div>

        <div className="mx-7 h-px bg-[#e2e8f0]" />

        {/* Invoice meta + customer */}
        <div className="grid grid-cols-2 gap-8 px-7 py-6 max-[640px]:grid-cols-1 max-[640px]:gap-5">
          {/* Left: invoice date + status */}
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <span className="text-[0.6875rem] font-semibold tracking-[0.06em] text-[#94a3b8] uppercase">
                Invoice Date
              </span>
              <span className="text-[0.9375rem] font-medium text-[#0f172a]">
                {formatDateTime(sale.createdAt)}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[0.6875rem] font-semibold tracking-[0.06em] text-[#94a3b8] uppercase">
                Payment Status
              </span>
              <span
                className={`inline-flex w-fit items-center whitespace-nowrap rounded-full px-2.5 py-[0.2rem] text-[0.775rem] font-semibold ${
                  STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.paid
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            </div>
          </div>

          {/* Right: bill to */}
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-[0.35rem] text-[0.6875rem] font-semibold tracking-[0.06em] text-[#94a3b8] uppercase">
              <FiUser size={12} className="text-[#2563EB]" aria-hidden="true" />
              Bill To
            </div>
            <div className="mt-[0.1rem] text-base font-semibold text-[#0f172a]">
              {sale.customer.name}
            </div>
            <div className="text-sm leading-normal text-[#64748b]">
              {sale.customer.phone}
            </div>
            <div className="text-sm leading-normal text-[#64748b]">
              {sale.customer.address}
            </div>
          </div>
        </div>

        <div className="mx-7 h-px bg-[#e2e8f0]" />

        {/* Line items table */}
        <div className="overflow-x-auto overflow-hidden border-t border-b border-[#e2e8f0] bg-white">
          <table className="w-full min-w-[480px] border-collapse">
            <thead>
              <tr>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Product
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-center text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Qty
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-right text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Unit Price
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-right text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {sale.products.map((item, index) => {
                const unitPrice = item.priceAtSale ?? item.product?.sellingPrice ?? 0;
                const subtotal  = unitPrice * item.quantity;
                return (
                  <tr
                    key={index}
                    className="group transition-colors duration-150 hover:bg-[#f8fafc]"
                  >
                    <td className="flex items-center gap-2 border-b border-[#f1f5f9] px-5 py-3.5 align-middle text-[0.9rem] font-medium text-[#0f172a] group-last:border-b-0">
                      <FiFileText
                        className="shrink-0 text-[#2563EB]"
                        size={13}
                        aria-hidden="true"
                      />
                      {item.product?.name || "Deleted Product"}
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-3.5 text-center align-middle text-[0.9rem] text-[#64748b] group-last:border-b-0">
                      {item.quantity}
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-3.5 text-right align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      {formatCurrency(unitPrice)}
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-3.5 text-right align-middle text-[0.9rem] font-semibold text-[#16a34a] group-last:border-b-0">
                      {formatCurrency(subtotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex flex-col items-end gap-0 px-7 pt-5 pb-6 max-[640px]:items-stretch">
          <div className="flex w-[260px] items-center justify-between py-1.5 max-[640px]:w-full">
            <span className="text-sm font-normal text-[#64748b]">Total Items</span>
            <span className="text-sm font-medium text-[#0f172a] tabular-nums">
              {totalQty}
            </span>
          </div>
          <div className="my-2.5 h-px w-[260px] bg-[#f1f5f9] max-[640px]:w-full" />
          <div className="flex w-[260px] items-center justify-between pt-2.5 pb-1.5 max-[640px]:w-full">
            <span className="text-base font-bold text-[#0f172a]">Grand Total</span>
            <span className="text-lg font-bold text-[#2563EB] tabular-nums">
              {formatCurrency(sale.totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InvoiceDetail;
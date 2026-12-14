import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiUser,
  FiShoppingCart,
  FiTrendingUp,
  FiCalendar,
  FiAlertTriangle,
  FiRefreshCw,
  FiFileText,
} from "react-icons/fi";
import api from "../services/api";

const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN")}`;

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day:   "2-digit",
    month: "short",
    year:  "numeric",
  });
};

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

const ICON_VARIANT_STYLES = {
  primary: "bg-[#DBEAFE] text-[#2563EB]",
  blue:    "bg-[#dbeafe] text-[#2563eb]",
  success: "bg-[#dcfce7] text-[#16a34a]",
  warning: "bg-[#fef9c3] text-[#ca8a04]",
  danger:  "bg-[#fee2e2] text-[#dc2626]",
};

function StatCard({ label, value, Icon, iconVariant }) {
  return (
    <div className="flex flex-col rounded-[18px] border border-[#e2e8f0] bg-white p-6 transition-all duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] motion-reduce:hover:translate-y-0">
      <div className="mb-5 flex justify-end">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] ${
            ICON_VARIANT_STYLES[iconVariant] || ""
          }`}
        >
          <Icon size={16} aria-hidden="true" />
        </div>
      </div>
      <p className="m-0 mb-2 text-[1.875rem] leading-none font-bold tracking-[-0.025em] text-[#0f172a]">
        {value}
      </p>
      <p className="m-0 text-[0.8125rem] font-medium text-[#64748b]">{label}</p>
    </div>
  );
}

function SkeletonStatCard() {
  return (
    <div
      className="pointer-events-none flex flex-col rounded-[18px] border border-[#e2e8f0] bg-white p-6"
      aria-hidden="true"
    >
      <div className="animate-shimmer mb-5 h-9 w-9 self-end rounded-[10px]" />
      <div className="animate-shimmer mb-2.5 h-[1.875rem] w-[55%] rounded-[6px]" />
      <div className="animate-shimmer h-[0.8125rem] w-[70%] rounded-[4px]" />
    </div>
  );
}

const PAYMENT_BADGE_STYLES = {
  paid:    "bg-[#dcfce7] text-[#16a34a]",
  partial: "bg-[#fef9c3] text-[#a16207]",
  due:     "bg-[#fee2e2] text-[#dc2626]",
};

function PaymentBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-[0.2rem] text-[0.775rem] font-semibold ${
        PAYMENT_BADGE_STYLES[status] || PAYMENT_BADGE_STYLES.paid
      }`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  const fetchCustomer = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/customers/${id}`);
      setData(response.data);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setError("Customer not found.");
      } else if (status === 400) {
        setError("Invalid customer ID.");
      } else {
        setError("Failed to load customer details.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const backBtnClass =
    "mb-6 inline-flex cursor-pointer items-center gap-[0.4rem] rounded-full border border-[#e2e8f0] bg-transparent px-4 py-[0.45rem] font-inherit text-sm font-medium text-[#64748b] outline-none transition-colors duration-200 hover:border-[#cbd5e1] hover:bg-[#f1f5f9] hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]";

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-10 max-[900px]:px-6 max-[640px]:px-4">
        <button className={backBtnClass} onClick={() => navigate("/customers")}>
          <FiArrowLeft size={16} aria-hidden="true" />
          Back to Customers
        </button>

        <div className="mb-5 rounded-[18px] border border-[#e2e8f0] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col">
            <div className="animate-shimmer mb-2 h-6 w-[160px] rounded-[6px]" />
            <div className="animate-shimmer mb-1.5 h-3.5 w-[110px] rounded-[6px]" />
            <div className="animate-shimmer h-3.5 w-[220px] rounded-[6px]" />
          </div>
        </div>

        <div className="mb-6 grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[640px]:grid-cols-2 max-[640px]:gap-3.5 max-[420px]:grid-cols-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>

        <div className="overflow-x-auto overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Invoice
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Date
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Items
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Amount
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Payment
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} aria-hidden="true">
                  <td className="border-b border-[#f1f5f9] px-5 py-4">
                    <div className="animate-shimmer h-[18px] w-[110px] rounded-[6px]" />
                  </td>
                  <td className="border-b border-[#f1f5f9] px-5 py-4">
                    <div className="animate-shimmer h-[18px] w-[110px] rounded-[6px]" />
                  </td>
                  <td className="border-b border-[#f1f5f9] px-5 py-4">
                    <div className="animate-shimmer h-[18px] w-[70px] rounded-[6px]" />
                  </td>
                  <td className="border-b border-[#f1f5f9] px-5 py-4">
                    <div className="animate-shimmer h-[18px] w-[70px] rounded-[6px]" />
                  </td>
                  <td className="border-b border-[#f1f5f9] px-5 py-4">
                    <div className="animate-shimmer h-[18px] w-[70px] rounded-[6px]" />
                  </td>
                  <td className="border-b border-[#f1f5f9] px-5 py-4">
                    <div className="animate-shimmer h-[18px] w-[120px] rounded-[6px]" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[1280px] px-10 max-[900px]:px-6 max-[640px]:px-4">
        <button className={backBtnClass} onClick={() => navigate("/customers")}>
          <FiArrowLeft size={16} aria-hidden="true" />
          Back to Customers
        </button>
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
            onClick={fetchCustomer}
          >
            <FiRefreshCw size={14} aria-hidden="true" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { customer, stats, orders } = data;

  return (
    <div className="mx-auto max-w-[1280px] px-10 max-[900px]:px-6 max-[640px]:px-4">
      {/* Back Navigation */}
      <button className={backBtnClass} onClick={() => navigate("/customers")}>
        <FiArrowLeft size={16} aria-hidden="true" />
        Back to Customers
      </button>

      {/* Page Header */}
      <div className="mb-6">
        <h1 className="m-0 mb-1.5 text-[1.75rem] font-bold tracking-[-0.025em] text-[#0f172a] max-[640px]:text-2xl">
          {customer.name}
        </h1>
        <p className="m-0 text-[0.9375rem] font-normal text-[#64748b]">
          Member since {formatDate(customer.createdAt)}
        </p>
      </div>

      {/* Customer Profile Card */}
      <div className="mb-5 rounded-[18px] border border-[#e2e8f0] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="mb-5 flex items-center gap-2 text-xs font-semibold tracking-[0.05em] text-[#64748b] uppercase">
          <FiUser size={14} className="shrink-0 text-[#2563EB]" aria-hidden="true" />
          Customer Information
        </div>
        <div className="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium tracking-[0.04em] text-[#94a3b8] uppercase">
              Name
            </span>
            <span className="text-[0.9375rem] font-medium text-[#0f172a]">
              {customer.name}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium tracking-[0.04em] text-[#94a3b8] uppercase">
              Phone
            </span>
            <span className="text-[0.9375rem] font-medium text-[#0f172a] tabular-nums">
              {customer.phone}
            </span>
          </div>
          <div className="col-span-full flex flex-col gap-1 max-[640px]:col-auto">
            <span className="text-xs font-medium tracking-[0.04em] text-[#94a3b8] uppercase">
              Address
            </span>
            <span className="text-[0.9375rem] font-medium text-[#0f172a]">
              {customer.address}
            </span>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="mb-6 grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[640px]:grid-cols-2 max-[640px]:gap-3.5 max-[420px]:grid-cols-1">
        <StatCard
          label="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          Icon={FiShoppingCart}
          iconVariant="primary"
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(stats.totalSpent)}
          Icon={FiTrendingUp}
          iconVariant="success"
        />
        <StatCard
          label="Avg. Order Value"
          value={formatCurrency(stats.averageOrderValue)}
          Icon={FiTrendingUp}
          iconVariant="blue"
        />
        <StatCard
          label="Last Purchase"
          value={formatDate(stats.lastPurchaseDate)}
          Icon={FiCalendar}
          iconVariant="warning"
        />
      </div>

      {/* Order History */}
      <div className="mt-1">
        <div className="mb-4 flex items-baseline gap-3">
          <h2 className="m-0 text-base font-semibold text-[#0f172a]">
            Order History
          </h2>
          <span className="text-[0.8125rem] font-normal text-[#64748b]">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </span>
        </div>

        <div className="overflow-x-auto overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Invoice
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Date
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Items
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Amount
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Payment
                </th>
                <th className="sticky top-0 z-[1] border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="border-b-0 p-0">
                    <div className="flex flex-col items-center justify-center px-8 py-16 text-center">
                      <FiFileText
                        className="mb-4 text-[#cbd5e1]"
                        size={36}
                        aria-hidden="true"
                      />
                      <p className="m-0 mb-1.5 text-[0.9375rem] font-semibold text-[#475569]">
                        No orders yet.
                      </p>
                      <p className="m-0 text-sm text-[#94a3b8]">
                        This customer has not placed any orders.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order._id}
                    className="group transition-colors duration-150 hover:bg-[#f8fafc]"
                  >
                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="text-sm font-semibold text-[#2563EB] tabular-nums">
                        {order.invoiceNumber || `#${order._id.slice(-6).toUpperCase()}`}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="text-sm whitespace-nowrap text-[#374151]">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="text-sm text-[#64748b]">
                        {order.products.length}{" "}
                        {order.products.length === 1 ? "item" : "items"}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <span className="text-[0.9375rem] font-semibold text-[#16a34a] tabular-nums">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <PaymentBadge status={order.paymentStatus || "paid"} />
                    </td>

                    <td className="border-b border-[#f1f5f9] px-5 py-4 align-middle text-[0.9rem] text-[#374151] group-last:border-b-0">
                      <button
                        className="inline-flex cursor-pointer items-center gap-[0.35rem] whitespace-nowrap rounded-full border border-[#BFDBFE] bg-transparent px-[0.85rem] py-[0.35rem] font-inherit text-[0.8125rem] font-medium text-[#2563EB] outline-none transition-all duration-[250ms] hover:scale-[1.03] hover:border-[#2563EB] hover:bg-[#DBEAFE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] motion-reduce:transform-none motion-reduce:transition-none"
                        onClick={() => navigate(`/invoices/${order._id}`)}
                        aria-label={`View invoice ${order.invoiceNumber}`}
                      >
                        <FiFileText size={12} aria-hidden="true" />
                        View Invoice
                      </button>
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

export default CustomerDetail;
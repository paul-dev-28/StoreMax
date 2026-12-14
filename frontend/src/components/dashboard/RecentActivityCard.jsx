import { memo, useState } from "react";
import { FiClock, FiShoppingCart, FiUserPlus } from "react-icons/fi";
import SectionCard from "./SectionCard";

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const PAYMENT_BADGE_STYLES = {
  paid:    "bg-[#dcfce7] text-[#16a34a]",
  partial: "bg-[#fef9c3] text-[#a16207]",
  due:     "bg-[#fee2e2] text-[#dc2626]",
};

const VIEWS = [
  { key: "sales",     label: "Sales" },
  { key: "customers", label: "Customers" },
];

function RecentActivityCard({
  recentSales = [],
  recentCustomers = [],
  loading = false,
  error = null,
  onRetry = null,
}) {
  const [view, setView] = useState("sales");

  const tabSwitcher = (
    <div
      className="flex gap-1 rounded-full border border-[#f1f5f9] bg-[#f8fafc] p-[0.2rem]"
      role="tablist"
      aria-label="Recent activity view"
    >
      {VIEWS.map((v) => {
        const active = view === v.key;
        return (
          <button
            key={v.key}
            role="tab"
            type="button"
            aria-selected={active}
            className={`cursor-pointer whitespace-nowrap rounded-full border-none px-3 py-[0.3rem] font-inherit text-xs font-medium outline-none transition-colors duration-[250ms] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] ${
              active
                ? "bg-white text-[#2563EB] shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                : "bg-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
            onClick={() => setView(v.key)}
          >
            {v.label}
          </button>
        );
      })}
    </div>
  );

  const isSales = view === "sales";
  const items   = isSales ? recentSales : recentCustomers;

  return (
    <SectionCard
      title="Recent Activity"
      Icon={FiClock}
      headerRight={tabSwitcher}
      error={error}
      onRetry={onRetry}
    >
      {loading ? (
        <div className="flex flex-col gap-0.5" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-1 py-2.5">
              <div className="animate-shimmer h-8 w-8 shrink-0 rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-[0.1rem]">
                <div className="animate-shimmer mb-1.5 h-3.5 w-[45%] rounded-[5px]" />
                <div className="animate-shimmer h-3 w-[30%] rounded-[4px]" />
              </div>
              <div className="animate-shimmer h-3.5 w-[70px] rounded-[5px]" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <FiClock
            size={32}
            className="mb-3 text-[#cbd5e1]"
            aria-hidden="true"
          />
          <p className="m-0 mb-1 text-sm font-semibold text-[#475569]">
            {isSales ? "No sales recorded yet." : "No customers added yet."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-0.5">
          {isSales
            ? recentSales.map((s) => {
                const status = s.paymentStatus || "paid";
                return (
                  <div
                    className="flex items-center gap-3 border-b border-[#f1f5f9] px-1 py-2.5 transition-colors duration-150 last:border-b-0 hover:rounded-lg hover:bg-[#f8fafc]"
                    key={s._id}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#DBEAFE] text-[#2563EB]">
                      <FiShoppingCart size={14} aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-[0.1rem]">
                      <span className="truncate text-[0.85rem] font-medium text-[#0f172a]">
                        {s.customerName}
                      </span>
                      <span className="truncate text-xs text-[#94a3b8] max-[480px]:max-w-[120px]">
                        {s.invoiceNumber} · {formatDate(s.createdAt)}
                      </span>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-[0.3rem]">
                      <span className="whitespace-nowrap text-[0.85rem] font-semibold text-[#16a34a]">
                        {formatCurrency(s.totalAmount)}
                      </span>
                      <span
                        className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-[0.2rem] text-[0.775rem] font-semibold ${
                          PAYMENT_BADGE_STYLES[status] || PAYMENT_BADGE_STYLES.paid
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </div>
                  </div>
                );
              })
            : recentCustomers.map((c) => (
                <div
                  className="flex items-center gap-3 border-b border-[#f1f5f9] px-1 py-2.5 transition-colors duration-150 last:border-b-0 hover:rounded-lg hover:bg-[#f8fafc]"
                  key={c._id}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#dbeafe] text-[#2563eb]">
                    <FiUserPlus size={14} aria-hidden="true" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-[0.1rem]">
                    <span className="truncate text-[0.85rem] font-medium text-[#0f172a]">
                      {c.name}
                    </span>
                    <span className="truncate text-xs text-[#94a3b8] max-[480px]:max-w-[120px]">
                      {c.phone}
                    </span>
                  </div>
                  <span className="whitespace-nowrap text-[0.8125rem] text-[#64748b]">
                    {formatDate(c.createdAt)}
                  </span>
                </div>
              ))}
        </div>
      )}
    </SectionCard>
  );
}

export default memo(RecentActivityCard);
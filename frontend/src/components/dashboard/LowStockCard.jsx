import { memo } from "react";
import { FiAlertTriangle, FiCheckCircle } from "react-icons/fi";
import SectionCard from "./SectionCard";

function LowStockCard({
  lowStockList = [],
  loading = false,
  error = null,
  onRetry = null,
}) {
  return (
    <SectionCard
      title="Low Stock Alerts"
      Icon={FiAlertTriangle}
      error={error}
      onRetry={onRetry}
      className="mb-0"
    >
      {loading ? (
        <div
          className="overflow-x-auto overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]"
          aria-hidden="true"
        >
          <table className="w-full min-w-[480px] border-collapse">
            <thead>
              <tr>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Product
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Category
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Remaining
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}>
                  <td className="border-b border-[#f1f5f9] px-5 py-4">
                    <div className="animate-shimmer h-[18px] w-[160px] rounded-[6px]" />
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : lowStockList.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <FiCheckCircle
            size={32}
            className="mb-3 text-[#16a34a]"
            aria-hidden="true"
          />
          <p className="m-0 mb-1 text-sm font-semibold text-[#475569]">
            All products are well stocked.
          </p>
          <p className="m-0 text-[0.8125rem] text-[#94a3b8]">
            No items are currently below 10 units.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto overflow-hidden rounded-[18px] border border-[#e2e8f0] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          <table className="w-full min-w-[480px] border-collapse">
            <thead>
              <tr>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Product
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Category
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Remaining
                </th>
                <th className="border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 text-left text-xs font-semibold tracking-[0.05em] whitespace-nowrap text-[#64748b] uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {lowStockList.map((p) => {
                const isCritical = p.quantity <= 3;
                return (
                  <tr
                    key={p._id}
                    className="group transition-colors duration-150 hover:bg-[#f8fafc]"
                  >
                    <td className="border-b border-[#f1f5f9] px-5 py-3.5 align-middle text-sm font-medium text-[#0f172a] group-last:border-b-0">
                      {p.name}
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-3.5 align-middle text-sm text-[#374151] group-last:border-b-0">
                      <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#f1f5f9] px-2.5 py-[0.2rem] text-[0.775rem] font-medium text-[#475569]">
                        {p.category}
                      </span>
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-3.5 align-middle text-sm font-semibold text-[#374151] tabular-nums group-last:border-b-0">
                      {p.quantity} units
                    </td>
                    <td className="border-b border-[#f1f5f9] px-5 py-3.5 align-middle text-sm text-[#374151] group-last:border-b-0">
                      <span
                        className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-[0.2rem] text-[0.775rem] font-semibold ${
                          isCritical
                            ? "bg-[#fee2e2] text-[#dc2626]"
                            : "bg-[#fef9c3] text-[#a16207]"
                        }`}
                      >
                        {isCritical ? "Critical" : "Low"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

export default memo(LowStockCard);
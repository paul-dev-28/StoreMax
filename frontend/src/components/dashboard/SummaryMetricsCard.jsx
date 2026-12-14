import { memo } from "react";
import { FiCalendar, FiTrendingUp, FiShoppingBag, FiLayers } from "react-icons/fi";
import SectionCard from "./SectionCard";

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const formatCount    = (n) => Number(n || 0).toLocaleString("en-IN");
const pick           = (obj, ...keys) => {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return 0;
};

function SummaryMetricsCard({
  data,
  loading = false,
  error = null,
  onRetry = null,
}) {
  const todayStats     = data?.todayStats || {};
  const monthStats     = data?.monthStats || {};
  const orderStats     = data?.orderStats || {};
  const inventoryStats = data?.inventoryStats || {};

  const groups = [
    {
      title: "Today",
      Icon: FiCalendar,
      rows: [
        { label: "Sales",   value: formatCount(pick(todayStats, "count", "sales", "orders", "totalSales")) },
        { label: "Revenue", value: formatCurrency(pick(todayStats, "revenue", "totalRevenue")) },
      ],
    },
    {
      title: "This Month",
      Icon: FiTrendingUp,
      rows: [
        { label: "Sales",   value: formatCount(pick(monthStats, "count", "sales", "orders", "totalSales")) },
        { label: "Revenue", value: formatCurrency(pick(monthStats, "revenue", "totalRevenue")) },
      ],
    },
    {
      title: "Orders",
      Icon: FiShoppingBag,
      rows: [
        { label: "Avg. Order",    value: formatCurrency(pick(orderStats, "averageOrderValue", "avgOrderValue", "averageOrder", "avgOrder")) },
        { label: "Largest Order", value: formatCurrency(pick(orderStats, "highestOrderValue", "maxOrderValue", "largestOrderValue", "largestOrder", "maxOrder")) },
      ],
    },
    {
      title: "Inventory",
      Icon: FiLayers,
      rows: [
        { label: "Units in Stock", value: formatCount(pick(inventoryStats, "totalStockUnits", "totalUnits", "stockUnits", "totalQuantity")) },
        { label: "Stock Value",    value: formatCurrency(pick(inventoryStats, "totalStockValue", "totalValue", "stockValue", "inventoryValue")) },
      ],
    },
  ];

  return (
    <SectionCard
      title="Key Metrics"
      Icon={FiTrendingUp}
      error={error}
      onRetry={onRetry}
    >
      {loading ? (
        <div
          className="grid grid-cols-2 gap-5 max-[480px]:grid-cols-1"
          aria-hidden="true"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col">
              <div className="animate-shimmer mb-2.5 h-3.5 w-[55%] rounded-[4px]" />
              <div className="animate-shimmer mb-2 h-[1.125rem] w-[75%] rounded-[5px]" />
              <div className="animate-shimmer h-[1.125rem] w-[65%] rounded-[5px]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 max-[480px]:grid-cols-1">
          {groups.map(({ title, Icon, rows }) => (
            <div className="flex flex-col" key={title}>
              <div className="mb-2.5 flex items-center gap-[0.4rem] text-[0.6875rem] font-semibold tracking-[0.05em] text-[#94a3b8] uppercase">
                <Icon size={13} className="text-[#2563EB]" aria-hidden="true" />
                <span>{title}</span>
              </div>
              <div className="flex flex-col gap-[0.45rem]">
                {rows.map(({ label, value }) => (
                  <div
                    className="flex items-baseline justify-between gap-2"
                    key={label}
                  >
                    <span className="text-[0.8125rem] text-[#64748b]">{label}</span>
                    <span className="whitespace-nowrap text-sm font-semibold text-[#0f172a]">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export default memo(SummaryMetricsCard);
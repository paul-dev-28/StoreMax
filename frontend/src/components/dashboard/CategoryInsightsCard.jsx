import { memo, useState, useMemo } from "react";
import { FiPieChart } from "react-icons/fi";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
} from "recharts";
import SectionCard from "./SectionCard";

const PALETTE = [
  "#2563EB",
  "#16a34a",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#0891b2",
  "#dc2626",
  "#64748b",
];

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const VIEWS = [
  { key: "inventory", label: "Inventory" },
  { key: "revenue",   label: "Revenue" },
];

function CategoryTooltip({ active, payload, mode }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="min-w-[140px] rounded-lg bg-[#0f172a] px-3 py-2.5 text-[0.8125rem] text-white shadow-[0_8px_20px_rgba(15,23,42,0.25)]">
      <p className="m-0 mb-1.5 text-[0.8125rem] font-semibold">{item.name}</p>
      {mode === "inventory" ? (
        <>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem]">
            <span>Products:</span>
            <strong>{item.productCount.toLocaleString()}</strong>
          </p>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem] text-xs text-white/60">
            <span>{item.totalStock.toLocaleString()} units in stock</span>
          </p>
        </>
      ) : (
        <>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem]">
            <span>Revenue:</span>
            <strong>{formatCurrency(item.totalRevenue)}</strong>
          </p>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem] text-xs text-white/60">
            <span>{item.totalSold.toLocaleString()} units sold</span>
          </p>
        </>
      )}
    </div>
  );
}

function CategoryInsightsCard({
  inventoryByCategory = [],
  revenueByCategory = [],
  loading = false,
  error = null,
  onRetry = null,
}) {
  const [view, setView] = useState("inventory");

  const items = useMemo(() => {
    const raw =
      view === "inventory"
        ? inventoryByCategory || []
        : revenueByCategory || [];

    return raw.map((entry, idx) => ({
      ...entry,
      name: entry.category || entry._id || "Uncategorized",
      productCount: Number(entry.productCount ?? entry.count ?? 0),
      totalStock: Number(entry.totalStock ?? entry.stock ?? 0),
      totalRevenue: Number(entry.totalRevenue ?? entry.revenue ?? entry.amount ?? 0),
      totalSold: Number(entry.totalSold ?? entry.sold ?? entry.unitsSold ?? 0),
      fill: PALETTE[idx % PALETTE.length],
    }));
  }, [view, inventoryByCategory, revenueByCategory]);

  const valueKey = view === "inventory" ? "productCount" : "totalRevenue";

  const hasData = useMemo(
    () => items.some((entry) => entry[valueKey] > 0),
    [items, valueKey]
  );

  const tabSwitcher = (
    <div
      className="flex gap-1 rounded-full border border-[#f1f5f9] bg-[#f8fafc] p-[0.2rem]"
      role="tablist"
      aria-label="Category insight view"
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

  const emptyMessage =
    view === "inventory"
      ? "No product categories yet."
      : "No category sales recorded yet.";

  return (
    <SectionCard
      title="Category Breakdown"
      Icon={FiPieChart}
      headerRight={tabSwitcher}
      error={error}
      onRetry={onRetry}
    >
      {loading ? (
        <div
          className="animate-shimmer h-[260px] w-full rounded-[10px]"
          aria-hidden="true"
        />
      ) : !hasData ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <FiPieChart
            size={32}
            className="mb-3 text-[#cbd5e1]"
            aria-hidden="true"
          />
          <p className="m-0 mb-1 text-sm font-semibold text-[#475569]">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={items}
                dataKey={valueKey}
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={56}
                outerRadius={88}
                paddingAngle={2}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <Tooltip content={<CategoryTooltip mode={view} />} />
              <Legend
                verticalAlign="bottom"
                height={32}
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span className="text-[0.8rem] font-medium text-[#475569]">
                    {value}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  );
}

export default memo(CategoryInsightsCard);
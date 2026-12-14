import { memo, useState, useMemo } from "react";
import { FiAward } from "react-icons/fi";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import SectionCard from "./SectionCard";

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const truncateLabel = (name = "") =>
  name.length > 16 ? `${name.slice(0, 15)}…` : name;

const VIEWS = [
  { key: "selling", label: "Top Selling" },
  { key: "revenue", label: "Top Revenue" },
  { key: "slow",    label: "Slow Moving" },
];

function ProductsTooltip({ active, payload, mode }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  const soldCount = Number(item.totalSold || 0).toLocaleString();

  return (
    <div className="min-w-[140px] rounded-lg bg-[#0f172a] px-3 py-2.5 text-[0.8125rem] text-white shadow-[0_8px_20px_rgba(15,23,42,0.25)]">
      <p className="m-0 mb-1.5 text-[0.8125rem] font-semibold">{item.name}</p>
      {mode === "revenue" ? (
        <>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem]">
            <span>Revenue:</span>
            <strong>{formatCurrency(item.totalRevenue)}</strong>
          </p>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem] text-xs text-white/60">
            <span>{soldCount} units sold</span>
          </p>
        </>
      ) : (
        <>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem]">
            <span>Units sold:</span>
            <strong>{soldCount}</strong>
          </p>
          <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem] text-xs text-white/60">
            <span>
              {mode === "slow"
                ? `In stock: ${Number(item.quantity || 0).toLocaleString()}`
                : formatCurrency(item.totalRevenue)}
            </span>
          </p>
        </>
      )}
    </div>
  );
}

function TopProductsCard({
  topSelling = [],
  highestRevenue = [],
  slowMoving = [],
  loading = false,
  error = null,
  onRetry = null,
}) {
  const [view, setView] = useState("selling");

  const items = useMemo(() => {
    const raw =
      view === "selling"
        ? topSelling || []
        : view === "revenue"
        ? highestRevenue || []
        : slowMoving || [];

    return raw.map((item) => ({
      ...item,
      name: item.name ?? item.productName ?? item._id ?? "Unnamed Product",
      totalSold: Number(item.totalSold ?? item.sold ?? item.unitsSold ?? 0),
      totalRevenue: Number(item.totalRevenue ?? item.revenue ?? 0),
      quantity: Number(item.quantity ?? item.stock ?? 0),
    }));
  }, [view, topSelling, highestRevenue, slowMoving]);

  const dataKey  = view === "revenue" ? "totalRevenue" : "totalSold";
  const barColor =
    view === "revenue" ? "#16a34a" : view === "slow" ? "#ca8a04" : "#2563EB";

  const tabSwitcher = (
    <div
      className="flex gap-1 rounded-full border border-[#f1f5f9] bg-[#f8fafc] p-[0.2rem]"
      role="tablist"
      aria-label="Product ranking view"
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
    view === "slow"
      ? "No products in your catalog yet."
      : "No product sales recorded yet.";

  return (
    <SectionCard
      title="Product Performance"
      Icon={FiAward}
      headerRight={tabSwitcher}
      error={error}
      onRetry={onRetry}
    >
      {loading ? (
        <div
          className="animate-shimmer h-[260px] w-full rounded-[10px]"
          aria-hidden="true"
        />
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <FiAward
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
            <BarChart
              data={items}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f1f5f9"
                horizontal={false}
              />
              <XAxis
                type="number"
                tickFormatter={
                  view === "revenue"
                    ? (v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                    : undefined
                }
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={{ stroke: "#e2e8f0" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tickFormatter={truncateLabel}
                tick={{ fontSize: 12, fill: "#374151" }}
                axisLine={false}
                tickLine={false}
                width={118}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                content={<ProductsTooltip mode={view} />}
              />
              <Bar
                dataKey={dataKey}
                fill={barColor}
                radius={[0, 6, 6, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  );
}

export default memo(TopProductsCard);
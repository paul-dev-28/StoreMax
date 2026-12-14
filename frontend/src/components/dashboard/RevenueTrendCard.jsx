import { memo, useState, useMemo } from "react";
import { FiTrendingUp } from "react-icons/fi";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import SectionCard from "./SectionCard";

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const formatAxisCurrency = (n) => {
  const val = Number(n || 0);
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
  return `₹${val}`;
};

const formatShortDate = (iso) => {
  if (!iso || typeof iso !== "string") return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatMonth = (ym) => {
  if (!ym || typeof ym !== "string") return "";
  const [y, m] = ym.split("-");
  if (!y || !m) return ym;
  const name = MONTH_NAMES[Number(m) - 1] || m;
  return `${name} '${String(y).slice(-2)}`;
};

function TrendTooltip({ active, payload, label, isMonthly }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload || {};
  const rawLabel = label ?? point.label;
  const count = Number(point.count || 0);

  return (
    <div className="min-w-[140px] rounded-lg bg-[#0f172a] px-3 py-2.5 text-[0.8125rem] text-white shadow-[0_8px_20px_rgba(15,23,42,0.25)]">
      <p className="m-0 mb-1.5 text-[0.8125rem] font-semibold">
        {isMonthly ? formatMonth(rawLabel) : formatShortDate(rawLabel)}
      </p>
      <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem]">
        <span className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#818cf8]" />
        <span>Revenue:</span>
        <strong>{formatCurrency(point.revenue)}</strong>
      </p>
      <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem] text-xs text-white/60">
        <span>
          {count} {count === 1 ? "order" : "orders"}
        </span>
      </p>
    </div>
  );
}

const RANGES = [
  { key: "7d",      label: "7D" },
  { key: "30d",     label: "30D" },
  { key: "monthly", label: "12M" },
];

function RevenueTrendCard({
  revenueTrend = [],
  monthlyRevenue = [],
  loading = false,
  error = null,
  onRetry = null,
}) {
  const [range, setRange] = useState("30d");

  const isMonthly = range === "monthly";

  const chartData = useMemo(() => {
    const raw =
      range === "7d"
        ? (revenueTrend || []).slice(-7)
        : range === "30d"
        ? revenueTrend || []
        : monthlyRevenue || [];

    return raw.map((d) => ({
      ...d,
      label: String(
        isMonthly
          ? d.month ?? d._id ?? d.date ?? ""
          : d.date ?? d._id ?? d.day ?? ""
      ),
      revenue: Number(d.revenue ?? d.totalRevenue ?? d.amount ?? 0),
      count: Number(d.count ?? d.orders ?? d.sales ?? 0),
    }));
  }, [range, revenueTrend, monthlyRevenue, isMonthly]);

  const hasSales = useMemo(
    () => chartData.some((d) => d.revenue > 0 || d.count > 0),
    [chartData]
  );

  const tabSwitcher = (
    <div
      className="flex gap-1 rounded-full border border-[#f1f5f9] bg-[#f8fafc] p-[0.2rem]"
      role="tablist"
      aria-label="Revenue time range"
    >
      {RANGES.map((r) => {
        const active = range === r.key;
        return (
          <button
            key={r.key}
            role="tab"
            type="button"
            aria-selected={active}
            className={`cursor-pointer whitespace-nowrap rounded-full border-none px-3 py-[0.3rem] font-inherit text-xs font-medium outline-none transition-colors duration-[250ms] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] ${
              active
                ? "bg-white text-[#2563EB] shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                : "bg-transparent text-[#64748b] hover:text-[#0f172a]"
            }`}
            onClick={() => setRange(r.key)}
          >
            {r.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <SectionCard
      title="Revenue Trend"
      Icon={FiTrendingUp}
      headerRight={tabSwitcher}
      error={error}
      onRetry={onRetry}
    >
      {loading ? (
        <div
          className="animate-shimmer h-[260px] w-full rounded-[10px]"
          aria-hidden="true"
        />
      ) : !hasSales ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <FiTrendingUp
            size={32}
            className="mb-3 text-[#cbd5e1]"
            aria-hidden="true"
          />
          <p className="m-0 mb-1 text-sm font-semibold text-[#475569]">
            No revenue recorded in this period.
          </p>
          <p className="m-0 text-[0.8125rem] text-[#94a3b8]">
            Sales will appear here once invoices are created.
          </p>
        </div>
      ) : (
        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f1f5f9"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tickFormatter={isMonthly ? formatMonth : formatShortDate}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={{ stroke: "#e2e8f0" }}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                tickFormatter={formatAxisCurrency}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip content={<TrendTooltip isMonthly={isMonthly} />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#2563EB"
                strokeWidth={2}
                fill="url(#revenueAreaFill)"
                activeDot={{
                  r: 4,
                  fill: "#2563EB",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </SectionCard>
  );
}

export default memo(RevenueTrendCard);
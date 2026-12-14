import { memo } from "react";
import { FiUsers } from "react-icons/fi";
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
const truncateLabel = (name) =>
  name.length > 16 ? `${name.slice(0, 15)}…` : name;

function CustomersTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="min-w-[140px] rounded-lg bg-[#0f172a] px-3 py-2.5 text-[0.8125rem] text-white shadow-[0_8px_20px_rgba(15,23,42,0.25)]">
      <p className="m-0 mb-1.5 text-[0.8125rem] font-semibold">{item.name}</p>
      <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem]">
        <span>Total Spent:</span>
        <strong>{formatCurrency(item.totalSpent)}</strong>
      </p>
      <p className="m-0 flex items-center gap-[0.4rem] py-[0.1rem] text-xs text-white/60">
        <span>
          {item.orderCount} {item.orderCount === 1 ? "order" : "orders"}
        </span>
      </p>
    </div>
  );
}

function TopCustomersCard({
  topCustomers = [],
  loading = false,
  error = null,
  onRetry = null,
}) {
  return (
    <SectionCard
      title="Top Customers"
      Icon={FiUsers}
      error={error}
      onRetry={onRetry}
    >
      {loading ? (
        <div
          className="animate-shimmer h-[260px] w-full rounded-[10px]"
          aria-hidden="true"
        />
      ) : topCustomers.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
          <FiUsers
            size={32}
            className="mb-3 text-[#cbd5e1]"
            aria-hidden="true"
          />
          <p className="m-0 mb-1 text-sm font-semibold text-[#475569]">
            No customer purchases yet.
          </p>
          <p className="m-0 text-[0.8125rem] text-[#94a3b8]">
            Top spenders will appear here as sales are recorded.
          </p>
        </div>
      ) : (
        <div className="w-full">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={topCustomers}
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
                tickFormatter={(v) =>
                  `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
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
                content={<CustomersTooltip />}
              />
              <Bar
                dataKey="totalSpent"
                fill="#2563eb"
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

export default memo(TopCustomersCard);
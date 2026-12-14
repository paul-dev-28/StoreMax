import { memo } from "react";
import {
  FiPackage,
  FiUsers,
  FiShoppingCart,
  FiTrendingUp,
  FiAlertCircle,
} from "react-icons/fi";

export const CARD_CONFIG = [
  {
    key: "totalProducts",
    label: "Total Products",
    Icon: FiPackage,
    iconVariant: "primary",
    format: (v) => Number(v || 0).toLocaleString(),
  },
  {
    key: "totalCustomers",
    label: "Total Customers",
    Icon: FiUsers,
    iconVariant: "blue",
    format: (v) => Number(v || 0).toLocaleString(),
  },
  {
    key: "totalSales",
    label: "Total Sales",
    Icon: FiShoppingCart,
    iconVariant: "success",
    format: (v) => Number(v || 0).toLocaleString(),
  },
  {
    key: "totalRevenue",
    label: "Total Revenue",
    Icon: FiTrendingUp,
    iconVariant: "warning",
    format: (v) => `₹${Number(v || 0).toLocaleString()}`,
  },
  {
    key: "lowStockProducts",
    label: "Low Stock",
    Icon: FiAlertCircle,
    iconVariant: "danger",
    format: (v) => Number(v || 0).toLocaleString(),
    warnIfPositive: true,
  },
];

const ICON_VARIANT_STYLES = {
  primary: "bg-[#DBEAFE] text-[#2563EB]",
  blue: "bg-[#dbeafe] text-[#2563eb]",
  success: "bg-[#dcfce7] text-[#16a34a]",
  warning: "bg-[#fef9c3] text-[#ca8a04]",
  danger: "bg-[#fee2e2] text-[#dc2626]",
};

export const KpiCard = memo(function KpiCard({
  label,
  value,
  rawValue,
  Icon,
  iconVariant,
  warnIfPositive,
}) {
  const isAlert = warnIfPositive && Number(rawValue || 0) > 0;

  return (
    <div
      className={`flex h-full cursor-default flex-col justify-between rounded-[18px] border bg-white p-6 transition-all duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] motion-reduce:hover:translate-y-0 ${
        isAlert ? "border-[#fecaca]" : "border-[#e2e8f0]"
      }`}
    >
      <div className="mb-4 flex justify-start">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] ${
            ICON_VARIANT_STYLES[iconVariant] || ""
          }`}
        >
          <Icon size={20} aria-hidden="true" />
        </div>
      </div>

      <div>
        <p
          className={`m-0 mb-2 text-[1.875rem] leading-none font-bold tracking-[-0.025em] max-[480px]:text-[1.625rem] ${
            isAlert ? "text-[#dc2626]" : "text-[#0f172a]"
          }`}
        >
          {value}
        </p>
        <p className="m-0 text-[0.8125rem] font-medium text-[#64748b]">{label}</p>
      </div>
    </div>
  );
});

export function KpiSkeletonCard() {
  return (
    <div
      className="pointer-events-none flex h-full flex-col justify-between rounded-[18px] border border-[#e2e8f0] bg-white p-6"
      aria-hidden="true"
    >
      <div className="animate-shimmer mb-4 h-12 w-12 rounded-[14px]" />
      <div>
        <div className="animate-shimmer mb-2.5 h-[1.875rem] w-[55%] rounded-[6px]" />
        <div className="animate-shimmer h-[0.8125rem] w-[70%] rounded-[4px]" />
      </div>
    </div>
  );
}
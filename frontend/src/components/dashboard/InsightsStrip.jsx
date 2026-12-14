import { memo, useMemo } from "react";
import { FiAward, FiUsers, FiAlertCircle, FiActivity } from "react-icons/fi";

const formatCurrency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

function InsightsStrip({ data, loading }) {
  const chips = useMemo(() => {
    if (!data) return [];

    const bestSeller = data.topSelling?.[0] || null;
    const topBuyer = data.topCustomers?.[0] || null;
    const lowStock = data.lowStockList?.length ?? 0;
    const todayRev = Number(data.todayStats?.revenue ?? 0);
    const todayCount = Number(
      data.todayStats?.count ?? data.todayStats?.sales ?? data.todayStats?.orders ?? 0
    );

    return [
      {
        Icon: FiAward,
        variant: "primary",
        label: "Best Seller",
        value: bestSeller ? bestSeller.name || "Unnamed Product" : "No sales yet",
        sub: bestSeller
          ? `${Number(bestSeller.totalSold ?? bestSeller.quantity ?? 0).toLocaleString()} units`
          : null,
      },
      {
        Icon: FiUsers,
        variant: "primary",
        label: "Top Customer",
        value: topBuyer ? topBuyer.name || "Unnamed Customer" : "No customers yet",
        sub: topBuyer ? formatCurrency(topBuyer.totalSpent) : null,
      },
      {
        Icon: FiAlertCircle,
        variant: lowStock > 0 ? "warning" : "neutral",
        label: "Low Stock",
        value:
          lowStock === 0
            ? "All stocked"
            : `${lowStock} ${lowStock === 1 ? "item" : "items"} low`,
        sub: lowStock > 0 ? "Needs restock" : null,
      },
      {
        Icon: FiActivity,
        variant: "primary",
        label: "Today's Revenue",
        value: formatCurrency(todayRev),
        sub: `${todayCount.toLocaleString()} ${todayCount === 1 ? "order" : "orders"}`,
      },
    ];
  }, [data]);

  if (loading) {
    return (
      <div
        className="mb-6 grid grid-cols-4 items-stretch gap-3.5 max-[960px]:grid-cols-2 max-[480px]:grid-cols-1"
        aria-hidden="true"
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="pointer-events-none flex h-full items-center gap-3 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3.5"
          >
            <div className="animate-shimmer h-[34px] w-[34px] shrink-0 rounded-[9px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-[0.05rem]">
              <div className="animate-shimmer mb-1.5 h-[11px] w-[55%] rounded-[4px]" />
              <div className="animate-shimmer h-3.5 w-[80%] rounded-[5px]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (chips.length === 0) return null;

  return (
    <div className="mb-6 grid grid-cols-4 items-stretch gap-3.5 max-[960px]:grid-cols-2 max-[480px]:grid-cols-1">
      {chips.map(({ Icon, variant, label, value, sub }, i) => {
        const iconStyle =
          variant === "warning"
            ? "bg-[#fef9c3] text-[#ca8a04]"
            : variant === "neutral"
            ? "bg-[#f1f5f9] text-[#64748b]"
            : "bg-[#DBEAFE] text-[#2563EB]";

        return (
          <div
            key={i}
            className="flex h-full items-center gap-3 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3.5 transition-all duration-[250ms] hover:-translate-y-px hover:shadow-[0_4px_12px_rgba(15,23,42,0.06)] motion-reduce:hover:translate-y-0"
          >
            <div
              className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] ${iconStyle}`}
            >
              <Icon size={15} aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-col gap-[0.05rem]">
              <span className="text-[0.6875rem] font-semibold tracking-[0.04em] text-[#94a3b8] uppercase">
                {label}
              </span>
              <span
                className="truncate text-sm font-semibold text-[#0f172a]"
                title={value}
              >
                {value}
              </span>
              <span className="min-h-[1rem] text-xs text-[#64748b]">
                {sub || "\u00A0"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(InsightsStrip);
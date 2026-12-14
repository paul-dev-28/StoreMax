import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiRefreshCw } from "react-icons/fi";
import axiosInstance from "../services/api";
import {
  KpiCard,
  KpiSkeletonCard,
  CARD_CONFIG,
} from "../components/dashboard/KpiCard";
import InsightsStrip from "../components/dashboard/InsightsStrip";
import RevenueTrendCard from "../components/dashboard/RevenueTrendCard";
import CategoryInsightsCard from "../components/dashboard/CategoryInsightsCard";
import TopProductsCard from "../components/dashboard/TopProductsCard";
import TopCustomersCard from "../components/dashboard/TopCustomersCard";
import SummaryMetricsCard from "../components/dashboard/SummaryMetricsCard";
import LowStockCard from "../components/dashboard/LowStockCard";
import RecentActivityCard from "../components/dashboard/RecentActivityCard";

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loadingKpis, setLoadingKpis] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [kpiError, setKpiError] = useState(null);
  const [chartError, setChartError] = useState(null);

  const fetchKpis = useCallback(async () => {
    setLoadingKpis(true);
    setKpiError(null);
    try {
      const res = await axiosInstance.get("/analytics/dashboard");
      setKpis(res.data);
    } catch (err) {
      setKpiError(err.response?.data?.message || "Failed to load summary KPIs.");
    } finally {
      setLoadingKpis(false);
    }
  }, []);

  const fetchCharts = useCallback(async () => {
    setLoadingCharts(true);
    setChartError(null);
    try {
      const res = await axiosInstance.get("/analytics/charts");
      setCharts(res.data);
    } catch (err) {
      setChartError(err.response?.data?.message || "Failed to load analytics.");
    } finally {
      setLoadingCharts(false);
    }
  }, []);

  useEffect(() => {
    fetchKpis();
    fetchCharts();
  }, [fetchKpis, fetchCharts]);

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 max-[640px]:px-4">
      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-[1.625rem] font-bold tracking-[-0.025em] text-[#0f172a]">
            Dashboard
          </h1>
          <p className="m-0 mt-1 text-sm text-[#64748b]">
            Overview of your inventory, customers, and sales performance
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              fetchKpis();
              fetchCharts();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e2e8f0] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] transition-colors hover:bg-[#f8fafc] hover:text-[#0f172a]"
          >
            <FiRefreshCw size={14} />
            Refresh
          </button>
          <Link
            to="/create-sale"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white no-underline shadow-[0_4px_14px_rgba(37,99,235,0.28)] transition-colors hover:bg-[#1d4ed8]"
          >
            <FiPlus size={16} />
            New Sale
          </Link>
        </div>
      </div>

      {/* Row 1: 5 Equal-Width & Equal-Height KPI Cards */}
      <div className="mb-6 grid grid-cols-5 items-stretch gap-4 max-[1100px]:grid-cols-3 max-[640px]:grid-cols-2 max-[420px]:grid-cols-1">
        {loadingKpis
          ? CARD_CONFIG.map((cfg) => <KpiSkeletonCard key={cfg.key} />)
          : CARD_CONFIG.map((cfg) => {
              const raw = kpis?.[cfg.key] ?? 0;
              return (
                <KpiCard
                  key={cfg.key}
                  label={cfg.label}
                  value={cfg.format(raw)}
                  rawValue={raw}
                  Icon={cfg.Icon}
                  iconVariant={cfg.iconVariant}
                  warnIfPositive={cfg.warnIfPositive}
                />
              );
            })}
      </div>

      {kpiError && (
        <div className="mb-6 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {kpiError}
        </div>
      )}

      {/* Row 2: 4 Equal-Height Insight Chips */}
      <InsightsStrip data={charts} loading={loadingCharts} />

      {/* Row 3: Revenue Trend + Category Breakdown (Matched Row Height) */}
      <div className="mb-6 grid grid-cols-[1.65fr_1fr] items-stretch gap-6 max-[960px]:grid-cols-1">
        <RevenueTrendCard
          revenueTrend={charts?.revenueTrend}
          monthlyRevenue={charts?.monthlyRevenue}
          loading={loadingCharts}
          error={chartError}
          onRetry={fetchCharts}
        />
        <CategoryInsightsCard
          inventoryByCategory={charts?.inventoryByCategory}
          revenueByCategory={charts?.revenueByCategory}
          loading={loadingCharts}
          error={chartError}
          onRetry={fetchCharts}
        />
      </div>

      {/* Row 4: Product Performance + Top Customers (50/50 Split, Matched Height) */}
      <div className="mb-6 grid grid-cols-2 items-stretch gap-6 max-[960px]:grid-cols-1">
        <TopProductsCard
          topSelling={charts?.topSelling}
          highestRevenue={charts?.highestRevenue}
          slowMoving={charts?.slowMoving}
          loading={loadingCharts}
          error={chartError}
          onRetry={fetchCharts}
        />
        <TopCustomersCard
          topCustomers={charts?.topCustomers}
          loading={loadingCharts}
          error={chartError}
          onRetry={fetchCharts}
        />
      </div>

      {/* Row 5: Key Metrics + Low Stock Alerts (50/50 Split, Matched Height) */}
      <div className="mb-6 grid grid-cols-2 items-stretch gap-6 max-[960px]:grid-cols-1">
        <SummaryMetricsCard
          data={charts}
          loading={loadingCharts}
          error={chartError}
          onRetry={fetchCharts}
        />
        <LowStockCard
          items={charts?.lowStockList}
          products={charts?.lowStockList}
          lowStockList={charts?.lowStockList}
          loading={loadingCharts}
          error={chartError}
          onRetry={fetchCharts}
        />
      </div>

      {/* Row 6: Full-Width Recent Activity */}
      <RecentActivityCard
        recentSales={charts?.recentSales}
        recentCustomers={charts?.recentCustomers}
        loading={loadingCharts}
        error={chartError}
        onRetry={fetchCharts}
      />
    </div>
  );
}
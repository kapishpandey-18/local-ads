import { useEffect, useState } from "react";
import {
  GlassCard,
  DateRangeFilter,
  Alert,
  StatCardSkeleton,
  EmptyState,
  Button,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

type DateRange = "7d" | "30d" | "90d" | "custom";

type PlatformSummary = {
  totalUsers?: number;
  activeUsers?: number;
  totalCampaigns?: number;
  activeCampaigns?: number;
  totalPlacements?: number;
  activePlacements?: number;
  impressions24h?: number;
  clicks24h?: number;
};

const AdminOverview = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<PlatformSummary>({});
  const [dateRange, setDateRange] = useState<DateRange>("7d");

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get<PlatformSummary>("/admin/summary");
      setSummary(data || {});
    } catch (err) {
      console.error("Failed to fetch admin summary:", err);
      setError("Failed to load platform data. Some metrics may be unavailable.");
      setSummary({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">
              Platform Health & Activity
            </h1>
            <p className="mt-1 text-slate-400">
              Monitor, manage, and moderate the KridAI ads platform
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" disabled title="Coming soon">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              Suspend User
            </Button>
            <Button variant="secondary" size="sm" disabled title="Coming soon">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Suspend Campaign
            </Button>
            <Button size="sm" disabled title="Coming soon">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              View Reports
            </Button>
          </div>
        </div>
      </section>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 animate-slide-up">
          <Alert variant="warning" onDismiss={() => setError(null)}>
            {error}
          </Alert>
        </div>
      )}

      {/* KPI Cards - 6 cards in a row */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <GlassCard hover className="min-w-0">
              <div className="flex flex-col">
                <p className="text-xs font-medium text-slate-400">Total Users</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {summary.totalUsers?.toLocaleString() ?? "—"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {summary.totalUsers ? "All accounts" : "Not wired yet"}
                </p>
              </div>
            </GlassCard>

            <GlassCard hover className="min-w-0">
              <div className="flex flex-col">
                <p className="text-xs font-medium text-slate-400">Active Users</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {summary.activeUsers?.toLocaleString() ?? "—"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {summary.activeUsers ? "Last 7 days" : "Not wired yet"}
                </p>
              </div>
            </GlassCard>

            <GlassCard hover className="min-w-0">
              <div className="flex flex-col">
                <p className="text-xs font-medium text-slate-400">Active Campaigns</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {summary.activeCampaigns?.toLocaleString() ?? "—"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {summary.activeCampaigns ? "Running now" : "Not wired yet"}
                </p>
              </div>
            </GlassCard>

            <GlassCard hover className="min-w-0">
              <div className="flex flex-col">
                <p className="text-xs font-medium text-slate-400">Active Placements</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {summary.activePlacements?.toLocaleString() ?? "—"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {summary.activePlacements ? "Serving ads" : "Not wired yet"}
                </p>
              </div>
            </GlassCard>

            <GlassCard hover className="min-w-0">
              <div className="flex flex-col">
                <p className="text-xs font-medium text-slate-400">Impressions (24h)</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {summary.impressions24h?.toLocaleString() ?? "—"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {summary.impressions24h ? "Last 24 hours" : "Not wired yet"}
                </p>
              </div>
            </GlassCard>

            <GlassCard hover className="min-w-0">
              <div className="flex flex-col">
                <p className="text-xs font-medium text-slate-400">Clicks (24h)</p>
                <p className="mt-2 text-2xl font-bold text-white">
                  {summary.clicks24h?.toLocaleString() ?? "—"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {summary.clicks24h ? "Last 24 hours" : "Not wired yet"}
                </p>
              </div>
            </GlassCard>
          </>
        )}
      </section>

      {/* Two Column Grid: Chart + Alerts */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Traffic Trend Chart Placeholder */}
        <GlassCard className="lg:col-span-2" padding="none">
          <div className="border-b border-white/[0.06] p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Traffic Trend</h2>
                <p className="mt-1 text-sm text-slate-400">Impressions and clicks over time</p>
              </div>
              <DateRangeFilter value={dateRange} onChange={setDateRange} />
            </div>
          </div>
          <div className="flex h-64 items-center justify-center p-6">
            <EmptyState
              title="No data source wired yet"
              description="Chart will display traffic trends when backend analytics endpoint is implemented"
            />
          </div>
        </GlassCard>

        {/* Alerts & Flags */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-white">Alerts & Flags</h3>
          <p className="mt-1 text-sm text-slate-400">Issues requiring attention</p>
          
          <div className="mt-4 space-y-3">
            <EmptyState
              title="No alerts"
              description="Low budget campaigns and suspicious activity will appear here"
            />
          </div>
        </GlassCard>
      </section>
    </>
  );
};

export default AdminOverview;

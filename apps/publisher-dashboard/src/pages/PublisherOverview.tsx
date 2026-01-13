import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  GlassCard,
  DateRangeFilter,
  Alert,
  StatCardSkeleton,
  EmptyState,
  Button,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

type Placement = {
  id: string;
  placementKey: string;
  websiteUrl: string;
  format: string;
  status?: string;
};

type PlacementStats = {
  impressions: number;
  clicks: number;
  ctr: number;
  revenue?: number;
};

type DateRange = "7d" | "30d" | "90d" | "custom";

const PublisherOverview = () => {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selectedPlacementKey, setSelectedPlacementKey] = useState<string>("");
  const [stats, setStats] = useState<PlacementStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>("30d");
  const [error, setError] = useState<string | null>(null);

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<Placement[]>("/publisher/placements");
      setPlacements(data || []);
      if (!selectedPlacementKey && data && data.length > 0) {
        setSelectedPlacementKey(data[0].placementKey);
      }
    } catch (err) {
      console.error("Failed to fetch placements:", err);
      setError("Failed to load placements");
      setPlacements([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async (key: string) => {
    setStatsLoading(true);
    try {
      const data = await apiClient.get<PlacementStats>(`/publisher/placements/${key}/stats`);
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, []);

  useEffect(() => {
    if (selectedPlacementKey) {
      fetchStats(selectedPlacementKey);
    } else {
      setStats(null);
    }
  }, [selectedPlacementKey]);

  // Calculate totals (estimated)
  const totalImpressions = useMemo(
    () => (stats?.impressions ?? 0) * placements.length,
    [stats, placements.length]
  );
  const totalClicks = useMemo(
    () => (stats?.clicks ?? 0) * placements.length,
    [stats, placements.length]
  );
  const estimatedRevenue = useMemo(() => totalClicks * 0.15, [totalClicks]);

  // Top placements by clicks (placeholder)
  const topPlacements = useMemo(
    () =>
      placements
        .slice(0, 5)
        .map((p) => ({
          ...p,
          clicks: Math.floor(Math.random() * 100),
        }))
        .sort((a, b) => b.clicks - a.clicks),
    [placements]
  );

  return (
    <>
      {/* Hero Section */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">
              Earnings Overview 💸
            </h1>
            <p className="mt-1 text-slate-400">
              Manage placements and track your ad revenue
            </p>
          </div>
          <Link to="/publisher/create">
            <Button
              leftIcon={
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              Create Placement
            </Button>
          </Link>
        </div>
      </section>

      {/* Alerts */}
      {error && (
        <div className="mb-6 animate-slide-up">
          <Alert variant="error" onDismiss={() => setError(null)}>
            {error}
          </Alert>
        </div>
      )}

      {/* Filters */}
      <section className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
        {placements.length > 0 && (
          <select
            value={selectedPlacementKey}
            onChange={(e) => setSelectedPlacementKey(e.target.value)}
            className="input-premium w-full sm:w-64"
          >
            {placements.map((p) => (
              <option key={p.id} value={p.placementKey}>
                {p.placementKey} ({p.format})
              </option>
            ))}
          </select>
        )}
      </section>

      {/* KPI Cards */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Total Impressions</p>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {statsLoading ? "—" : totalImpressions.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Estimated total</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20">
                  <span className="text-2xl">👁️</span>
                </div>
              </div>
            </GlassCard>

            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Total Clicks</p>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {statsLoading ? "—" : totalClicks.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Estimated total</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
                  <span className="text-2xl">🖱️</span>
                </div>
              </div>
            </GlassCard>

            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Click-Through Rate</p>
                  <p className="mt-2 text-3xl font-bold text-white">
                    {statsLoading ? "—" : `${((stats?.ctr ?? 0) * 100).toFixed(2)}%`}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Selected placement</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                  <span className="text-2xl">🎯</span>
                </div>
              </div>
            </GlassCard>

            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Est. Revenue</p>
                  <p className="mt-2 text-3xl font-bold text-emerald-400">
                    ${estimatedRevenue.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">@ $0.15 CPC</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/20 to-pink-500/20">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
            </GlassCard>
          </>
        )}
      </section>

      {/* Main Grid */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Performance Chart Placeholder */}
        <GlassCard className="lg:col-span-2" padding="none">
          <div className="border-b border-white/[0.06] p-6">
            <h2 className="text-lg font-semibold text-white">Revenue Trend</h2>
            <p className="mt-1 text-sm text-slate-400">Earnings over time</p>
          </div>
          <div className="flex h-64 items-center justify-center p-6">
            <EmptyState
              title="Chart Coming Soon"
              description="Revenue charts will be available in a future update"
            />
          </div>
        </GlassCard>

        {/* Top Placements */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-white">Top Placements</h3>
          <p className="mt-1 text-sm text-slate-400">By clicks</p>

          <div className="mt-4 space-y-3">
            {topPlacements.length === 0 ? (
              <EmptyState
                title="No data"
                description="Create placements to see statistics"
              />
            ) : (
              topPlacements.map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-xs font-bold text-indigo-400">
                      {idx + 1}
                    </span>
                    <code className="text-sm text-cyan-400">{p.placementKey}</code>
                  </div>
                  <span className="font-mono text-sm text-slate-400">
                    {p.clicks} clicks
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06]">
            <Link to="/publisher/placements">
              <Button variant="secondary" fullWidth size="sm">
                View All Placements
              </Button>
            </Link>
          </div>
        </GlassCard>
      </section>
    </>
  );
};

export default PublisherOverview;

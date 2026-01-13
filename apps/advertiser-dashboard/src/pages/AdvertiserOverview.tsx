import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  GlassCard,
  DateRangeFilter,
  Alert,
  ProgressBar,
  StatCardSkeleton,
  EmptyState,
  Button,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

type Campaign = {
  id: string;
  name: string;
  status: string;
  budgetTotal: number;
  spent: number;
};

type CampaignStats = {
  impressions: number;
  clicks: number;
  ctr: number;
};

type DateRange = "7d" | "30d" | "90d" | "custom";

const AdvertiserOverview = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [stats, setStats] = useState<CampaignStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>("30d");
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<Campaign[]>("/advertiser/campaigns");
      setCampaigns(data || []);
      if (!selectedCampaignId && data && data.length > 0) {
        setSelectedCampaignId(data[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
      setError("Failed to load campaigns");
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async (id: string) => {
    setStatsLoading(true);
    try {
      const data = await apiClient.get<CampaignStats>(`/advertiser/campaigns/${id}/stats`);
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
    if (selectedCampaignId) {
      fetchStats(selectedCampaignId);
    } else {
      setStats(null);
    }
  }, [selectedCampaignId]);

  // Calculate totals
  const totalBudget = useMemo(() => campaigns.reduce((sum, c) => sum + c.budgetTotal, 0), [campaigns]);
  const totalSpent = useMemo(() => campaigns.reduce((sum, c) => sum + c.spent, 0), [campaigns]);
  const totalRemaining = totalBudget - totalSpent;

  return (
    <>
      {/* Hero Section */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">
              Welcome back! 👋
            </h1>
            <p className="mt-1 text-slate-400">
              Monitor your campaigns and track performance
            </p>
          </div>
          <Link to="/advertiser/create">
            <Button
              leftIcon={
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              Create Campaign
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
        {campaigns.length > 0 && (
          <select
            value={selectedCampaignId || ""}
            onChange={(e) => setSelectedCampaignId(e.target.value)}
            className="input-premium w-full sm:w-64"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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
                    {statsLoading ? "—" : (stats?.impressions ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Selected campaign</p>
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
                    {statsLoading ? "—" : (stats?.clicks ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Selected campaign</p>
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
                  <p className="mt-1 text-xs text-slate-500">Selected campaign</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                  <span className="text-2xl">🎯</span>
                </div>
              </div>
            </GlassCard>

            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">Total Spend</p>
                  <p className="mt-2 text-3xl font-bold text-white">
                    ${totalSpent.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">All campaigns</p>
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
        {/* Campaign Performance Placeholder */}
        <GlassCard className="lg:col-span-2" padding="none">
          <div className="border-b border-white/[0.06] p-6">
            <h2 className="text-lg font-semibold text-white">Campaign Performance</h2>
            <p className="mt-1 text-sm text-slate-400">Impressions and clicks over time</p>
          </div>
          <div className="flex h-64 items-center justify-center p-6">
            <EmptyState
              title="Chart Coming Soon"
              description="Performance charts will be available in a future update"
            />
          </div>
        </GlassCard>

        {/* Budget Summary */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-white">Budget Summary</h3>
          <p className="mt-1 text-sm text-slate-400">All campaigns combined</p>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Total Budget</span>
              <span className="font-mono font-semibold text-white">${totalBudget.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Total Spent</span>
              <span className="font-mono font-semibold text-rose-400">${totalSpent.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Remaining</span>
              <span className="font-mono font-semibold text-emerald-400">${totalRemaining.toFixed(2)}</span>
            </div>

            <div className="pt-2">
              <ProgressBar value={totalSpent} max={totalBudget} showLabel />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06]">
            <Link to="/advertiser/campaigns">
              <Button variant="secondary" fullWidth size="sm">
                View All Campaigns
              </Button>
            </Link>
          </div>
        </GlassCard>
      </section>
    </>
  );
};

export default AdvertiserOverview;

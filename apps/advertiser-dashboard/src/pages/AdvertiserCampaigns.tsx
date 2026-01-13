import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  GlassCard,
  Badge,
  getStatusVariant,
  DataTable,
  SearchInput,
  StatusFilter,
  ProgressBar,
  Button,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

type Campaign = {
  id: string;
  name: string;
  status: string;
  budgetTotal: number;
  budgetDaily: number;
  spent: number;
  format?: string;
};

const AdvertiserCampaigns = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<Campaign[]>("/advertiser/campaigns");
      setCampaigns(data || []);
    } catch (err) {
      console.error("Failed to fetch campaigns:", err);
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const filteredCampaigns = useMemo(() => {
    let filtered = campaigns;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) => c.name.toLowerCase().includes(query) || c.status.toLowerCase().includes(query)
      );
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }
    return filtered;
  }, [campaigns, searchQuery, statusFilter]);

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "paused", label: "Paused" },
    { value: "exhausted", label: "Exhausted" },
  ];

  const columns = [
    {
      key: "name",
      header: "Campaign",
      render: (campaign: Campaign) => (
        <span className="font-medium text-white">{campaign.name}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (campaign: Campaign) => (
        <Badge variant={getStatusVariant(campaign.status)} dot>
          {campaign.status}
        </Badge>
      ),
    },
    {
      key: "format",
      header: "Format",
      render: (campaign: Campaign) => (
        <span className="text-slate-400">{campaign.format || "native-billboard"}</span>
      ),
    },
    {
      key: "spent",
      header: "Spent",
      render: (campaign: Campaign) => (
        <span className="font-mono text-slate-300">${campaign.spent.toFixed(2)}</span>
      ),
    },
    {
      key: "budget",
      header: "Budget",
      render: (campaign: Campaign) => (
        <div className="w-32">
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-500">${campaign.spent.toFixed(0)}</span>
            <span className="text-slate-400">${campaign.budgetTotal.toFixed(0)}</span>
          </div>
          <ProgressBar value={campaign.spent} max={campaign.budgetTotal} size="sm" />
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: () => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" disabled title="Coming soon">
            View
          </Button>
          <Button variant="ghost" size="sm" disabled title="Coming soon" className="opacity-50">
            Pause
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">Campaigns</h1>
            <p className="mt-1 text-slate-400">
              Manage and monitor all your advertising campaigns
            </p>
          </div>
          <Link to="/advertiser/create">
            <Button
              leftIcon={
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              New Campaign
            </Button>
          </Link>
        </div>
      </section>

      {/* Campaigns Table */}
      <GlassCard padding="none">
        <div className="border-b border-white/[0.06] p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">All Campaigns</h2>
              <p className="mt-1 text-sm text-slate-400">
                {filteredCampaigns.length} campaign{filteredCampaigns.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search campaigns..."
                className="w-full sm:w-48"
              />
              <StatusFilter
                value={statusFilter}
                onChange={setStatusFilter}
                options={statusOptions}
              />
            </div>
          </div>
        </div>
        <DataTable
          columns={columns}
          data={filteredCampaigns}
          keyExtractor={(c) => c.id}
          loading={loading}
          emptyTitle="No campaigns yet"
          emptyDescription="Create your first campaign to start advertising"
          emptyAction={
            <Link to="/advertiser/create">
              <Button size="sm">Create Campaign</Button>
            </Link>
          }
        />
      </GlassCard>
    </>
  );
};

export default AdvertiserCampaigns;

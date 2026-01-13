import { useState, useMemo } from "react";
import {
  GlassCard,
  Badge,
  getStatusVariant,
  DataTable,
  SearchInput,
  StatusFilter,
  Button,
} from "@kridai/ui";

type Campaign = {
  id: string;
  name: string;
  status: string;
  advertiser?: string;
  budgetTotal: number;
  spent: number;
  impressions?: number;
  clicks?: number;
};

const AdminCampaigns = () => {
  const [loading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  // Placeholder data - would be fetched from API
  const [campaigns] = useState<Campaign[]>([]);

  const filteredCampaigns = useMemo(() => {
    let filtered = campaigns;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(c => c.name.toLowerCase().includes(q));
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter(c => c.status === statusFilter);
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
    { key: "name", header: "Campaign", render: (c: Campaign) => (
      <div>
        <span className="font-medium text-white">{c.name}</span>
        {c.advertiser && <p className="text-xs text-slate-500">{c.advertiser}</p>}
      </div>
    )},
    { key: "status", header: "Status", render: (c: Campaign) => <Badge variant={getStatusVariant(c.status)} dot>{c.status}</Badge> },
    { key: "budget", header: "Budget", render: (c: Campaign) => <span className="font-mono text-slate-300">${c.budgetTotal.toFixed(2)}</span> },
    { key: "spent", header: "Spent", render: (c: Campaign) => <span className="font-mono text-rose-400">${c.spent.toFixed(2)}</span> },
    { key: "impressions", header: "Impressions", render: (c: Campaign) => <span className="font-mono text-slate-400">{c.impressions?.toLocaleString() ?? "—"}</span> },
    { key: "clicks", header: "Clicks", render: (c: Campaign) => <span className="font-mono text-slate-400">{c.clicks?.toLocaleString() ?? "—"}</span> },
    { key: "actions", header: "Actions", render: () => (
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" disabled title="Coming soon">View</Button>
        <Button variant="ghost" size="sm" disabled title="Coming soon" className="text-amber-400">Suspend</Button>
      </div>
    )},
  ];

  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">Campaign Management</h1>
            <p className="mt-1 text-slate-400">
              Monitor and moderate all advertiser campaigns
            </p>
          </div>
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
          emptyTitle="No campaigns found"
          emptyDescription="Campaigns will appear here when the admin API is wired up"
        />
      </GlassCard>
    </>
  );
};

export default AdminCampaigns;

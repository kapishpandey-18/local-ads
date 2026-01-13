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

type Creative = {
  id: string;
  campaignId: string;
  campaignName?: string;
  format: string;
  headline: string;
  status: string;
  createdAt: string;
};

const AdminCreatives = () => {
  const [loading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  // Placeholder data - would be fetched from API
  const [creatives] = useState<Creative[]>([]);

  const filteredCreatives = useMemo(() => {
    let filtered = creatives;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.headline.toLowerCase().includes(q) || 
        c.campaignName?.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter(c => c.status === statusFilter);
    }
    return filtered;
  }, [creatives, searchQuery, statusFilter]);

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "paused", label: "Paused" },
    { value: "rejected", label: "Rejected" },
  ];

  const columns = [
    { key: "headline", header: "Creative", render: (c: Creative) => (
      <div>
        <span className="font-medium text-white">{c.headline}</span>
        {c.campaignName && <p className="text-xs text-slate-500">{c.campaignName}</p>}
      </div>
    )},
    { key: "format", header: "Format", render: (c: Creative) => <Badge variant="info">{c.format}</Badge> },
    { key: "status", header: "Status", render: (c: Creative) => <Badge variant={getStatusVariant(c.status)} dot>{c.status}</Badge> },
    { key: "createdAt", header: "Created", render: (c: Creative) => <span className="text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span> },
    { key: "actions", header: "Actions", render: () => (
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" disabled title="Coming soon">Preview</Button>
        <Button variant="ghost" size="sm" disabled title="Coming soon" className="text-emerald-400">Approve</Button>
        <Button variant="ghost" size="sm" disabled title="Coming soon" className="text-rose-400">Reject</Button>
      </div>
    )},
  ];

  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">Creative Management</h1>
            <p className="mt-1 text-slate-400">
              Review and moderate native ad creatives
            </p>
          </div>
        </div>
      </section>

      {/* Creatives Table */}
      <GlassCard padding="none">
        <div className="border-b border-white/[0.06] p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">All Creatives</h2>
              <p className="mt-1 text-sm text-slate-400">
                {filteredCreatives.length} creative{filteredCreatives.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search creatives..."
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
          data={filteredCreatives}
          keyExtractor={(c) => c.id}
          loading={loading}
          emptyTitle="No creatives to review"
          emptyDescription="Native ad creatives will appear here for moderation when the admin API is wired up"
        />
      </GlassCard>
    </>
  );
};

export default AdminCreatives;

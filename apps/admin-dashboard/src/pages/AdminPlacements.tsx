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

type Placement = {
  id: string;
  name: string;
  placementKey: string;
  publisher?: string;
  format: string;
  status?: string;
  impressions?: number;
  clicks?: number;
};

const AdminPlacements = () => {
  const [loading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  // Placeholder data - would be fetched from API
  const [placements] = useState<Placement[]>([]);

  const filteredPlacements = useMemo(() => {
    let filtered = placements;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.placementKey.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter(p => (p.status || "active") === statusFilter);
    }
    return filtered;
  }, [placements, searchQuery, statusFilter]);

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "suspended", label: "Suspended" },
  ];

  const columns = [
    { key: "name", header: "Placement", render: (p: Placement) => (
      <div>
        <span className="font-medium text-white">{p.name}</span>
        <code className="ml-2 rounded bg-slate-800/60 px-1.5 py-0.5 text-xs text-cyan-400">{p.placementKey}</code>
      </div>
    )},
    { key: "publisher", header: "Publisher", render: (p: Placement) => <span className="text-slate-400">{p.publisher || "—"}</span> },
    { key: "format", header: "Format", render: (p: Placement) => <Badge variant="info">{p.format}</Badge> },
    { key: "status", header: "Status", render: (p: Placement) => <Badge variant={getStatusVariant(p.status || "active")} dot>{p.status || "active"}</Badge> },
    { key: "impressions", header: "Impressions", render: (p: Placement) => <span className="font-mono text-slate-400">{p.impressions?.toLocaleString() ?? "—"}</span> },
    { key: "clicks", header: "Clicks", render: (p: Placement) => <span className="font-mono text-slate-400">{p.clicks?.toLocaleString() ?? "—"}</span> },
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
            <h1 className="text-2xl font-bold text-white lg:text-3xl">Placement Management</h1>
            <p className="mt-1 text-slate-400">
              Monitor and moderate all publisher placements
            </p>
          </div>
        </div>
      </section>

      {/* Placements Table */}
      <GlassCard padding="none">
        <div className="border-b border-white/[0.06] p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">All Placements</h2>
              <p className="mt-1 text-sm text-slate-400">
                {filteredPlacements.length} placement{filteredPlacements.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search placements..."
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
          data={filteredPlacements}
          keyExtractor={(p) => p.id}
          loading={loading}
          emptyTitle="No placements found"
          emptyDescription="Placements will appear here when the admin API is wired up"
        />
      </GlassCard>
    </>
  );
};

export default AdminPlacements;

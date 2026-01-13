import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  GlassCard,
  Badge,
  getStatusVariant,
  DataTable,
  SearchInput,
  StatusFilter,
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

const PublisherPlacements = () => {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<Placement[]>("/publisher/placements");
      setPlacements(data || []);
    } catch (err) {
      console.error("Failed to fetch placements:", err);
      setPlacements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, []);

  const filteredPlacements = useMemo(() => {
    let filtered = placements;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.placementKey.toLowerCase().includes(query) ||
          p.websiteUrl.toLowerCase().includes(query) ||
          p.format.toLowerCase().includes(query)
      );
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter((p) => (p.status || "active") === statusFilter);
    }
    return filtered;
  }, [placements, searchQuery, statusFilter]);

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "paused", label: "Paused" },
  ];

  const columns = [
    {
      key: "placementKey",
      header: "Placement",
      render: (placement: Placement) => (
        <div>
          <code className="rounded bg-slate-800/60 px-2 py-0.5 text-sm text-cyan-400">
            {placement.placementKey}
          </code>
        </div>
      ),
    },
    {
      key: "websiteUrl",
      header: "Website",
      render: (placement: Placement) => (
        <span className="text-slate-400">{placement.websiteUrl}</span>
      ),
    },
    {
      key: "format",
      header: "Format",
      render: (placement: Placement) => (
        <Badge variant="info">{placement.format}</Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (placement: Placement) => (
        <Badge variant={getStatusVariant(placement.status || "active")} dot>
          {placement.status || "active"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: () => (
        <div className="flex items-center gap-2">
          <Link to="/publisher/integrate">
            <Button variant="ghost" size="sm">
              Get Code
            </Button>
          </Link>
          <Button variant="ghost" size="sm" disabled title="Coming soon" className="opacity-50">
            Edit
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
            <h1 className="text-2xl font-bold text-white lg:text-3xl">Placements</h1>
            <p className="mt-1 text-slate-400">
              Manage your ad slots and integration settings
            </p>
          </div>
          <Link to="/publisher/create">
            <Button
              leftIcon={
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              New Placement
            </Button>
          </Link>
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
          emptyTitle="No placements yet"
          emptyDescription="Create your first placement to start earning"
          emptyAction={
            <Link to="/publisher/create">
              <Button size="sm">Create Placement</Button>
            </Link>
          }
        />
      </GlassCard>
    </>
  );
};

export default PublisherPlacements;

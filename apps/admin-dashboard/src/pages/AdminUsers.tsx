import { useState, useMemo } from "react";
import {
  GlassCard,
  Badge,
  getStatusVariant,
  DataTable,
  SearchInput,
  DateRangeFilter,
  StatusFilter,
  Button,
} from "@kridai/ui";

type DateRange = "7d" | "30d" | "90d" | "custom";

type User = {
  id: string;
  email: string;
  role: string;
  status?: string;
  createdAt: string;
};

const AdminUsers = () => {
  const [loading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange>("30d");
  
  // Placeholder data - would be fetched from API
  const [users] = useState<User[]>([]);

  const filteredUsers = useMemo(() => {
    let filtered = users;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(u => 
        u.email.toLowerCase().includes(q) || 
        u.role.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter(u => (u.status || "active") === statusFilter);
    }
    return filtered;
  }, [users, searchQuery, statusFilter]);

  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "suspended", label: "Suspended" },
  ];

  const columns = [
    { key: "email", header: "Email", render: (u: User) => <span className="font-medium text-white">{u.email}</span> },
    { key: "role", header: "Role", render: (u: User) => <Badge variant={u.role === "admin" ? "error" : u.role === "advertiser" ? "info" : "success"}>{u.role}</Badge> },
    { key: "status", header: "Status", render: (u: User) => <Badge variant={getStatusVariant(u.status || "active")} dot>{u.status || "active"}</Badge> },
    { key: "createdAt", header: "Created", render: (u: User) => <span className="text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</span> },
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
            <h1 className="text-2xl font-bold text-white lg:text-3xl">User Management</h1>
            <p className="mt-1 text-slate-400">
              View and manage all platform users
            </p>
          </div>
          <Button disabled title="Coming soon">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Invite User
          </Button>
        </div>
      </section>

      {/* Users Table */}
      <GlassCard padding="none">
        <div className="border-b border-white/[0.06] p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">All Users</h2>
              <p className="mt-1 text-sm text-slate-400">
                {filteredUsers.length} user{filteredUsers.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search users..."
                className="w-full sm:w-48"
              />
              <StatusFilter
                value={statusFilter}
                onChange={setStatusFilter}
                options={statusOptions}
              />
              <DateRangeFilter value={dateRange} onChange={setDateRange} />
            </div>
          </div>
        </div>
        <DataTable
          columns={columns}
          data={filteredUsers}
          keyExtractor={(u) => u.id}
          loading={loading}
          emptyTitle="No users found"
          emptyDescription="Users will appear here when the admin API is wired up"
        />
      </GlassCard>
    </>
  );
};

export default AdminUsers;

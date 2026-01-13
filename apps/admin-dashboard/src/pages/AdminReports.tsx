import { GlassCard, Button, EmptyState } from "@kridai/ui";

const reports = [
  { name: "Revenue Report", desc: "Financial summary and breakdown", icon: "💰", available: false },
  { name: "User Activity", desc: "Login patterns and engagement metrics", icon: "👥", available: false },
  { name: "Campaign Performance", desc: "Impressions, clicks, and CTR analysis", icon: "📊", available: false },
  { name: "Publisher Payouts", desc: "Earnings by publisher with export", icon: "💳", available: false },
  { name: "Fraud Detection", desc: "Suspicious patterns and anomalies", icon: "🔍", available: false },
  { name: "System Health", desc: "API latency and database metrics", icon: "⚡", available: false },
  { name: "Ad Inventory", desc: "Available placements and fill rate", icon: "📦", available: false },
  { name: "Geographic Analytics", desc: "Performance by city and region", icon: "🌍", available: false },
  { name: "Format Performance", desc: "Native banner vs billboard comparison", icon: "📐", available: false },
];

const AdminReports = () => {
  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">Reports</h1>
            <p className="mt-1 text-slate-400">
              Platform analytics, exports, and insights
            </p>
          </div>
          <Button variant="secondary" disabled title="Coming soon">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export All
          </Button>
        </div>
      </section>

      {/* Report Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => (
          <button
            key={report.name}
            disabled={!report.available}
            title={report.available ? undefined : "Coming soon"}
            className="flex items-start gap-4 rounded-2xl border border-white/[0.06] bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-6 text-left transition-all hover:border-white/[0.1] hover:bg-white/[0.02] disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <span className="text-3xl">{report.icon}</span>
            <div className="flex-1">
              <p className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{report.name}</p>
              <p className="mt-1 text-sm text-slate-400">{report.desc}</p>
              {!report.available && (
                <span className="mt-3 inline-block rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                  Coming Soon
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Quick Stats */}
      <section className="mt-8">
        <GlassCard>
          <h2 className="text-lg font-semibold text-white">Quick Export</h2>
          <p className="mt-1 text-sm text-slate-400">Download data for external analysis</p>
          <div className="mt-6">
            <EmptyState
              title="No data to export"
              description="Export functionality will be available when analytics endpoints are implemented"
            />
          </div>
        </GlassCard>
      </section>
    </>
  );
};

export default AdminReports;

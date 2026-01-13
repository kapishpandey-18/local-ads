import { GlassCard, Badge, EmptyState } from "@kridai/ui";

const AdminModeration = () => {
  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">Moderation Queue</h1>
            <p className="mt-1 text-slate-400">
              Review flagged content and suspicious activity
            </p>
          </div>
          <Badge variant="success" size="md">0 pending</Badge>
        </div>
      </section>

      {/* Moderation Categories */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Flagged Creatives */}
        <GlassCard>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Flagged Creatives</h2>
            <Badge variant="neutral">0</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">Creatives awaiting review</p>
          <div className="mt-6">
            <EmptyState
              title="Queue is empty"
              description="Flagged creatives will appear here for manual review"
            />
          </div>
        </GlassCard>

        {/* Suspicious Activity */}
        <GlassCard>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Suspicious Activity</h2>
            <Badge variant="neutral">0</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">Unusual patterns detected</p>
          <div className="mt-6">
            <EmptyState
              title="No suspicious activity"
              description="Unusual CTR patterns and click fraud will be flagged here"
            />
          </div>
        </GlassCard>

        {/* User Reports */}
        <GlassCard>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">User Reports</h2>
            <Badge variant="neutral">0</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">Reports from publishers/advertisers</p>
          <div className="mt-6">
            <EmptyState
              title="No reports"
              description="User-submitted reports will appear here"
            />
          </div>
        </GlassCard>

        {/* Low Budget Alerts */}
        <GlassCard>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Low Budget Campaigns</h2>
            <Badge variant="neutral">0</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-400">Campaigns running low on budget</p>
          <div className="mt-6">
            <EmptyState
              title="All campaigns funded"
              description="Campaigns with less than 10% budget remaining will appear here"
            />
          </div>
        </GlassCard>
      </div>
    </>
  );
};

export default AdminModeration;

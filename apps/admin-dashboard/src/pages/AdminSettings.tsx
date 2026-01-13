import { GlassCard, Badge } from "@kridai/ui";

const systemSettings = [
  { name: "API Rate Limits", value: "1000 req/min", category: "Performance" },
  { name: "JWT Token Expiry", value: "24 hours", category: "Security" },
  { name: "Bcrypt Cost Factor", value: "12", category: "Security" },
  { name: "Database Pool Size", value: "10 connections", category: "Performance" },
  { name: "Impression Dedupe Window", value: "< 1 second", category: "Business Logic" },
  { name: "Min Password Length", value: "6 characters", category: "Security" },
  { name: "Supported Ad Formats", value: "native-banner, native-billboard", category: "Business Logic" },
  { name: "Default CPC", value: "$0.10", category: "Business Logic" },
];

const AdminSettings = () => {
  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl">System Settings</h1>
            <p className="mt-1 text-slate-400">
              Platform configuration and parameters
            </p>
          </div>
          <Badge variant="warning">Read Only</Badge>
        </div>
      </section>

      {/* Settings Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Security Settings */}
        <GlassCard>
          <h2 className="text-lg font-semibold text-white">Security</h2>
          <p className="mt-1 text-sm text-slate-400">Authentication and encryption settings</p>
          <div className="mt-6 space-y-3">
            {systemSettings
              .filter((s) => s.category === "Security")
              .map((setting) => (
                <div
                  key={setting.name}
                  className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3"
                >
                  <span className="text-sm text-slate-300">{setting.name}</span>
                  <span className="font-mono text-sm text-white">{setting.value}</span>
                </div>
              ))}
          </div>
        </GlassCard>

        {/* Performance Settings */}
        <GlassCard>
          <h2 className="text-lg font-semibold text-white">Performance</h2>
          <p className="mt-1 text-sm text-slate-400">Rate limits and resource allocation</p>
          <div className="mt-6 space-y-3">
            {systemSettings
              .filter((s) => s.category === "Performance")
              .map((setting) => (
                <div
                  key={setting.name}
                  className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3"
                >
                  <span className="text-sm text-slate-300">{setting.name}</span>
                  <span className="font-mono text-sm text-white">{setting.value}</span>
                </div>
              ))}
          </div>
        </GlassCard>

        {/* Business Logic Settings */}
        <GlassCard className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-white">Business Logic</h2>
          <p className="mt-1 text-sm text-slate-400">Ad serving and tracking rules</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {systemSettings
              .filter((s) => s.category === "Business Logic")
              .map((setting) => (
                <div
                  key={setting.name}
                  className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3"
                >
                  <span className="text-sm text-slate-300">{setting.name}</span>
                  <span className="font-mono text-sm text-white">{setting.value}</span>
                </div>
              ))}
          </div>
        </GlassCard>

        {/* Environment Info */}
        <GlassCard className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-white">Environment</h2>
          <p className="mt-1 text-sm text-slate-400">Current deployment information</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3">
              <p className="text-xs text-slate-500">Environment</p>
              <p className="mt-1 font-mono text-sm text-rose-400">Development</p>
            </div>
            <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3">
              <p className="text-xs text-slate-500">API Version</p>
              <p className="mt-1 font-mono text-sm text-white">v1.0.0</p>
            </div>
            <div className="rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3">
              <p className="text-xs text-slate-500">Database</p>
              <p className="mt-1 font-mono text-sm text-emerald-400">PostgreSQL 16</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </>
  );
};

export default AdminSettings;

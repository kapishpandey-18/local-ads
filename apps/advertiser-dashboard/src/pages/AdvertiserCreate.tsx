import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GlassCard,
  Alert,
  Button,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

const AdvertiserCreate = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState({
    name: "",
    budgetTotal: 500,
    budgetDaily: 50,
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      await apiClient.post("/advertiser/campaigns", {
        name: form.name,
        budgetTotal: Number(form.budgetTotal),
        budgetDaily: Number(form.budgetDaily),
        startDate: form.startDate,
        endDate: form.endDate,
      });
      setMessage({ text: "Campaign created successfully!", type: "success" });
      setTimeout(() => {
        navigate("/advertiser/campaigns");
      }, 1500);
    } catch (err) {
      setMessage({ text: (err as Error).message || "Failed to create campaign", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-white lg:text-3xl">Create Campaign</h1>
          <p className="mt-1 text-slate-400">
            Set up a new advertising campaign with targeting and budget
          </p>
        </div>
      </section>

      {/* Alerts */}
      {message && (
        <div className="mb-6 animate-slide-up">
          <Alert variant={message.type} onDismiss={() => setMessage(null)}>
            {message.text}
          </Alert>
        </div>
      )}

      <div className="max-w-2xl">
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Campaign Name</label>
              <input
                className="input-premium"
                placeholder="Summer Sale 2026"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Total Budget</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500">$</span>
                  <input
                    type="number"
                    className="input-premium pl-8"
                    placeholder="500"
                    value={form.budgetTotal}
                    onChange={(e) => setForm({ ...form, budgetTotal: Number(e.target.value) })}
                    required
                    min={1}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">Maximum spend for this campaign</p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Daily Cap</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500">$</span>
                  <input
                    type="number"
                    className="input-premium pl-8"
                    placeholder="50"
                    value={form.budgetDaily}
                    onChange={(e) => setForm({ ...form, budgetDaily: Number(e.target.value) })}
                    required
                    min={1}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">Maximum daily spend</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="input-premium"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="input-premium"
                  required
                />
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <h3 className="text-sm font-semibold text-white mb-2">Campaign Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Budget</span>
                  <span className="font-mono text-white">${form.budgetTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Daily Cap</span>
                  <span className="font-mono text-white">${form.budgetDaily.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Duration</span>
                  <span className="text-white">
                    {Math.ceil(
                      (new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )}{" "}
                    days
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/advertiser/campaigns")}
              >
                Cancel
              </Button>
              <Button type="submit" fullWidth disabled={submitting}>
                {submitting ? "Creating..." : "Launch Campaign 🚀"}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </>
  );
};

export default AdvertiserCreate;

import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GlassCard,
  Alert,
  Badge,
  Button,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

const PublisherCreate = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState({
    placementKey: "",
    websiteUrl: "",
    format: "native-billboard",
    category: "",
    city: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      await apiClient.post("/publisher/placements", {
        placementKey: form.placementKey.trim().toLowerCase().replace(/\s+/g, "-"),
        websiteUrl: form.websiteUrl,
        format: form.format,
        category: form.category || undefined,
        city: form.city || undefined,
      });
      setMessage({ text: "Placement created successfully!", type: "success" });
      setTimeout(() => {
        navigate("/publisher/integrate");
      }, 1500);
    } catch (err) {
      setMessage({ text: (err as Error).message || "Failed to create placement", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-white lg:text-3xl">Create Placement</h1>
          <p className="mt-1 text-slate-400">
            Set up a new ad slot on your website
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <GlassCard>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Placement Key <span className="text-rose-400">*</span>
              </label>
              <input
                className="input-premium"
                placeholder="homepage-sidebar"
                value={form.placementKey}
                onChange={(e) => setForm({ ...form, placementKey: e.target.value })}
                required
              />
              <p className="mt-1 text-xs text-slate-500">
                Unique identifier for this ad slot (e.g., homepage-sidebar, article-bottom)
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Website URL <span className="text-rose-400">*</span>
              </label>
              <input
                className="input-premium"
                placeholder="https://yoursite.com"
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Format <span className="text-rose-400">*</span>
              </label>
              <select
                className="input-premium"
                value={form.format}
                onChange={(e) => setForm({ ...form, format: e.target.value })}
                required
              >
                <option value="native-billboard">Native Billboard (300×250)</option>
                <option value="native-banner">Native Banner (320×50)</option>
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Category
                </label>
                <input
                  className="input-premium"
                  placeholder="Technology, News..."
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
                <p className="mt-1 text-xs text-slate-500">For ad targeting</p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  City
                </label>
                <input
                  className="input-premium"
                  placeholder="San Francisco"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
                <p className="mt-1 text-xs text-slate-500">For geo-targeting</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/publisher/placements")}
              >
                Cancel
              </Button>
              <Button type="submit" fullWidth disabled={submitting}>
                {submitting ? "Creating..." : "Create Placement 🚀"}
              </Button>
            </div>
          </form>
        </GlassCard>

        {/* Preview */}
        <GlassCard>
          <h3 className="text-lg font-semibold text-white mb-4">Format Preview</h3>
          <p className="text-sm text-slate-400 mb-6">
            See the dimensions for your selected format
          </p>

          <div className="space-y-6">
            <div
              className={`
                mx-auto rounded-xl border-2 transition-all duration-300
                flex items-center justify-center
                ${form.format === "native-billboard"
                  ? "w-[300px] h-[250px] border-indigo-500/50 bg-indigo-500/10"
                  : "w-[300px] h-[166px] border-white/[0.08] bg-white/[0.02] opacity-50"
                }
              `}
            >
              <div className="text-center">
                <Badge variant={form.format === "native-billboard" ? "info" : "neutral"}>
                  Native Billboard
                </Badge>
                <p className="text-xs text-slate-500 mt-2">300×250</p>
              </div>
            </div>

            <div
              className={`
                mx-auto rounded-xl border-2 transition-all duration-300
                flex items-center justify-center
                ${form.format === "native-banner"
                  ? "w-[320px] h-[50px] border-indigo-500/50 bg-indigo-500/10"
                  : "w-[320px] h-[50px] border-white/[0.08] bg-white/[0.02] opacity-50"
                }
              `}
            >
              <div className="text-center">
                <Badge variant={form.format === "native-banner" ? "info" : "neutral"}>
                  Native Banner
                </Badge>
                <span className="text-xs text-slate-500 ml-2">320×50</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06]">
            <h4 className="text-sm font-medium text-white mb-2">Placement Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Key</span>
                <code className="text-cyan-400">
                  {form.placementKey || "—"}
                </code>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Format</span>
                <span className="text-white">{form.format}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Category</span>
                <span className="text-white">{form.category || "—"}</span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </>
  );
};

export default PublisherCreate;

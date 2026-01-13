import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import {
  GlassCard,
  Badge,
  Alert,
  EmptyState,
  Button,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

type Campaign = {
  id: string;
  name: string;
};

const AdvertiserCreatives = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState({
    campaignId: "",
    format: "native-billboard",
    headline: "",
    description: "",
    ctaText: "Learn More",
    clickUrl: "",
    mainImageUrl: "",
    logoUrl: "",
    brandName: "",
  });

  useEffect(() => {
    const fetchCampaigns = async () => {
      setLoading(true);
      try {
        const data = await apiClient.get<Campaign[]>("/advertiser/campaigns");
        setCampaigns(data || []);
      } catch (err) {
        console.error("Failed to fetch campaigns:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      await apiClient.post("/advertiser/creatives", {
        campaignId: form.campaignId,
        format: form.format,
        assets: {
          headline: form.headline,
          description: form.description || undefined,
          cta_text: form.ctaText,
          click_url: form.clickUrl,
          main_image_url: form.mainImageUrl || undefined,
          logo_url: form.logoUrl || undefined,
          brand_name: form.brandName || undefined,
        },
      });
      setForm({
        ...form,
        headline: "",
        description: "",
        clickUrl: "",
        mainImageUrl: "",
        logoUrl: "",
        brandName: "",
      });
      setMessage({ text: "Native creative uploaded successfully!", type: "success" });
    } catch (err) {
      setMessage({ text: (err as Error).message || "Failed to upload creative", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-white lg:text-3xl">Native Creatives</h1>
          <p className="mt-1 text-slate-400">
            Create and manage native ad assets for your campaigns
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
        {/* Creative Form */}
        <GlassCard>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">Upload Native Creative</h2>
            <p className="mt-1 text-sm text-slate-400">Add structured native ad assets</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Select Campaign</label>
                <select
                  className="input-premium"
                  value={form.campaignId}
                  onChange={(e) => setForm({ ...form, campaignId: e.target.value })}
                  required
                  disabled={loading}
                >
                  <option value="">Choose a campaign...</option>
                  {campaigns.map((campaign) => (
                    <option key={campaign.id} value={campaign.id}>
                      {campaign.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Format</label>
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
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <h3 className="mb-4 text-sm font-semibold text-white">Native Assets</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Headline <span className="text-rose-400">*</span>
                    <span className="ml-2 text-xs text-slate-500">Max 60 chars</span>
                  </label>
                  <input
                    className="input-premium"
                    placeholder="Summer Sale - 25% Off Everything!"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                    maxLength={60}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Description
                    <span className="ml-2 text-xs text-slate-500">Max 120 chars</span>
                  </label>
                  <input
                    className="input-premium"
                    placeholder="Shop our entire collection with exclusive discounts"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    maxLength={120}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    CTA Text <span className="text-rose-400">*</span>
                    <span className="ml-2 text-xs text-slate-500">Max 20 chars</span>
                  </label>
                  <input
                    className="input-premium"
                    placeholder="Shop Now"
                    value={form.ctaText}
                    onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                    maxLength={20}
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Brand Name</label>
                  <input
                    className="input-premium"
                    placeholder="Your Brand"
                    value={form.brandName}
                    onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Click URL <span className="text-rose-400">*</span>
                  </label>
                  <input
                    className="input-premium"
                    placeholder="https://yoursite.com/landing"
                    value={form.clickUrl}
                    onChange={(e) => setForm({ ...form, clickUrl: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Main Image URL</label>
                  <input
                    className="input-premium"
                    placeholder="https://cdn.example.com/image.jpg"
                    value={form.mainImageUrl}
                    onChange={(e) => setForm({ ...form, mainImageUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Logo URL</label>
                  <input
                    className="input-premium"
                    placeholder="https://cdn.example.com/logo.png"
                    value={form.logoUrl}
                    onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <Button type="submit" fullWidth disabled={submitting || loading}>
              {submitting ? "Uploading..." : "Upload Creative"}
            </Button>
          </form>
        </GlassCard>

        {/* Creative Preview */}
        <GlassCard>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">Preview</h2>
            <p className="mt-1 text-sm text-slate-400">How your ad will appear</p>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <Badge variant={form.format === "native-billboard" ? "info" : "neutral"}>
              {form.format === "native-billboard" ? "300×250" : "320×50"}
            </Badge>
          </div>

          {form.headline ? (
            <div
              className={`rounded-xl border border-white/[0.08] bg-slate-900/50 overflow-hidden ${
                form.format === "native-billboard" ? "w-[300px]" : "w-[320px]"
              }`}
            >
              {form.format === "native-billboard" ? (
                // Billboard preview
                <div className="p-4">
                  {form.mainImageUrl && (
                    <div className="h-32 rounded-lg bg-slate-800 mb-3 flex items-center justify-center overflow-hidden">
                      <img
                        src={form.mainImageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    {form.logoUrl && (
                      <img
                        src={form.logoUrl}
                        alt="Logo"
                        className="h-6 w-6 rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    )}
                    {form.brandName && (
                      <span className="text-xs text-slate-400">{form.brandName}</span>
                    )}
                  </div>
                  <h4 className="font-semibold text-white text-sm">{form.headline}</h4>
                  {form.description && (
                    <p className="text-xs text-slate-400 mt-1">{form.description}</p>
                  )}
                  <button className="mt-3 w-full rounded-lg bg-indigo-500 py-2 text-xs font-semibold text-white">
                    {form.ctaText}
                  </button>
                </div>
              ) : (
                // Banner preview
                <div className="h-[50px] flex items-center px-3 gap-3">
                  {form.logoUrl && (
                    <img
                      src={form.logoUrl}
                      alt="Logo"
                      className="h-8 w-8 rounded"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{form.headline}</p>
                    {form.brandName && (
                      <p className="text-[10px] text-slate-400 truncate">{form.brandName}</p>
                    )}
                  </div>
                  <button className="rounded-md bg-indigo-500 px-3 py-1 text-[10px] font-semibold text-white whitespace-nowrap">
                    {form.ctaText}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              title="Enter creative details"
              description="Fill in the form to see a preview of your native ad"
            />
          )}
        </GlassCard>
      </div>
    </>
  );
};

export default AdvertiserCreatives;

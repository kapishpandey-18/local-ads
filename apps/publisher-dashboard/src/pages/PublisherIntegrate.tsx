import { useEffect, useState } from "react";
import {
  GlassCard,
  CopyButton,
  Badge,
  EmptyState,
} from "@kridai/ui";
import { apiClient } from "@kridai/ui/lib/apiClient";

type Placement = {
  id: string;
  placementKey: string;
  format: string;
};

const PublisherIntegrate = () => {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selectedPlacementKey, setSelectedPlacementKey] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlacements = async () => {
      setLoading(true);
      try {
        const data = await apiClient.get<Placement[]>("/publisher/placements");
        setPlacements(data || []);
        if (data && data.length > 0) {
          setSelectedPlacementKey(data[0].placementKey);
        }
      } catch (err) {
        console.error("Failed to fetch placements:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlacements();
  }, []);

  const selectedFormat = placements.find((p) => p.placementKey === selectedPlacementKey)?.format || "native-billboard";

  const sdkSnippet = `<script src="https://cdn.kridai.com/sdk/v1.js"></script>
<kridai-ad
  placement="${selectedPlacementKey}"
  format="${selectedFormat}">
</kridai-ad>`;

  const reactSnippet = `import { KridaiAd } from '@kridai/sdk';

function App() {
  return (
    <KridaiAd
      placement="${selectedPlacementKey}"
      format="${selectedFormat}"
    />
  );
}`;

  const npmInstall = `npm install @kridai/sdk`;

  return (
    <>
      {/* Header */}
      <section className="mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-white lg:text-3xl">Integration Guide</h1>
          <p className="mt-1 text-slate-400">
            Copy the code snippets below to add ads to your website
          </p>
        </div>
      </section>

      {loading ? (
        <GlassCard>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-slate-800 rounded w-1/4"></div>
            <div className="h-32 bg-slate-800 rounded"></div>
          </div>
        </GlassCard>
      ) : placements.length === 0 ? (
        <GlassCard>
          <EmptyState
            title="No placements yet"
            description="Create a placement first to get your integration code"
          />
        </GlassCard>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Placement Selector */}
          <GlassCard className="lg:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Select Placement</h2>
                <p className="mt-1 text-sm text-slate-400">Choose which placement to integrate</p>
              </div>
              <select
                className="input-premium w-full sm:w-64"
                value={selectedPlacementKey}
                onChange={(e) => setSelectedPlacementKey(e.target.value)}
              >
                {placements.map((p) => (
                  <option key={p.id} value={p.placementKey}>
                    {p.placementKey} ({p.format})
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Badge variant="info">{selectedFormat}</Badge>
              <span className="text-xs text-slate-500">
                {selectedFormat === "native-billboard" ? "300×250" : "320×50"}
              </span>
            </div>
          </GlassCard>

          {/* HTML/JavaScript Integration */}
          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">HTML / JavaScript</h3>
                <p className="mt-1 text-sm text-slate-400">For vanilla HTML websites</p>
              </div>
              <Badge variant="success">Recommended</Badge>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-slate-950/50 p-4 mb-4">
              <pre className="overflow-x-auto text-xs text-slate-300">
                <code>{sdkSnippet}</code>
              </pre>
            </div>

            <CopyButton
              text={sdkSnippet}
              label="Copy HTML Snippet"
              className="w-full justify-center"
            />
          </GlassCard>

          {/* React Integration */}
          <GlassCard>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-white">React</h3>
              <p className="mt-1 text-sm text-slate-400">For React/Next.js applications</p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-slate-950/50 p-4 mb-4">
              <p className="text-xs text-slate-500 mb-2">1. Install the SDK:</p>
              <pre className="overflow-x-auto text-xs text-cyan-400">
                <code>{npmInstall}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-slate-950/50 p-4 mb-4">
              <p className="text-xs text-slate-500 mb-2">2. Use the component:</p>
              <pre className="overflow-x-auto text-xs text-slate-300">
                <code>{reactSnippet}</code>
              </pre>
            </div>

            <CopyButton
              text={reactSnippet}
              label="Copy React Code"
              className="w-full justify-center"
            />
          </GlassCard>

          {/* Preview */}
          <GlassCard className="lg:col-span-2">
            <h3 className="text-lg font-semibold text-white mb-4">Preview</h3>
            <p className="text-sm text-slate-400 mb-6">
              This is how the ad container will appear on your website
            </p>

            <div className="flex justify-center">
              <div
                className={`
                  rounded-xl border-2 border-dashed border-indigo-500/30 bg-indigo-500/5
                  flex items-center justify-center
                  ${selectedFormat === "native-billboard" ? "w-[300px] h-[250px]" : "w-[320px] h-[50px]"}
                `}
              >
                <div className="text-center">
                  <p className="text-sm font-medium text-indigo-400">Ad Placeholder</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedFormat === "native-billboard" ? "300×250" : "320×50"}
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
};

export default PublisherIntegrate;

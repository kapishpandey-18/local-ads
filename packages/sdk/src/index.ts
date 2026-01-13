const DEFAULT_BASE_URL = "http://localhost:8080/api/public";

declare global {
  interface Window {
    kridaiAdsConfig?: {
      apiBaseUrl?: string;
    };
  }
}

type AdResponse = {
  adId: string;
  creativeId: string;
  imageUrl: string;
  clickUrl: string;
  width: number;
  height: number;
};

const getApiBaseUrl = () => window.kridaiAdsConfig?.apiBaseUrl || DEFAULT_BASE_URL;

class KridaiAdsElement extends HTMLElement {
  private shadow: ShadowRoot;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.renderSkeleton();
    this.loadAd();
  }

  private async loadAd() {
    const placementKey = this.getAttribute("placement-key");
    const format = this.getAttribute("placement-format");
    const city = this.getAttribute("city");
    const category = this.getAttribute("category");

    if (!placementKey || !format) {
      this.renderError("Missing placement configuration");
      return;
    }

    try {
      const params = new URLSearchParams({
        placementKey,
        format,
      });
      if (city) params.append("city", city);
      if (category) params.append("category", category);

      const response = await fetch(`${getApiBaseUrl()}/ads?${params.toString()}`);
      if (!response.ok) throw new Error(await response.text());
      const payload = (await response.json()) as AdResponse;
      this.renderAd(payload);
      this.trackImpression(payload);
    } catch (err) {
      this.renderError((err as Error).message || "Unable to load ad");
    }
  }

  private renderSkeleton() {
    this.shadow.innerHTML = `
      <style>
        :host {
          display: block;
          min-height: 250px;
          min-width: 300px;
          background: #0f172a;
          border-radius: 12px;
          border: 1px solid rgba(148, 163, 184, 0.25);
          overflow: hidden;
        }
        .skeleton {
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, rgba(30, 41, 59, 0.6), rgba(30, 41, 59, 0.2), rgba(30, 41, 59, 0.6));
          animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer {
          0% { background-position: -200px 0; }
          100% { background-position: 200px 0; }
        }
      </style>
      <div class="skeleton"></div>
    `;
  }

  private renderAd(ad: AdResponse) {
    const clickUrl = ad.clickUrl.startsWith("http") ? ad.clickUrl : `${getApiBaseUrl()}${ad.clickUrl}`;
    this.shadow.innerHTML = `
      <style>
        :host {
          display: block;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.25);
        }
        a {
          display: inline-block;
          width: 100%;
          height: 100%;
          background: #000;
        }
        img {
          display: block;
          width: 100%;
          height: auto;
        }
      </style>
      <a href="${clickUrl}" target="_blank" rel="noopener noreferrer">
        <img src="${ad.imageUrl}" alt="Sponsored banner" width="${ad.width}" height="${ad.height}" />
      </a>
    `;
  }

  private renderError(message: string) {
    this.shadow.innerHTML = `
      <style>
        :host {
          display: block;
          border: 1px dashed rgba(148, 163, 184, 0.4);
          border-radius: 12px;
          padding: 16px;
          font-family: sans-serif;
          color: rgba(248, 250, 252, 0.8);
          background: #0f172a;
        }
      </style>
      <div>Ad unavailable • ${message}</div>
    `;
  }

  private async trackImpression(ad: AdResponse) {
    try {
      await fetch(`${getApiBaseUrl()}/track/impression`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adId: ad.adId,
          creativeId: ad.creativeId,
          placementKey: this.getAttribute("placement-key"),
        }),
      });
    } catch {
      // ignore tracking failures
    }
  }
}

if (!customElements.get("kridai-ads")) {
  customElements.define("kridai-ads", KridaiAdsElement);
}

import { buildSeo, SeoConfig, SITE_NAME } from "@/lib/seo";

const setMeta = (selector: string, attributes: Record<string, string>) => {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement("meta");
    document.head.appendChild(tag);
  }

  Object.entries(attributes).forEach(([key, value]) => tag?.setAttribute(key, value));
};

const setLink = (rel: string, href: string) => {
  let tag = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute("href", href);
};

export const applySeo = (config: SeoConfig) => {
  const seo = buildSeo(config);

  document.title = seo.title;
  setMeta('meta[name="description"]', { name: "description", content: seo.description });
  setMeta('meta[name="robots"]', {
    name: "robots",
    content: seo.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
  });
  setMeta('meta[property="og:site_name"]', { property: "og:site_name", content: SITE_NAME });
  setMeta('meta[property="og:type"]', { property: "og:type", content: seo.type });
  setMeta('meta[property="og:title"]', { property: "og:title", content: seo.title });
  setMeta('meta[property="og:description"]', { property: "og:description", content: seo.description });
  setMeta('meta[property="og:url"]', { property: "og:url", content: seo.canonical });
  setMeta('meta[property="og:image"]', { property: "og:image", content: seo.image });
  setMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
  setMeta('meta[name="twitter:title"]', { name: "twitter:title", content: seo.title });
  setMeta('meta[name="twitter:description"]', { name: "twitter:description", content: seo.description });
  setMeta('meta[name="twitter:image"]', { name: "twitter:image", content: seo.image });
  setLink("canonical", seo.canonical);

  const existing = document.head.querySelector<HTMLScriptElement>('script[data-brajsoul-seo="true"]');
  existing?.remove();

  if (seo.structuredData) {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.brajsoulSeo = "true";
    script.textContent = JSON.stringify(seo.structuredData);
    document.head.appendChild(script);
  }
};

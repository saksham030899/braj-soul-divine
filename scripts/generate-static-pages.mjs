import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_OG_IMAGE,
  routeSeoData,
  SITE_NAME,
  SITE_URL,
} from "../src/lib/seo-data.js";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const distDir = join(rootDir, "dist");
const template = await readFile(join(distDir, "index.html"), "utf8");

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const canonicalUrl = (path) => `${SITE_URL}${path === "/" ? "" : path}`;

const renderSeoHead = (config, { includeCanonical = true } = {}) => {
  const canonical = canonicalUrl(config.path || "/");
  const image = config.image || DEFAULT_OG_IMAGE;
  const type = config.type || "website";
  const robots = config.noindex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large";
  const lines = [
    `    <title>${escapeHtml(config.title)}</title>`,
    `    <meta name="description" content="${escapeHtml(config.description)}">`,
    `    <meta name="robots" content="${robots}">`,
    `    <meta property="og:type" content="${type}">`,
    `    <meta property="og:site_name" content="${SITE_NAME}">`,
    `    <meta property="og:title" content="${escapeHtml(config.title)}">`,
    `    <meta property="og:description" content="${escapeHtml(config.description)}">`,
    `    <meta property="og:url" content="${canonical}">`,
    `    <meta property="og:image" content="${escapeHtml(image)}">`,
    '    <meta name="twitter:card" content="summary_large_image">',
    `    <meta name="twitter:title" content="${escapeHtml(config.title)}">`,
    `    <meta name="twitter:description" content="${escapeHtml(config.description)}">`,
    `    <meta name="twitter:image" content="${escapeHtml(image)}">`,
  ];

  if (includeCanonical) {
    lines.splice(3, 0, `    <link rel="canonical" href="${canonical}">`);
  }

  if (config.structuredData) {
    const json = JSON.stringify(config.structuredData).replaceAll("<", "\\u003c");
    lines.push(`    <script type="application/ld+json" data-brajsoul-seo="true">${json}</script>`);
  }

  return lines.join("\n");
};

const withSeo = (html, config, options) =>
  html.replace(
    /<!-- BRAJSOUL_SEO_START -->[\s\S]*?<!-- BRAJSOUL_SEO_END -->/,
    `<!-- BRAJSOUL_SEO_START -->\n${renderSeoHead(config, options)}\n    <!-- BRAJSOUL_SEO_END -->`,
  );

const outputPathForRoute = (route) =>
  route === "/"
    ? join(distDir, "index.html")
    : join(distDir, ...route.slice(1).split("/"), "index.html");

for (const [route, config] of Object.entries(routeSeoData)) {
  const outputPath = outputPathForRoute(route);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, withSeo(template, config), "utf8");
}

const notFound = {
  title: "Page Not Found | BrajSoul",
  description: "This BrajSoul page could not be found.",
  path: "/404",
  noindex: true,
};

await writeFile(
  join(distDir, "404.html"),
  withSeo(template, notFound, { includeCanonical: false }),
  "utf8",
);

console.log(`Generated ${Object.keys(routeSeoData).length} route documents and 404.html.`);

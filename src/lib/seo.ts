import {
  DEFAULT_OG_IMAGE,
  routeSeoData,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo-data.js";

export { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL };

export type SeoConfig = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
  structuredData?: Record<string, unknown>;
};

const absoluteUrl = (path = "/") => `${SITE_URL}${path === "/" ? "" : path}`;

export const routeSeo = routeSeoData as Record<string, SeoConfig>;

export const getSeoForPath = (pathname: string): SeoConfig => {
  if (routeSeo[pathname]) {
    return routeSeo[pathname];
  }

  if (pathname.startsWith("/blog/")) {
    return {
      ...routeSeo["/blog"],
      title: "BrajSoul Blog Post",
      description: routeSeo["/blog"].description,
      path: pathname,
      type: "article",
    };
  }

  return {
    title: "Page Not Found | BrajSoul",
    description: "This BrajSoul page could not be found.",
    path: pathname,
    noindex: true,
  };
};

export const buildSeo = (config: SeoConfig): Required<Omit<SeoConfig, "structuredData">> & {
  canonical: string;
  structuredData?: Record<string, unknown>;
} => ({
  title: config.title,
  description: config.description,
  path: config.path || "/",
  image: config.image || DEFAULT_OG_IMAGE,
  type: config.type || "website",
  noindex: Boolean(config.noindex),
  canonical: absoluteUrl(config.path || "/"),
  structuredData: config.structuredData,
});

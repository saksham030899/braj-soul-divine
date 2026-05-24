export const SITE_URL = "https://www.brajsoul.com";
export const SITE_NAME = "BrajSoul";
export const DEFAULT_OG_IMAGE =
  "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/68ccfc7a-0619-4b6e-98fa-b6115be4f786";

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

export const routeSeo: Record<string, SeoConfig> = {
  "/": {
    title: "BrajSoul - Braj Bhumi Stories, Mathura Vrindavan Guide",
    description:
      "India's dedicated digital home for Braj Bhumi: Mathura, Vrindavan, Barsana, Gokul and Nandgaon stories, yatra planning, temple guides and sacred experiences.",
    path: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: ["en-IN", "hi-IN"],
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/blog?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  },
  "/mathura": {
    title: "Mathura Guide - Temples, Aarti Timings and Krishna Janmabhoomi | BrajSoul",
    description:
      "Plan a Mathura visit with BrajSoul's guide to Krishna Janmabhoomi, Dwarkadhish Mandir, Vishram Ghat, aarti timings, festivals and travel routes.",
    path: "/mathura",
  },
  "/vrindavan": {
    title: "Vrindavan Guide - Banke Bihari, Prem Mandir, ISKCON and Aarti | BrajSoul",
    description:
      "Explore Vrindavan temples, Banke Bihari darshan, Prem Mandir, ISKCON, festival tips, aarti timings and routes from Delhi, Agra and Mathura.",
    path: "/vrindavan",
  },
  "/barsana": {
    title: "Barsana Guide - Radha Rani Mandir, Lathmar Holi and Travel Tips | BrajSoul",
    description:
      "Discover Barsana with Radha Rani Mandir, Lathmar Holi, Sawan Jhulan, local travel routes and devotional stories from Braj Bhumi.",
    path: "/barsana",
  },
  "/nandgaon": {
    title: "Nandgaon Guide - Nand Bhavan, Holi, Festivals and Routes | BrajSoul",
    description:
      "Visit Nandgaon with temple highlights, Nand Bhavan stories, festival guidance, aarti details and practical travel routes across Braj.",
    path: "/nandgaon",
  },
  "/gokul": {
    title: "Gokul Guide - Krishna Childhood Sites, Nand Mahotsav and Temples | BrajSoul",
    description:
      "Explore Gokul's Krishna childhood leelas, Nand Bhavan, Raman Reti, Janmashtami, Nand Mahotsav, temple timings and route guidance.",
    path: "/gokul",
  },
  "/yatra-plan": {
    title: "Custom Braj Yatra Plan - Mathura Vrindavan Itinerary Service | BrajSoul",
    description:
      "Order a personalized Braj Yatra itinerary with temple timings, routes, stays, food guidance and local tips for Mathura, Vrindavan, Barsana, Gokul and Nandgaon.",
    path: "/yatra-plan",
  },
  "/blog": {
    title: "Braj Blog - Stories, Itineraries and Festival Guides | BrajSoul",
    description:
      "Read Braj Bhumi stories, temple guides, Mathura Vrindavan itineraries, festival calendars and devotional travel tips from BrajSoul.",
    path: "/blog",
  },
  "/about": {
    title: "About BrajSoul - Digital Home for Braj Bhumi",
    description:
      "Learn about BrajSoul, a devotion-first digital home sharing authentic stories, yatra guidance and local wisdom from Braj Bhumi.",
    path: "/about",
  },
  "/contact": {
    title: "Contact BrajSoul - Yatra Help and Braj Bhumi Guidance",
    description:
      "Contact BrajSoul for Braj Yatra planning, local guidance, devotional stories and questions about Mathura, Vrindavan and Braj Bhumi.",
    path: "/contact",
  },
  "/kahaniyan": {
    title: "Braj Kahaniyan - Hidden Stories of Braj Bhumi | BrajSoul",
    description:
      "Discover hidden temples, saints, traditions and devotional stories from Mathura, Vrindavan, Barsana, Gokul and Nandgaon.",
    path: "/kahaniyan",
  },
  "/yatra": {
    title: "Braj Yatra Guide - Pilgrimage Routes and 84 Kos Parikrama | BrajSoul",
    description:
      "Plan your Braj Yatra with guidance for pilgrimage routes, 84 Kos Parikrama, festival travel and sacred places across Braj Bhumi.",
    path: "/yatra",
  },
  "/bazaar": {
    title: "Braj Bazaar - Mathura Peda, Local Art and Sacred Souvenirs | BrajSoul",
    description:
      "Explore Braj Bazaar for Mathura peda, sanjhi art, devotional souvenirs and local traditions rooted in Braj Bhumi.",
    path: "/bazaar",
  },
  "/login": {
    title: "Login | BrajSoul",
    description: "Login to your BrajSoul account.",
    path: "/login",
    noindex: true,
  },
  "/admin": {
    title: "Admin | BrajSoul",
    description: "BrajSoul admin area.",
    path: "/admin",
    noindex: true,
  },
};

export const getSeoForPath = (pathname: string): SeoConfig => {
  if (pathname.startsWith("/blog/")) {
    return {
      ...routeSeo["/blog"],
      title: "BrajSoul Blog Post",
      description: routeSeo["/blog"].description,
      path: pathname,
      type: "article",
    };
  }

  return (
    routeSeo[pathname] || {
      title: "BrajSoul - Braj Bhumi Stories and Yatra Guide",
      description:
        "Explore Braj Bhumi with stories, temple guides, yatra planning and devotional travel guidance from BrajSoul.",
      path: pathname,
    }
  );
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

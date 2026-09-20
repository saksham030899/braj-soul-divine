export const SITE_URL = "https://www.brajsoul.com";
export const SITE_NAME = "BrajSoul";
export const DEFAULT_OG_IMAGE =
  "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/68ccfc7a-0619-4b6e-98fa-b6115be4f786";

export const routeSeoData = {
  "/": {
    title: "BrajSoul - Braj Bhumi Stories, Mathura Vrindavan Guide",
    description:
      "India's dedicated digital home for Braj Bhumi: Mathura, Vrindavan, Barsana, Gokul and Nandgaon stories, yatra planning, temple guides and sacred experiences.",
    path: "/",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "BrajSoul",
      url: "https://www.brajsoul.com",
      inLanguage: ["en-IN", "hi-IN"],
      potentialAction: {
        "@type": "SearchAction",
        target: "https://www.brajsoul.com/blog?search={search_term_string}",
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
  "/yatra-planner": {
    title: "Free Braj Yatra Planner - Build Your Pilgrimage Itinerary | BrajSoul",
    description:
      "Create a free Braj Yatra itinerary for Mathura, Vrindavan, Barsana, Nandgaon, Gokul and Govardhan based on your trip length and interests.",
    path: "/yatra-planner",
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
  "/blog/mathura-vrindavan-2-day-itinerary": {
    title: "Mathura Vrindavan 2-Day Itinerary | BrajSoul Blog",
    description:
      "Plan a perfect 2-day spiritual journey through Mathura and Vrindavan with temples, aartis, ghats and trusted prasad stops.",
    path: "/blog/mathura-vrindavan-2-day-itinerary",
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1200",
    type: "article",
  },
  "/blog/barsana-lathmar-holi-guide-2026": {
    title: "Barsana Lathmar Holi Guide 2026 | BrajSoul Blog",
    description:
      "Everything you need to know about Lathmar Holi in Barsana, including dates, rituals, clothing advice and practical travel tips.",
    path: "/blog/barsana-lathmar-holi-guide-2026",
    image: "https://images.unsplash.com/photo-1583317314376-15c3f86264ec?w=1200",
    type: "article",
  },
  "/blog/best-time-to-visit-braj-bhumi": {
    title: "Best Time to Visit Braj Bhumi | BrajSoul Blog",
    description:
      "A month-by-month guide to planning your Braj Yatra around weather, festivals and crowd levels in Mathura and Vrindavan.",
    path: "/blog/best-time-to-visit-braj-bhumi",
    image: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1200",
    type: "article",
  },
  "/stories/vrindavan-ki-galiyan": {
    title: "वृंदावन की गलियाँ - A Walk Through Vrindavan | BrajSoul",
    description:
      "Walk through Vrindavan's golden lanes, temple courtyards and timeless kirtans, where every turn carries the spirit of Krishna.",
    path: "/stories/vrindavan-ki-galiyan",
    type: "article",
  },
  "/stories/banke-bihari-ka-rahasya": {
    title: "बांके बिहारी का रहस्य - Secrets of Banke Bihari | BrajSoul",
    description:
      "Discover why the curtain is drawn at Banke Bihari Mandir, why there are no bells and the story of its self-manifested deity.",
    path: "/stories/banke-bihari-ka-rahasya",
    type: "article",
  },
  "/stories/84-kos-parikrama": {
    title: "84 कोस परिक्रमा - The Sacred Walk | BrajSoul",
    description:
      "Explore the 252 km Braj 84 Kos Parikrama through Mathura, Vrindavan, Govardhan, Barsana, Nandgaon and sacred Krishna sites.",
    path: "/stories/84-kos-parikrama",
    type: "article",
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
  "/trust": {
    title: "Trust & Privacy | BrajSoul",
    description:
      "Learn how BrajSoul handles accounts, personal data, privacy and app security.",
    path: "/trust",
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

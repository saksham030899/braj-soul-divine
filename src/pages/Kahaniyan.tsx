import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import { motion } from "framer-motion";
import { useState } from "react";
import { Clock } from "lucide-react";

const categories = [
  { key: "all", label: "All" },
  { key: "itihaas", label: "🕌 Itihaas" },
  { key: "rahasya", label: "🌿 Rahasya" },
  { key: "kala", label: "🎨 Kala" },
  { key: "sangeet", label: "🎵 Sangeet" },
  { key: "sant", label: "👤 Sant" },
  { key: "utsav", label: "📅 Utsav" },
];

const articles = [
  {
    category: "itihaas",
    title: "औरंगज़ेब ने वृंदावन में दीपक क्यों जलाया?",
    teaser: "The Mughal emperor who destroyed temples — yet bowed before Vrindavan's magic",
    readTime: "5 min read",
  },
  {
    category: "rahasya",
    title: "गोकुल का वह घाट — जहाँ आज भी रात को बाँसुरी सुनाई देती है",
    teaser: "Locals still report hearing a flute at Brahmanda Ghat after midnight",
    readTime: "4 min read",
  },
  {
    category: "itihaas",
    title: "84 कोस परिक्रमा — दुनिया की सबसे पवित्र पैदल यात्रा",
    teaser: "252 kilometers. 5 sacred towns. One unbroken tradition since 5000 years.",
    readTime: "8 min read",
  },
  {
    category: "sant",
    title: "मीराबाई ने वृंदावन क्यों छोड़ा?",
    teaser: "The untold story of why the most famous devotee of Krishna left Vrindavan forever",
    readTime: "6 min read",
  },
  {
    category: "utsav",
    title: "लठमार होली — जब महिलाएं पुरुषों को लाठी से मारती हैं",
    teaser: "Barsana's 400-year-old tradition that has no parallel in the world",
    readTime: "5 min read",
  },
  {
    category: "rahasya",
    title: "बाँके बिहारी की आँखें — जो दर्शन नहीं देतीं",
    teaser: "Why the curtain at Banke Bihari temple closes every few seconds — the divine reason",
    readTime: "4 min read",
  },
];

const categoryLabels: Record<string, string> = {
  itihaas: "Itihaas",
  rahasya: "Rahasya",
  kala: "Kala",
  sangeet: "Sangeet",
  sant: "Sant",
  utsav: "Utsav",
};

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const Kahaniyan = () => {
  const [active, setActive] = useState("all");
  const filtered = active === "all" ? articles : articles.filter((a) => a.category === active);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 text-center">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
        <motion.div {...fadeIn} className="relative max-w-3xl mx-auto">
          <h1 className="font-display text-hero text-foreground mb-4">ब्रज की कहानियाँ</h1>
          <p className="text-xl text-muted-foreground">
            Hidden history, forgotten temples, timeless mysteries
          </p>
        </motion.div>
      </section>

      {/* Category Filters */}
      <section className="px-4 pb-12">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-3">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => setActive(c.key)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                active === c.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:border-primary/50"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {/* Article Grid */}
      <section className="px-4 pb-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article, i) => (
            <motion.article
              key={article.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4 hover:border-primary/40 transition-colors group"
            >
              <span className="inline-block self-start px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold uppercase tracking-wider">
                {categoryLabels[article.category]}
              </span>
              <h3 className="font-display text-xl text-foreground group-hover:text-primary transition-colors leading-snug">
                {article.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed flex-1">
                {article.teaser}
              </p>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-primary font-medium text-sm cursor-pointer hover:underline">
                  पढ़ें →
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock size={12} /> {article.readTime}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Coming Soon + Newsletter */}
      <section className="px-4 pb-8">
        <motion.p {...fadeIn} className="text-center text-muted-foreground text-lg mb-2">
          और कहानियाँ आ रही हैं... 🙏
        </motion.p>
      </section>

      <Newsletter />
      <Footer />
    </div>
  );
};

export default Kahaniyan;

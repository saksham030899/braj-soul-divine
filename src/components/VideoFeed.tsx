import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import brajLane from "@/assets/braj-lane.jpg";
import brajTemple from "@/assets/braj-temple.jpg";
import brajPilgrimage from "@/assets/braj-pilgrimage.jpg";

const articles = [
  {
    slug: "vrindavan-ki-galiyan",
    title: "वृंदावन की गलियाँ — A Walk Through Vrindavan",
    desc: "Wander the golden lanes where every stone whispers Krishna's name.",
    image: brajLane,
    alt: "Narrow Vrindavan temple lane bathed in golden light",
  },
  {
    slug: "banke-bihari-ka-rahasya",
    title: "बांके बिहारी का रहस्य — Secrets of Banke Bihari",
    desc: "Lit lamps, drifting incense, and the hidden mysteries within the sanctum.",
    image: brajTemple,
    alt: "Devotional temple interior with lit oil lamps and incense smoke",
  },
  {
    slug: "84-kos-parikrama",
    title: "84 कोस परिक्रमा — The Sacred Walk",
    desc: "An aerial journey across the timeless pilgrimage path of Braj.",
    image: brajPilgrimage,
    alt: "Aerial view of a sacred pilgrimage path through Braj countryside",
  },
];

const VideoFeed = () => (
  <section className="py-[60px] px-4 bg-card/50">
    <div className="max-w-6xl mx-auto">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="font-display text-3xl sm:text-4xl text-center mb-10 text-foreground"
      >
        Latest from <span className="text-primary">BrajSoul</span>
      </motion.h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((a, i) => (
          <motion.article
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -6 }}
            className="group relative bg-card border border-border rounded-xl overflow-hidden flex flex-col h-[420px] shadow-md hover:shadow-2xl hover:shadow-primary/20 hover:border-primary/40 transition-all duration-300"
          >
            <Link to={`/stories/${a.slug}`} className="absolute inset-0 z-10" aria-label={a.title} />
            {/* Image area — 60% top */}
            <div className="relative h-[60%] overflow-hidden">
              <img
                src={a.image}
                alt={a.alt}
                loading="lazy"
                width={1024}
                height={768}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              {/* Dark gradient overlay for readability */}
              <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/30 to-background/90" />
            </div>

            {/* Text area — 40% bottom */}
            <div className="relative h-[40%] p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg text-foreground leading-snug mb-2 group-hover:text-primary transition-colors">
                  {a.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                  {a.desc}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-primary font-medium text-sm opacity-60 group-hover:opacity-100 group-hover:gap-3 transition-all duration-300">
                पढ़ें <ArrowRight size={16} />
              </span>
            </div>
          </motion.article>
        ))}
      </div>

      <div className="text-center mt-10">
        <a
          href="https://www.youtube.com/@BrajSoul108"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary font-medium hover:underline"
        >
          और देखें →
        </a>
      </div>
    </div>
  </section>
);

export default VideoFeed;

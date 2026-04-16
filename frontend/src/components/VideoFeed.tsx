import { motion } from "framer-motion";
import { Play } from "lucide-react";

const videos = [
  { title: "वृंदावन की गलियाँ — A Walk Through Vrindavan", thumb: "🏛️" },
  { title: "बांके बिहारी का रहस्य — Secrets of Banke Bihari", thumb: "🪔" },
  { title: "84 कोस परिक्रमा — The Sacred Walk", thumb: "🚶" },
];

const VideoFeed = () => (
  <section className="py-24 px-4 bg-card/50">
    <div className="max-w-6xl mx-auto">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="font-display text-3xl sm:text-4xl text-center mb-16 text-foreground"
      >
        Latest from <span className="text-primary">BrajSoul</span>
      </motion.h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((v, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-lg overflow-hidden group cursor-pointer"
          >
            <div className="relative aspect-video bg-muted flex items-center justify-center">
              <span className="text-5xl">{v.thumb}</span>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-background/40">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
                  <Play className="text-primary-foreground ml-1" size={24} />
                </div>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-display text-sm text-foreground">{v.title}</h3>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="text-center mt-10">
        <a
          href="https://youtube.com"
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

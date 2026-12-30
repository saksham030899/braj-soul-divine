import {useText} from "@/lib/language";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import lane from "@/assets/braj-lane.jpg";
import temple from "@/assets/braj-temple.jpg";
import pilgrimage from "@/assets/braj-pilgrimage.jpg";

const stories = [
  {
    image: lane,
    "slug": "vrindavan-ki-galiyan",
    "q": "वृंदावन की गलियाँ",
    "teaser": "Wander the golden lanes where every stone whispers Krishna's name."
  },
  {
    image: temple,
    "slug": "banke-bihari-ka-rahasya",
    "q": "बांके बिहारी का रहस्य",
    "teaser": "Lit lamps, drifting incense, and the hidden mysteries within the sanctum."
  },
  {
    image: pilgrimage,
    "slug": "84-kos-parikrama",
    "q": "84 कोस परिक्रमा",
    "teaser": "An aerial journey across the timeless pilgrimage path of Braj."
  }
];

const StorySlider = () => {
  const tr=useText();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section id="hidden-stories" className="py-[60px] px-4 bg-card/30">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-3xl sm:text-4xl text-center mb-10 text-foreground"
        >
          {tr("Hidden")} <span className="text-primary">{tr("Stories")}</span>
        </motion.h2>

        <div className="relative sm:px-14">
          <button
            onClick={() => scroll(-1)}
            aria-label="Previous"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card border border-border items-center justify-center text-foreground hover:border-primary transition-colors hidden sm:flex"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => scroll(1)}
            aria-label={tr("Next")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card border border-border items-center justify-center text-foreground hover:border-primary transition-colors hidden sm:flex"
          >
            <ChevronRight size={20} />
          </button>

          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 px-1"
            style={{ scrollbarWidth: "none" }}
          >
            {stories.map((s, i) => (
              <motion.div
                key={s.slug}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="snap-start shrink-0 w-[280px] sm:w-[calc((100%-3rem)/3)]"
              >
                <Link
                  to={`/stories/${s.slug}`}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 hover:border-primary focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                >
                  <img loading="lazy" src={s.image} alt="" className="-mx-6 -mt-6 mb-5 h-44 max-w-none object-cover" />
                  <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full self-start mb-4">
                    {tr("क्या आप जानते हैं?")}
                  </span>
                  <h3 className="font-display text-lg text-foreground mb-3 leading-snug">{tr(s.q)}</h3>
                  <p className="text-sm text-muted-foreground mb-4 flex-1">{tr(s.teaser)}</p>
                  <span className="text-primary text-sm font-medium cursor-pointer hover:underline">
                    {tr("पूरी कहानी पढ़ें →")}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StorySlider;

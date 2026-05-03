import { motion } from "framer-motion";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const stories = [
  {
    q: "औरंगज़ेब ने वृंदावन में दीपक क्यों जलाया?",
    teaser: "The Mughal emperor who bowed before Vrindavan's magic",
  },
  {
    q: "राधा रानी का बरसाना — जहाँ देवी की पूजा पति से पहले होती है",
    teaser: "In Barsana, Radha is worshipped even before Krishna",
  },
  {
    q: "गोकुल का वह घाट जहाँ आज भी रात को बाँसुरी सुनाई देती है",
    teaser: "The ghat where a flute plays at midnight, even today",
  },
  {
    q: "84 कोस परिक्रमा — दुनिया की सबसे पवित्र पैदल यात्रा",
    teaser: "The world's most sacred walking pilgrimage — 268 km on foot",
  },
];

const StorySlider = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section className="py-[60px] px-4 bg-card/30">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-3xl sm:text-4xl text-center mb-10 text-foreground"
        >
          Hidden <span className="text-primary">Stories</span>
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
            aria-label="Next"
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
                key={i}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="snap-start bg-background border border-border rounded-lg p-6 flex flex-col shrink-0 w-[280px] sm:w-[calc((100%-3rem)/3)]"
              >
                <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full self-start mb-4">
                  क्या आप जानते हैं?
                </span>
                <h3 className="font-display text-lg text-foreground mb-3 leading-snug">{s.q}</h3>
                <p className="text-sm text-muted-foreground mb-4 flex-1">{s.teaser}</p>
                <span className="text-primary text-sm font-medium cursor-pointer hover:underline">
                  पूरी कहानी पढ़ें →
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StorySlider;

import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";

const towns = [
  {
    name: "मथुरा",
    eng: "Mathura",
    path: "/mathura",
    x: 50, y: 50,
    famous: "Birthplace of Lord Krishna",
    bestTime: "Oct–Mar",
    temple: "Shri Krishna Janmabhoomi",
  },
  {
    name: "वृंदावन",
    eng: "Vrindavan",
    path: "/vrindavan",
    x: 55, y: 28,
    famous: "Where Krishna played as a child",
    bestTime: "Oct–Mar",
    temple: "Banke Bihari Mandir",
  },
  {
    name: "बरसाना",
    eng: "Barsana",
    path: "/barsana",
    x: 30, y: 22,
    famous: "Home of Radha Rani",
    bestTime: "Holi (Mar)",
    temple: "Radha Rani Temple",
  },
  {
    name: "गोकुल",
    eng: "Gokul",
    path: "/gokul",
    x: 48, y: 72,
    famous: "Where Krishna grew up",
    bestTime: "Nov–Feb",
    temple: "Raman Reti",
  },
  {
    name: "नंदगाँव",
    eng: "Nandgaon",
    path: "/nandgaon",
    x: 25, y: 45,
    famous: "Village of Nanda Baba",
    bestTime: "Holi (Mar)",
    temple: "Nand Bhawan",
  },
];

const BrajMap = () => {
  const [active, setActive] = useState<number | null>(null);

  return (
    <section className="py-[60px] px-4">
      <div className="max-w-4xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-3xl sm:text-4xl text-center mb-10 text-foreground"
        >
          <span className="text-primary">Braj Bhumi</span> Map
        </motion.h2>
        <div className="relative bg-gradient-to-br from-secondary/10 via-background to-secondary/5 rounded-2xl border border-border aspect-[4/3] sm:aspect-[16/9]">
          {/* Radial glow */}
          <div className="absolute inset-0 rounded-2xl" style={{
            background: "radial-gradient(circle at 50% 50%, hsl(197 68% 38% / 0.15) 0%, transparent 60%)"
          }} />

          {towns.map((t, i) => (
            <Link
              to={t.path}
              key={t.eng}
              className="absolute z-10 group cursor-pointer"
              style={{ left: `${t.x}%`, top: `${t.y}%`, transform: "translate(-50%, -50%)" }}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              {/* Glowing dot */}
              <div className="relative">
                <div className="w-4 h-4 rounded-full bg-primary animate-pulse" />
                <div className="absolute inset-0 w-4 h-4 rounded-full bg-primary/30 scale-[2.5]" />
              </div>
              <div className="mt-1 text-center whitespace-nowrap">
                <span className="font-display text-sm text-foreground block">{t.name}</span>
                <span className="text-[10px] text-muted-foreground">{t.eng}</span>
              </div>

              {/* Tooltip */}
              {active === i && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute left-1/2 -translate-x-1/2 bottom-full mb-4 bg-card border border-primary/30 rounded-lg p-4 w-56 shadow-lg z-20"
                >
                  <p className="text-xs text-muted-foreground mb-1">Famous for:</p>
                  <p className="text-sm text-foreground mb-2">{t.famous}</p>
                  <p className="text-xs text-muted-foreground mb-1">Best time:</p>
                  <p className="text-sm text-primary mb-2">{t.bestTime}</p>
                  <p className="text-xs text-muted-foreground mb-1">Must see:</p>
                  <p className="text-sm text-foreground">{t.temple}</p>
                </motion.div>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrajMap;

import { motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";

const towns = [
  {
    name: "मथुरा",
    eng: "Mathura",
    path: "/mathura",
    x: 50, y: 50,
    desc: "Birthplace of Lord Krishna",
    tooltipClass: "left-full ml-3 top-1/2 -translate-y-1/2",
  },
  {
    name: "वृंदावन",
    eng: "Vrindavan",
    path: "/vrindavan",
    x: 55, y: 28,
    desc: "Where Krishna played as a child",
    tooltipClass: "top-full mt-3 left-1/2 -translate-x-1/2",
  },
  {
    name: "बरसाना",
    eng: "Barsana",
    path: "/barsana",
    x: 30, y: 22,
    desc: "Home of Radha Rani",
    tooltipClass: "top-full mt-3 left-0",
  },
  {
    name: "गोकुल",
    eng: "Gokul",
    path: "/gokul",
    x: 48, y: 72,
    desc: "Where Krishna grew up",
    tooltipClass: "bottom-full mb-3 left-1/2 -translate-x-1/2",
  },
  {
    name: "नंदगाँव",
    eng: "Nandgaon",
    path: "/nandgaon",
    x: 25, y: 45,
    desc: "Village of Nanda Baba",
    tooltipClass: "left-full ml-3 top-1/2 -translate-y-1/2",
  },
];
// Curved sacred-path connecting all 5 towns
const routePath = (() => {
  // Order: Barsana → Nandgaon → Vrindavan → Mathura → Gokul
  const order = ["बरसाना", "नंदगाँव", "वृंदावन", "मथुरा", "गोकुल"];
  const pts = order.map((n) => towns.find((t) => t.name === n)!);
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const cx = (prev.x + cur.x) / 2 + (i % 2 === 0 ? 8 : -8);
    const cy = (prev.y + cur.y) / 2 + (i % 2 === 0 ? -6 : 6);
    d += ` Q ${cx} ${cy} ${cur.x} ${cur.y}`;
  }
  return d;
})();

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

        <div
          className="relative rounded-2xl border border-border aspect-[4/3] sm:aspect-[16/9] overflow-hidden"
          style={{
            backgroundColor: "hsl(28 35% 8%)",
            backgroundImage: `
              radial-gradient(circle at 50% 50%, hsl(28 90% 53% / 0.08) 0%, transparent 60%),
              radial-gradient(circle at 20% 80%, hsl(40 60% 30% / 0.12) 0%, transparent 40%),
              radial-gradient(circle at 80% 20%, hsl(197 68% 38% / 0.10) 0%, transparent 40%),
              repeating-linear-gradient(45deg, hsl(40 30% 20% / 0.04) 0px, hsl(40 30% 20% / 0.04) 1px, transparent 1px, transparent 6px),
              repeating-linear-gradient(-45deg, hsl(40 30% 20% / 0.04) 0px, hsl(40 30% 20% / 0.04) 1px, transparent 1px, transparent 6px)
            `,
          }}
        >
          {/* Sacred curved route */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              d={routePath}
              fill="none"
              stroke="hsl(28 90% 53%)"
              strokeWidth="0.4"
              strokeOpacity="0.45"
              strokeDasharray="1.2 1.2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Compass rose */}
          <div className="absolute top-3 right-3 w-12 h-12 opacity-60 pointer-events-none">
            <svg viewBox="0 0 40 40" className="w-full h-full">
              <circle cx="20" cy="20" r="18" fill="none" stroke="hsl(28 90% 53%)" strokeWidth="0.6" opacity="0.5" />
              <circle cx="20" cy="20" r="12" fill="none" stroke="hsl(28 90% 53%)" strokeWidth="0.4" opacity="0.3" />
              <polygon points="20,4 22,20 20,18 18,20" fill="hsl(28 90% 53%)" opacity="0.9" />
              <polygon points="20,36 22,20 20,22 18,20" fill="hsl(28 90% 53%)" opacity="0.4" />
              <polygon points="4,20 20,18 18,20 20,22" fill="hsl(28 90% 53%)" opacity="0.4" />
              <polygon points="36,20 20,22 22,20 20,18" fill="hsl(28 90% 53%)" opacity="0.4" />
              <text x="20" y="3" textAnchor="middle" fill="hsl(28 90% 53%)" fontSize="3.5" fontWeight="bold">N</text>
            </svg>
          </div>

          {towns.map((t, i) => (
            <Link
              to={t.path}
              key={t.eng}
              className="absolute z-10 group cursor-pointer"
              style={{ left: `${t.x}%`, top: `${t.y}%`, transform: "translate(-50%, -50%)" }}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              {/* Pulsing glow marker */}
              <div className="relative flex items-center justify-center">
                <span className="absolute w-10 h-10 rounded-full bg-primary/20 animate-ping" />
                <span className="absolute w-6 h-6 rounded-full bg-primary/30 animate-pulse" />
                <span className="relative w-3 h-3 rounded-full bg-primary shadow-[0_0_12px_hsl(28_90%_53%)]" />
              </div>
              <div className="mt-1 text-center whitespace-nowrap">
                <span className="font-display text-sm text-foreground block">{t.name}</span>
                <span className="text-[10px] text-muted-foreground">{t.eng}</span>
              </div>

              {/* Tooltip — compact, marker-anchored */}
              {active === i && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className={`absolute bottom-full mb-2 bg-card/95 backdrop-blur-sm border border-primary/20 rounded-md px-2.5 py-1.5 w-[190px] shadow-lg z-20 ${
                    t.x > 60 ? "right-1/2 mr-1" : "left-1/2 ml-1"
                  }`}
                >
                  <p className="text-[11px] leading-tight">
                    <span className="font-display text-primary">{t.name}</span>
                    <span className="text-muted-foreground"> · {t.eng}</span>
                  </p>
                  <p className="text-[10px] text-foreground/80 leading-snug mt-0.5">{t.desc}</p>
                  <p className="text-[10px] text-primary font-medium mt-1">और जानें →</p>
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

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

type Stat = {
  value: string | number;
  suffix?: string;
  prefix?: string;
  hindi: string;
  english: string;
  animate?: boolean;
};

const stats: Stat[] = [
  {
    value: 5,
    hindi: "पवित्र धाम",
    english: "Sacred Towns Covered",
    animate: true,
  },
  {
    value: 200,
    suffix: "+",
    prefix: "वर्षों का",
    hindi: "ब्रज इतिहास",
    english: "Braj History Documented",
    animate: true,
  },
  {
    value: "∞",
    hindi: "कहानियाँ",
    english: "Stories Yet to Tell",
    animate: false,
  },
];

const AnimatedNumber = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 1800;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {val}
      {suffix}
    </span>
  );
};

const LotusDivider = () => (
  <div className="flex items-center justify-center gap-4 opacity-40" aria-hidden="true">
    <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent to-primary/60" />
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      className="text-primary"
    >
      {/* Stylised lotus */}
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" fill="none">
        <path d="M16 22 C 10 18, 10 12, 16 6 C 22 12, 22 18, 16 22 Z" />
        <path d="M16 22 C 8 22, 4 18, 3 14 C 9 14, 13 17, 16 22 Z" />
        <path d="M16 22 C 24 22, 28 18, 29 14 C 23 14, 19 17, 16 22 Z" />
        <path d="M16 22 L 16 26" />
      </g>
      <circle cx="16" cy="13" r="1.2" fill="currentColor" />
    </svg>
    <span className="h-px w-16 sm:w-24 bg-gradient-to-l from-transparent to-primary/60" />
  </div>
);

const CommunityCounter = () => (
  <section className="relative py-[60px] px-4 overflow-hidden">
    {/* Sacred motif lines (low opacity background) */}
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.04]"
      aria-hidden="true"
      style={{
        backgroundImage:
          "repeating-linear-gradient(45deg, hsl(var(--primary)) 0 1px, transparent 1px 24px), repeating-linear-gradient(-45deg, hsl(var(--primary)) 0 1px, transparent 1px 24px)",
      }}
    />

    <div className="relative max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-8"
      >
        <LotusDivider />
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6 text-center">
        {stats.map((s, i) => (
          <motion.div
            key={s.english}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, duration: 0.6 }}
            whileHover={{ y: -4 }}
            className="group transition-all"
          >
            <div className="font-display text-5xl sm:text-6xl font-bold text-primary leading-none drop-shadow-[0_0_24px_hsl(var(--primary)/0.25)] group-hover:drop-shadow-[0_0_32px_hsl(var(--primary)/0.45)] transition-all">
              {s.animate && typeof s.value === "number" ? (
                <AnimatedNumber target={s.value} suffix={s.suffix} />
              ) : (
                <span>
                  {s.value}
                  {s.suffix ?? ""}
                </span>
              )}
            </div>

            {s.prefix && (
              <p className="mt-3 font-display text-base text-foreground/80">{s.prefix}</p>
            )}

            <p className="mt-2 font-display text-lg text-foreground">{s.hindi}</p>
            <p className="mt-1 text-sm text-muted-foreground font-body tracking-wide">
              {s.english}
            </p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-8"
      >
        <LotusDivider />
      </motion.div>
    </div>
  </section>
);

export default CommunityCounter;

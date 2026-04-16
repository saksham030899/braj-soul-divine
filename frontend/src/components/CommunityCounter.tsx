import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

const counters = [
  { target: 240000, label: "Braj Bhakts", suffix: "+" },
  { target: 180, label: "Hidden Stories", suffix: "+" },
  { target: 5, label: "Sacred Towns", suffix: "" },
];

const AnimatedNumber = ({ target, suffix }: { target: number; suffix: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 2000;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target]);

  const formatted = target >= 1000 ? `${(val / 1000).toFixed(val >= 1000 ? 0 : 0).replace(/\B(?=(\d{2})+(?!\d))/g, ",")}` : val.toString();
  const display = target >= 100000
    ? `${(val / 100000).toFixed(val >= 100000 ? 2 : 0).replace(/\.?0+$/, "")} lakh`
    : formatted;

  return (
    <span ref={ref} className="text-4xl sm:text-5xl font-bold text-primary tabular-nums">
      {display}{suffix}
    </span>
  );
};

const CommunityCounter = () => (
  <section className="py-24 px-4">
    <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-12 text-center">
      {counters.map((c) => (
        <motion.div
          key={c.label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <AnimatedNumber target={c.target} suffix={c.suffix} />
          <p className="mt-2 text-muted-foreground font-body">{c.label}</p>
        </motion.div>
      ))}
    </div>
  </section>
);

export default CommunityCounter;

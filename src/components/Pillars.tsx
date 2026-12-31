import {useText} from "@/lib/language";
import { motion } from "framer-motion";
import { Clapperboard, Map, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

const pillars = [
  {
    icon: Clapperboard,
    title: "Braj Kahaniyan",
    desc: "Hidden stories of the land Krishna walked",
    to: "/kahaniyan",
  },
  {
    icon: Map,
    title: "Braj Yatra",
    desc: "Plan your perfect pilgrimage, step by step",
    to: "/yatra",
  },
  {
    icon: ShoppingBag,
    title: "Braj Bazaar",
    desc: "Authentic prasad, art and music from Braj",
    to: "/bazaar",
  },
];

const Pillars = () => {const tr=useText();return (
<section className="pt-[60px] pb-[39px] px-4">
    <div className="max-w-6xl mx-auto">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="font-display text-3xl sm:text-4xl text-center mb-6 text-foreground"
      >
        {tr("What is BrajSoul?")}
      </motion.h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pillars.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15 }}
            className="bg-card border border-border rounded-2xl p-8 shadow-sm hover:border-primary/50 transition-colors"
          >
            <p.icon className="text-primary mb-4 bg-primary/10 rounded-full p-3" size={50} />
            <h3 className="font-display text-2xl text-foreground mb-2">{tr(p.title)}</h3>
            <p className="text-muted-foreground text-sm mb-4">{tr(p.desc)}</p>
            <Link to={p.to} className="text-primary text-sm font-medium hover:underline">
              {tr("Explore →")}
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
)};

export default Pillars;

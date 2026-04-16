import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import heroBg from "@/assets/hero-bg.jpg";
import { useMemo } from "react";

const Particles = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        bottom: `${Math.random() * 20}%`,
        delay: `${Math.random() * 8}s`,
        duration: `${6 + Math.random() * 8}s`,
        size: Math.random() > 0.5 ? 3 : 2,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <span
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            bottom: p.bottom,
            animationDelay: p.delay,
            animationDuration: p.duration,
            width: p.size,
            height: p.size,
          }}
        />
      ))}
    </div>
  );
};

const Hero = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
    <img
      src={heroBg}
      alt="Sacred ghats of Braj Bhumi at golden hour"
      className="absolute inset-0 w-full h-full object-cover"
      width={1920}
      height={1080}
    />
    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
    <Particles />
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="relative z-10 text-center px-4 max-w-4xl"
    >
      <h1 className="font-display text-hero leading-tight text-foreground mb-6">
        ब्रज भूमि की अनसुनी कहानियाँ —{" "}
        <span className="text-primary">सिर्फ BrajSoul पर</span>
      </h1>
      <p className="text-lg sm:text-xl text-muted-foreground mb-10 font-body tracking-wide">
        Mathura · Vrindavan · Barsana · Gokul · Nandgaon
      </p>
      <Link
        to="/yatra-planner"
        className="inline-block bg-primary text-primary-foreground font-body font-semibold px-8 py-4 rounded-full text-lg hover:brightness-110 transition-all"
      >
        शुरू करें यात्रा →
      </Link>
    </motion.div>
  </section>
);

export default Hero;

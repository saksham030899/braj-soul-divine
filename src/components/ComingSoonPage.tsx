import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { SignupForm } from "./Newsletter";
import { Bell, Sparkles } from "lucide-react";

interface FeatureCard {
  icon: string;
  title: string;
  description: string;
}

interface ComingSoonPageProps {
  title: string;
  subtitle: string;
  features: FeatureCard[];
}

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const ComingSoonPage = ({ title, subtitle, features }: ComingSoonPageProps) => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent" />

        {/* Decorative floating elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-primary/30"
              style={{
                left: `${15 + i * 15}%`,
                top: `${20 + (i % 3) * 20}%`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.3, 0.7, 0.3],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.4,
              }}
            />
          ))}
        </div>

        <motion.div {...fadeIn} className="relative max-w-3xl mx-auto">
          {/* Coming Soon Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/15 border border-primary/30 mb-8"
          >
            <Sparkles size={16} className="text-primary" />
            <span className="text-primary font-semibold text-sm tracking-wider uppercase">
              Coming Soon
            </span>
          </motion.div>

          <h1 className="font-display text-hero text-foreground mb-4">
            {title}
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            {subtitle}
          </p>

          {/* Decorative divider */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="w-24 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent mx-auto mt-8"
          />
        </motion.div>
      </section>

      {/* Feature Preview Cards */}
      <section className="px-4 pb-20">
        <motion.p
          {...fadeIn}
          className="text-center text-muted-foreground text-sm uppercase tracking-widest mb-10"
        >
          जल्द आ रहा है
        </motion.p>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="group bg-card border border-border rounded-xl p-8 text-center hover:border-primary/40 transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative">
                <span className="text-4xl mb-4 block">{feature.icon}</span>
                <h3 className="font-display text-lg text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Notify Form */}
      <section className="px-4 pb-24">
        <motion.div
          {...fadeIn}
          className="max-w-lg mx-auto text-center bg-card border border-border rounded-2xl p-8 sm:p-10"
        >
          <Bell size={28} className="text-primary mx-auto mb-4" />
          <h2 className="font-display text-xl text-foreground mb-2">
            ब्रज सोल न्यूज़लेटर
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Get Braj stories and updates by email.
          </p>
          <SignupForm />
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

export default ComingSoonPage;

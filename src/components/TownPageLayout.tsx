import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, Car, Train, Bus, ChevronDown, PartyPopper } from "lucide-react";
import { ReactNode } from "react";

export type Temple = { name: string; timings: string; tip: string };
export type Aarti = { temple: string; morning: string; evening: string };
export type Festival = { name: string; month: string; description: string };
export type Route = { from: string; distance: string; time: string; mode: string; icon?: any };
export type OtherTown = { hindi: string; english: string; path: string };
export type RelatedPost = { title: string; slug: string };

export interface TownPageLayoutProps {
  hindiName: string;
  subtitle: string;
  heroImage: string;
  heroAlt: string;
  story: ReactNode;
  temples: Temple[];
  aartiSchedule: Aarti[];
  festivals: Festival[];
  routes: Route[];
  otherTowns: OtherTown[];
  relatedPosts?: RelatedPost[];
  extra?: ReactNode; // for any town-specific extra section (e.g., Lathmar Holi)
}

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const iconFor = (from: string, mode: string) => {
  const f = from.toLowerCase();
  const m = mode.toLowerCase();
  if (f.includes("delhi") || f.includes("jaipur") || f.includes("lucknow")) return Train;
  if (f.includes("agra")) return Bus;
  if (m.includes("train")) return Train;
  if (m.includes("bus")) return Bus;
  return Car;
};

const TownPageLayout = ({
  hindiName,
  subtitle,
  heroImage,
  heroAlt,
  story,
  temples,
  aartiSchedule,
  festivals,
  routes,
  otherTowns,
  relatedPosts,
  extra,
}: TownPageLayoutProps) => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <img
        src={heroImage}
        alt={heroAlt}
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
      <motion.div {...fadeIn} transition={{ duration: 0.8 }} className="relative z-10 text-center px-4">
        <h1 className="font-display text-hero text-foreground mb-4">{hindiName}</h1>
        <p className="text-xl text-muted-foreground">{subtitle}</p>
      </motion.div>
      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <ChevronDown className="text-primary/60 animate-bounce" size={32} aria-hidden />
      </div>
    </section>

    {/* Town Story */}
    <section className="py-20 px-4">
      <motion.div {...fadeIn} className="max-w-3xl mx-auto space-y-6">
        {story}
      </motion.div>
    </section>

    {/* Must-Visit Temples */}
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-5xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          Must-Visit <span className="text-primary">Temples & Sites</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {temples.map((t, i) => (
            <motion.div
              key={t.name}
              {...fadeIn}
              transition={{ delay: i * 0.1 }}
              className="bg-card/40 border border-border/50 hover:border-primary/40 hover:scale-[1.01] transition-all duration-200 rounded-lg p-6"
            >
              <h3 className="font-display text-lg text-foreground mb-2">{t.name}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Clock size={14} className="text-primary" />
                {t.timings}
              </div>
              <p className="text-sm text-primary/80">💡 {t.tip}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Aarti Schedule */}
    <section className="py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          Aarti <span className="text-primary">Schedule</span>
        </motion.h2>
        <motion.div {...fadeIn} className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary/20">
                <th className="text-left p-4 font-display text-foreground rounded-tl-lg">Temple</th>
                <th className="text-left p-4 font-display text-foreground">Morning</th>
                <th className="text-left p-4 font-display text-foreground rounded-tr-lg">Evening</th>
              </tr>
            </thead>
            <tbody>
              {aartiSchedule.map((a, i) => (
                <tr key={a.temple} className={`border-b border-border ${i % 2 === 0 ? "bg-card/50" : ""}`}>
                  <td className="p-4 text-foreground font-medium">{a.temple}</td>
                  <td className="p-4 text-muted-foreground">{a.morning}</td>
                  <td className="p-4 text-muted-foreground">{a.evening}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>
    </section>

    {/* Festivals */}
    <section className="py-20 px-4 bg-card/30">
      <div className="max-w-5xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-2">
          उत्सव
        </motion.h2>
        <motion.p {...fadeIn} className="text-center text-muted-foreground mb-12">
          Festivals & Celebrations
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {festivals.map((f, i) => (
            <motion.div
              key={f.name}
              {...fadeIn}
              transition={{ delay: i * 0.1 }}
              className="bg-card/40 border border-border/50 hover:border-primary/40 hover:scale-[1.01] transition-all duration-200 rounded-lg p-6"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <PartyPopper className="text-primary" size={18} />
                  <h3 className="font-display text-lg text-foreground">{f.name}</h3>
                </div>
                <span className="shrink-0 text-xs font-medium bg-primary text-primary-foreground px-2.5 py-1 rounded-full">
                  {f.month}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* How to Reach */}
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-5xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          How to <span className="text-primary">Reach</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {routes.map((r, i) => {
            const Icon = r.icon ?? iconFor(r.from, r.mode);
            return (
              <motion.div
                key={r.from}
                {...fadeIn}
                transition={{ delay: i * 0.1 }}
                className="bg-card/40 border border-border/50 hover:border-primary/40 hover:scale-[1.01] transition-all duration-200 rounded-lg p-6 text-center"
              >
                <Icon className="text-primary mx-auto mb-3" size={28} />
                <h3 className="font-display text-lg text-foreground mb-1">From {r.from}</h3>
                <p className="text-sm text-muted-foreground">
                  {r.distance} · {r.time}
                </p>
                <p className="text-xs text-primary mt-1">{r.mode}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>

    {extra}

    {/* CTA Banner */}
    <section className="py-16 px-4">
      <motion.div {...fadeIn} className="max-w-4xl mx-auto bg-primary rounded-2xl p-8 sm:p-12 text-center">
        <h2 className="font-display text-2xl sm:text-3xl text-primary-foreground mb-4">
          Plan Your Braj Yatra
        </h2>
        <Link
          to="/yatra-planner"
          className="inline-block bg-primary-foreground text-primary font-semibold px-8 py-3 rounded-full hover:brightness-90 transition-all"
        >
          Start Planning →
        </Link>
      </motion.div>
    </section>

    {relatedPosts && relatedPosts.length > 0 && (
      <section className="py-16 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto">
          <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-2">
            पढ़ें और जानें
          </motion.h2>
          <motion.p {...fadeIn} className="text-center text-muted-foreground mb-8">
            Related Reads from the Blog
          </motion.p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedPosts.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="bg-card/40 border border-border/50 hover:border-primary/50 rounded-lg p-5 transition-all hover:scale-[1.01]"
              >
                <span className="text-xs text-primary uppercase tracking-wide">Blog</span>
                <h3 className="font-display text-lg text-foreground mt-1">{p.title}</h3>
                <span className="text-sm text-primary mt-2 inline-block">Read more →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* Explore Other Towns */}
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-2">
          अन्य पवित्र धाम
        </motion.h2>
        <motion.p {...fadeIn} className="text-center text-muted-foreground mb-10">
          Explore Other Towns
        </motion.p>
        <div className="flex flex-row flex-wrap justify-center gap-3">
          {otherTowns.map((t) => (
            <Link
              key={t.path}
              to={t.path}
              className="border border-primary/40 hover:border-primary hover:bg-primary/10 rounded-lg px-5 py-3 text-center transition-all"
            >
              <div className="font-display text-lg text-primary font-bold">{t.hindi}</div>
              <div className="text-sm text-muted-foreground mt-0.5">{t.english}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>

    <Footer />
  </div>
);

export default TownPageLayout;

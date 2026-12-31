import {useText} from "@/lib/language";
import { siteTemples, hours, type Temple } from "@/lib/temples";
import { useEffect, useState } from "react";
import { catalog } from "@/components/Catalog";
import Navbar from "@/components/Navbar";
import StickyYatraPlanCTA from "@/components/StickyYatraPlanCTA";
import Footer from "@/components/Footer";
import { Petals } from "./Hero";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, Car, Train, Bus, ChevronDown, PartyPopper } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ReactNode } from "react";


export type Aarti = { temple: string; morning: string; evening: string };
export type Festival = { name: string; month: string; description: string };
export type Route = { from: string; distance: string; time: string; mode: string; icon?: LucideIcon };
export type OtherTown = { hindi: string; english: string; path: string };
export type RelatedPost = { title: string; slug: string };

export interface TownPageLayoutProps {
  hindiName: string;
  subtitle: string;
  heroImage: string;
  heroAlt: string;
  story: ReactNode;
  town: string;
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
  town,
  aartiSchedule,
  festivals,
  routes,
  otherTowns,
  relatedPosts,
  extra,
}: TownPageLayoutProps) => {
  const tr=useText();
  const [list,setList]=useState<Temple[]>(siteTemples);
  useEffect(()=>{
    let active=true;
    catalog("temples").then(rows=>{if(active)setList(rows as Temple[])}).catch(()=>{ if(active)setList(siteTemples); });
    return ()=>{active=false};
  },[town]);
  const temples=list.filter(t=>t.town===town);
  return (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="night relative min-h-[62vh] pt-16 flex items-center justify-center overflow-hidden">
      <img
        src={heroImage}
        alt={heroAlt}
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/45 to-background/20" />
      <Petals />
      <motion.div {...fadeIn} transition={{ duration: 0.8 }} className="relative z-10 text-center px-4">
        <h1 className="font-display text-hero text-foreground drop-shadow-md mb-4">{tr(hindiName)}</h1>
        <p className="text-xl text-white">{tr(subtitle)}</p>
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
          {tr("Must-Visit")} <span className="text-primary">{tr("Temples & Sites")}</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {!temples.length && <p role="status">{tr("Temple listings unavailable or loading. Please check again later.")}</p>}
          {temples.map((t, i) => (
            <motion.div
              key={t.id}
              {...fadeIn}
              transition={{ delay: i * 0.1 }}
              className="bg-card/40 border border-border/50 hover:border-primary/40 hover:scale-[1.01] transition-all duration-200 rounded-2xl p-6 shadow-sm"
            >
              <h3 className="font-display text-lg text-foreground mb-2">{tr(t.name)}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Clock size={14} className="text-primary" />
                {tr(hours(t))}
              </div>
              <p className="text-sm text-primary/80">💡 {tr(t.famousFor)}</p>
              {t.address && <p className="text-sm mt-2">{t.address}</p>}
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Aarti Schedule */}
    <section className="py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          {tr("Aarti")} <span className="text-primary">{tr("Schedule")}</span>
        </motion.h2>
        <motion.div {...fadeIn} className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary/20">
                <th className="text-left p-4 font-display text-foreground rounded-tl-lg">{tr("Temple")}</th>
                <th className="text-left p-4 font-display text-foreground">{tr("Morning")}</th>
                <th className="text-left p-4 font-display text-foreground rounded-tr-lg">{tr("Evening")}</th>
              </tr>
            </thead>
            <tbody>
              {aartiSchedule.map((a, i) => (
                <tr key={a.temple} className={`border-b border-border ${i % 2 === 0 ? "bg-card/50" : ""}`}>
                  <td className="p-4 text-foreground font-medium">{tr(a.temple)}</td>
                  <td className="p-4 text-muted-foreground">{tr(a.morning)}</td>
                  <td className="p-4 text-muted-foreground">{tr(a.evening)}</td>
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
        </motion.h2>
        <motion.p {...fadeIn} className="text-center text-muted-foreground mb-12">
          {tr("Festivals & Celebrations")}
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {festivals.map((f, i) => (
            <motion.div
              key={f.name}
              {...fadeIn}
              transition={{ delay: i * 0.1 }}
              className="bg-card/40 border border-border/50 hover:border-primary/40 hover:scale-[1.01] transition-all duration-200 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <PartyPopper className="text-primary" size={18} />
                  <h3 className="font-display text-lg text-foreground">{tr(f.name)}</h3>
                </div>
                <span className="shrink-0 text-xs font-medium bg-primary text-primary-foreground px-2.5 py-1 rounded-full">
                  {tr(f.month)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{tr(f.description)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* How to Reach */}
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-5xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          {tr("How to")} <span className="text-primary">{tr("Reach")}</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {routes.map((r, i) => {
            const Icon = r.icon ?? iconFor(r.from, r.mode);
            return (
              <motion.div
                key={r.from}
                {...fadeIn}
                transition={{ delay: i * 0.1 }}
                className="bg-card/40 border border-border/50 hover:border-primary/40 hover:scale-[1.01] transition-all duration-200 rounded-2xl p-6 shadow-sm text-center"
              >
                <Icon className="text-primary mx-auto mb-3" size={28} />
                <h3 className="font-display text-lg text-foreground mb-1">{tr("From")} {tr(r.from)}</h3>
                <p className="text-sm text-muted-foreground">
                  {tr(r.distance)} · {tr(r.time)}
                </p>
                <p className="text-xs text-primary mt-1">{tr(r.mode)}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>

    {extra}

    {relatedPosts && relatedPosts.length > 0 && (
      <section className="py-16 px-4 bg-card/30">
        <div className="max-w-4xl mx-auto">
          <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-2">
          </motion.h2>
          <motion.p {...fadeIn} className="text-center text-muted-foreground mb-8">
            {tr("Related Reads from the Blog")}
          </motion.p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedPosts.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="bg-card/40 border border-border/50 hover:border-primary/50 rounded-lg p-5 transition-all hover:scale-[1.01]"
              >
                <span className="text-xs text-primary uppercase tracking-wide">{tr("Blog")}</span>
                <h3 className="font-display text-lg text-foreground mt-1">{tr(p.title)}</h3>
                <span className="text-sm text-primary mt-2 inline-block">{tr("Read more →")}</span>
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
          {tr("अन्य पवित्र धाम")}
        </motion.h2>
        <motion.p {...fadeIn} className="text-center text-muted-foreground mb-10">
          {tr("Explore Other Towns")}
        </motion.p>
        <div className="flex flex-row flex-wrap justify-center gap-3">
          {otherTowns.map((t) => (
            <Link
              key={t.path}
              to={t.path}
              className="border border-primary/40 hover:border-primary hover:bg-primary/10 rounded-lg px-5 py-3 text-center transition-all"
            >
              <div className="text-sm text-muted-foreground mt-0.5">{tr(t.english)}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>

    <Footer />
    <StickyYatraPlanCTA />
  </div>
);

};
export default TownPageLayout;

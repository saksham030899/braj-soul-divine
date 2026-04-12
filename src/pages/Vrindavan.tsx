import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, MapPin, Train, Car, Bus } from "lucide-react";
import vrindavanHero from "@/assets/vrindavan-hero.jpg";

const temples = [
  { name: "Banke Bihari Mandir", timings: "7:45 AM – 12:00 PM, 5:30 PM – 9:30 PM", tip: "Avoid weekends — extremely crowded" },
  { name: "ISKCON Vrindavan", timings: "4:30 AM – 1:00 PM, 4:00 PM – 8:30 PM", tip: "Don't miss the evening aarti" },
  { name: "Prem Mandir", timings: "5:30 AM – 12:00 PM, 4:30 PM – 8:30 PM", tip: "Visit at night for illuminated views" },
  { name: "Radha Raman Mandir", timings: "9:00 AM – 12:00 PM, 5:00 PM – 8:00 PM", tip: "One of the oldest Vrindavan temples" },
];

const aartiSchedule = [
  { temple: "Banke Bihari", morning: "7:45 AM (Shringar)", evening: "7:00 PM (Sandhya)" },
  { temple: "ISKCON", morning: "4:30 AM (Mangala)", evening: "7:00 PM (Gaura)" },
  { temple: "Prem Mandir", morning: "5:30 AM (Mangala)", evening: "7:30 PM (Shayan)" },
];

const routes = [
  { from: "Delhi", distance: "180 km", time: "3–4 hrs", mode: "Car / Train", icon: Car },
  { from: "Agra", distance: "75 km", time: "1.5 hrs", mode: "Car / Bus", icon: Bus },
  { from: "Lucknow", distance: "500 km", time: "7–8 hrs", mode: "Train", icon: Train },
];

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const Vrindavan = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <img src={vrindavanHero} alt="Vrindavan temple at twilight" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
      <motion.div {...fadeIn} transition={{ duration: 0.8 }} className="relative z-10 text-center px-4">
        <h1 className="font-display text-hero text-foreground mb-4">वृंदावन</h1>
        <p className="text-xl text-muted-foreground">The eternal playground of Krishna</p>
      </motion.div>
    </section>

    {/* Town Story */}
    <section className="py-20 px-4">
      <motion.div {...fadeIn} className="max-w-3xl mx-auto space-y-6">
        <p className="text-foreground leading-relaxed">
          Vrindavan, nestled along the banks of the sacred Yamuna, is where Lord Krishna spent his childhood years. Every lane, every temple, every ghat here breathes with stories that are thousands of years old — stories of divine love, playful mischief, and eternal devotion.
        </p>
        <blockquote className="border-l-4 border-primary pl-6 py-2 text-primary font-display text-xl italic">
          "वृंदावन वो भूमि है जहाँ प्रेम ही पूजा है, और पूजा ही जीवन"
        </blockquote>
        <p className="text-foreground leading-relaxed">
          From the narrow winding lanes near Banke Bihari temple to the grand marble halls of Prem Mandir, Vrindavan is a living museum of devotion. Thousands of widows, sadhus, and devotees call this city home, drawn by an inexplicable spiritual magnetism that has persisted for millennia.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Whether you're a first-time visitor or a returning devotee, Vrindavan reveals something new with each visit — a hidden temple, a forgotten ghat, a melody floating through the evening air.
        </p>
      </motion.div>
    </section>

    {/* Must-Visit Temples */}
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-5xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          Must-Visit <span className="text-primary">Temples</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {temples.map((t, i) => (
            <motion.div key={t.name} {...fadeIn} transition={{ delay: i * 0.1 }} className="bg-card border border-border rounded-lg p-6">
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

    {/* How to Reach */}
    <section className="py-20 px-4 bg-card/50">
      <div className="max-w-4xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          How to <span className="text-primary">Reach</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {routes.map((r, i) => (
            <motion.div key={r.from} {...fadeIn} transition={{ delay: i * 0.1 }} className="bg-card border border-border rounded-lg p-6 text-center">
              <r.icon className="text-primary mx-auto mb-3" size={28} />
              <h3 className="font-display text-lg text-foreground mb-1">From {r.from}</h3>
              <p className="text-sm text-muted-foreground">{r.distance} · {r.time}</p>
              <p className="text-xs text-primary mt-1">{r.mode}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA Banner */}
    <section className="py-16 px-4">
      <motion.div {...fadeIn} className="max-w-4xl mx-auto bg-primary rounded-2xl p-8 sm:p-12 text-center">
        <h2 className="font-display text-2xl sm:text-3xl text-primary-foreground mb-4">
          Plan your 2-Day Vrindavan Yatra
        </h2>
        <Link to="/yatra-planner" className="inline-block bg-primary-foreground text-primary font-semibold px-8 py-3 rounded-full hover:brightness-90 transition-all">
          Start Planning →
        </Link>
      </motion.div>
    </section>

    <Footer />
  </div>
);

export default Vrindavan;

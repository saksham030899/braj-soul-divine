import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, Car, Train, PartyPopper } from "lucide-react";
import barsanaHero from "@/assets/barsana-hero.jpg";

const temples = [
  { name: "Shri Radha Rani Mandir", timings: "5:30 AM – 12:00 PM, 4:00 PM – 9:00 PM", tip: "Climb the 200+ steps for a panoramic view of Braj" },
  { name: "Maan Mandir", timings: "6:00 AM – 12:00 PM, 4:00 PM – 8:00 PM", tip: "Associated with Radha's divine sulk (maan) — deeply sacred" },
  { name: "Brahmagiri Parikrama", timings: "Open 24 hours", tip: "7km hilltop circuit, best done at sunrise" },
  { name: "Mor Kutir", timings: "6:00 AM – 12:00 PM, 4:00 PM – 7:00 PM", tip: "Where Krishna danced as a peacock to impress Radha" },
];

const aartiSchedule = [
  { temple: "Radha Rani Mandir", morning: "5:30 AM (Mangala)", evening: "8:30 PM (Shayan)" },
  { temple: "Maan Mandir", morning: "6:00 AM (Shringar)", evening: "7:30 PM (Sandhya)" },
];

const routes = [
  { from: "Mathura", distance: "42 km", time: "1 hr", mode: "Car / Auto", icon: Car },
  { from: "Vrindavan", distance: "48 km", time: "1.5 hrs", mode: "Car", icon: Car },
  { from: "Delhi", distance: "180 km", time: "3.5 hrs", mode: "Car via NH19", icon: Train },
];

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const Barsana = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <img src={barsanaHero} alt="Barsana hilltop temple at twilight" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
      <motion.div {...fadeIn} transition={{ duration: 0.8 }} className="relative z-10 text-center px-4">
        <h1 className="font-display text-hero text-foreground mb-4">बरसाना</h1>
        <p className="text-xl text-muted-foreground">The Kingdom of Radha Rani</p>
      </motion.div>
    </section>

    {/* Town Story */}
    <section className="py-20 px-4">
      <motion.div {...fadeIn} className="max-w-3xl mx-auto space-y-6">
        <p className="text-foreground leading-relaxed">
          Barsana is the divine birthplace of Radha Rani — the queen of Braj and the eternal beloved of Krishna. Perched atop the Brahmagiri hills, Barsana is unlike any other town in Braj. Here, Radha is not just worshipped — she is the supreme deity, even above Krishna.
        </p>
        <blockquote className="border-l-4 border-primary pl-6 py-2 text-primary font-display text-xl italic">
          "जहाँ राधा की पूजा होती है — कृष्ण से भी पहले"
        </blockquote>
        <p className="text-foreground leading-relaxed">
          The Radha Rani temple sits majestically on the hilltop, offering breathtaking views of the surrounding Braj countryside. The climb up the ancient stone steps is itself a spiritual journey — each step echoing centuries of devotion from millions of pilgrims who came before you.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Barsana comes alive during Lathmar Holi, when the streets transform into a battlefield of colours, joy, and sacred tradition. But even on a quiet morning, the town's narrow lanes, the sound of temple bells echoing across the hills, and the gentle breeze carrying the fragrance of incense make Barsana an unforgettable experience.
        </p>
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

    {/* Lathmar Holi Special */}
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.h2 {...fadeIn} className="font-display text-3xl text-center text-foreground mb-12">
          Famous Festival: <span className="text-primary">Lathmar Holi</span>
        </motion.h2>
        <motion.div {...fadeIn} className="bg-card border-2 border-primary/40 rounded-2xl p-8 sm:p-10">
          <div className="flex items-center gap-3 mb-4">
            <PartyPopper className="text-primary" size={28} />
            <h3 className="font-display text-2xl text-foreground">The festival where women beat men with sticks</h3>
          </div>
          <div className="space-y-3 text-muted-foreground">
            <p><span className="text-foreground font-medium">When:</span> 2 days before Holi (February / March)</p>
            <p><span className="text-foreground font-medium">Why unique:</span> Women of Barsana chase men of Nandgaon with lathis (sticks) in a centuries-old tradition celebrating Radha-Krishna's playful love</p>
            <p><span className="text-foreground font-medium">Tip:</span> Reach by 8 AM — extremely crowded. Book accommodation well in advance.</p>
          </div>
        </motion.div>
      </div>
    </section>

    {/* CTA Banner */}
    <section className="py-16 px-4">
      <motion.div {...fadeIn} className="max-w-4xl mx-auto bg-primary rounded-2xl p-8 sm:p-12 text-center">
        <h2 className="font-display text-2xl sm:text-3xl text-primary-foreground mb-4">
          Plan your Barsana Yatra
        </h2>
        <Link to="/yatra-planner" className="inline-block bg-primary-foreground text-primary font-semibold px-8 py-3 rounded-full hover:brightness-90 transition-all">
          Start Planning →
        </Link>
      </motion.div>
    </section>

    <Footer />
  </div>
);

export default Barsana;

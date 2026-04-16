import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, Car, Info } from "lucide-react";
import nandgaonHero from "@/assets/nandgaon-hero.jpg";

const temples = [
  { name: "Nanda Baba Mandir", timings: "5:00 AM – 12:00 PM, 4:00 PM – 9:00 PM", tip: "The main temple complex where Krishna lived — deeply emotional visit" },
  { name: "Yashoda Kund", timings: "Open 24 hours", tip: "The sacred pond where Yashoda bathed baby Krishna" },
  { name: "Ter Kadamba", timings: "Open 24 hours", tip: "The ancient Kadamba tree where Krishna played his flute" },
  { name: "Pavan Sarovar", timings: "Sunrise – Sunset", tip: "A serene lake associated with Radha-Krishna's divine pastimes" },
];

const aartiSchedule = [
  { temple: "Nanda Baba Mandir", morning: "5:00 AM (Mangala)", evening: "8:00 PM (Shayan)" },
];

const routes = [
  { from: "Barsana", distance: "8 km", time: "20 min", mode: "Car / Auto", icon: Car },
  { from: "Mathura", distance: "50 km", time: "1.5 hrs", mode: "Car", icon: Car },
  { from: "Vrindavan", distance: "55 km", time: "1.5 hrs", mode: "Car", icon: Car },
];

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const Nandgaon = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <img src={nandgaonHero} alt="Nandgaon temple complex at golden hour" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
      <motion.div {...fadeIn} transition={{ duration: 0.8 }} className="relative z-10 text-center px-4">
        <h1 className="font-display text-hero text-foreground mb-4">नंदगाँव</h1>
        <p className="text-xl text-muted-foreground">The Village of Nanda Baba — Krishna's Father</p>
      </motion.div>
    </section>

    {/* Town Story */}
    <section className="py-20 px-4">
      <motion.div {...fadeIn} className="max-w-3xl mx-auto space-y-6">
        <p className="text-foreground leading-relaxed">
          Nandgaon is the village where Krishna grew up under the loving care of Nanda Baba and Yashoda Maiya. While Mathura is his birthplace, Nandgaon is his home — the place where he played, stole butter, teased the gopis, and lived his most carefree years.
        </p>
        <blockquote className="border-l-4 border-primary pl-6 py-2 text-primary font-display text-xl italic">
          "यहाँ की मिट्टी में कान्हा के पैरों के निशान हैं"
        </blockquote>
        <p className="text-foreground leading-relaxed">
          The Nanda Baba temple sits atop a hill overlooking the village, marking the spot where Krishna's foster father lived. Walking through Nandgaon feels like stepping back in time — the mud paths, the ancient trees, the sound of cattle bells in the distance — everything here whispers stories of Krishna's childhood.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Nandgaon and Barsana are inseparable in the Braj pilgrimage circuit. Most devotees visit both in a single day, experiencing the complete Radha-Krishna love story — from Radha's birthplace in Barsana to Krishna's childhood home in Nandgaon.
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

    {/* Lathmar Holi Special Note */}
    <section className="py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div {...fadeIn} className="bg-card border-2 border-primary/40 rounded-2xl p-8 sm:p-10">
          <div className="flex items-center gap-3 mb-4">
            <Info className="text-primary" size={28} />
            <h3 className="font-display text-2xl text-foreground">Lathmar Holi in Nandgaon</h3>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Men of Nandgaon go to Barsana to celebrate Holi, where they get chased back by Barsana women with lathis. The next day, Barsana women come to Nandgaon. Two days of pure divine celebration — a tradition that has continued for centuries, embodying the playful love between Radha and Krishna.
          </p>
        </motion.div>
      </div>
    </section>

    {/* CTA Banner */}
    <section className="py-16 px-4">
      <motion.div {...fadeIn} className="max-w-4xl mx-auto bg-primary rounded-2xl p-8 sm:p-12 text-center">
        <h2 className="font-display text-2xl sm:text-3xl text-primary-foreground mb-4">
          Plan your Barsana-Nandgaon Yatra
        </h2>
        <Link to="/yatra-planner" className="inline-block bg-primary-foreground text-primary font-semibold px-8 py-3 rounded-full hover:brightness-90 transition-all">
          Start Planning →
        </Link>
      </motion.div>
    </section>

    <Footer />
  </div>
);

export default Nandgaon;

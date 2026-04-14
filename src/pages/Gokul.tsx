import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, Car } from "lucide-react";
import gokulHero from "@/assets/gokul-hero.jpg";

const temples = [
  { name: "Nand Baba's Haveli", timings: "5:00 AM – 12:00 PM, 4:00 PM – 9:00 PM", tip: "The original home where Krishna was raised" },
  { name: "Brahmanda Ghat", timings: "Open 24 hours", tip: "Where Yashoda saw the universe in Krishna's mouth" },
  { name: "Raman Reti", timings: "6:00 AM – 8:00 PM", tip: "Sacred sand where Krishna played — take some home as prasad" },
  { name: "Chintaharan Mahadev", timings: "6:00 AM – 12:00 PM, 4:00 PM – 8:00 PM", tip: "Shiva temple that guards Gokul's entrance" },
];

const aartiSchedule = [
  { temple: "Nand Baba Haveli", morning: "5:30 AM (Mangala)", evening: "8:30 PM (Shayan)" },
];

const routes = [
  { from: "Mathura", distance: "15 km", time: "30 min", mode: "Auto / Car (closest town)", icon: Car },
  { from: "Vrindavan", distance: "25 km", time: "45 min", mode: "Car", icon: Car },
  { from: "Delhi", distance: "165 km", time: "3 hrs", mode: "Car", icon: Car },
];

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const Gokul = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <img src={gokulHero} alt="Gokul village along the Yamuna at twilight" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
      <motion.div {...fadeIn} transition={{ duration: 0.8 }} className="relative z-10 text-center px-4">
        <h1 className="font-display text-hero text-foreground mb-4">गोकुल</h1>
        <p className="text-xl text-muted-foreground">Where Krishna First Opened His Eyes</p>
      </motion.div>
    </section>

    {/* Town Story */}
    <section className="py-20 px-4">
      <motion.div {...fadeIn} className="max-w-3xl mx-auto space-y-6">
        <p className="text-foreground leading-relaxed">
          Gokul is the first home of Lord Krishna — where Vasudeva brought the newborn Krishna across the Yamuna on that stormy midnight. It is the land of Yashoda, butter, and boundless love. Every corner of this village carries the echo of baby Krishna's laughter and the fragrance of freshly churned makhan.
        </p>
        <blockquote className="border-l-4 border-primary pl-6 py-2 text-primary font-display text-xl italic">
          "यह वो भूमि है जहाँ भगवान ने पहली बार माँ को पुकारा"
        </blockquote>
        <p className="text-foreground leading-relaxed">
          Unlike the bustling temples of Vrindavan or the hilltop grandeur of Barsana, Gokul retains a quiet, rural charm. The narrow mud lanes, the ancient havelis, and the gentle flow of the Yamuna here create a setting that feels frozen in time — as if Krishna might still be hiding behind a corner, waiting to steal butter.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          For devotees, Gokul is where the divine story truly begins. It is the first chapter of Krishna's earthly leela — a chapter written in love, sacrifice, and the unshakeable faith of a mother who raised a god as her own child.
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

    {/* CTA Banner */}
    <section className="py-16 px-4">
      <motion.div {...fadeIn} className="max-w-4xl mx-auto bg-primary rounded-2xl p-8 sm:p-12 text-center">
        <h2 className="font-display text-2xl sm:text-3xl text-primary-foreground mb-4">
          Plan your Gokul Yatra
        </h2>
        <Link to="/yatra-planner" className="inline-block bg-primary-foreground text-primary font-semibold px-8 py-3 rounded-full hover:brightness-90 transition-all">
          Start Planning →
        </Link>
      </motion.div>
    </section>

    <Footer />
  </div>
);

export default Gokul;

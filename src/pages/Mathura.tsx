import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, MapPin, Train, Car, Bus } from "lucide-react";
import mathuraHero from "@/assets/mathura-hero.jpg";

const temples = [
  { name: "Shri Krishna Janmabhoomi", timings: "5:00 AM – 12:00 PM, 4:00 PM – 9:30 PM", tip: "The exact birthplace of Lord Krishna — most sacred spot in Mathura" },
  { name: "Dwarkadhish Mandir", timings: "6:30 AM – 12:30 PM, 4:00 PM – 9:00 PM", tip: "Stunning Rajasthani architecture, don't miss the swing festival" },
  { name: "Vishram Ghat", timings: "Open 24 hours", tip: "Where Krishna rested after slaying Kansa — evening aarti is magical" },
  { name: "Kusum Sarovar", timings: "6:00 AM – 6:00 PM", tip: "A serene lake surrounded by ancient cenotaphs — perfect for meditation" },
];

const aartiSchedule = [
  { temple: "Krishna Janmabhoomi", morning: "5:30 AM (Mangala)", evening: "7:30 PM (Sandhya)" },
  { temple: "Dwarkadhish", morning: "6:30 AM (Mangala)", evening: "7:00 PM (Sandhya)" },
  { temple: "Vishram Ghat", morning: "6:00 AM (Subah)", evening: "7:00 PM (Sandhya)" },
];

const routes = [
  { from: "Delhi", distance: "160 km", time: "3–3.5 hrs", mode: "Car / Train", icon: Car },
  { from: "Agra", distance: "58 km", time: "1 hr", mode: "Car / Bus", icon: Bus },
  { from: "Jaipur", distance: "280 km", time: "4–5 hrs", mode: "Train / Car", icon: Train },
];

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const Mathura = () => (
  <div className="min-h-screen bg-background">
    <Navbar />

    {/* Hero */}
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <img src={mathuraHero} alt="Mathura ghats at twilight" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
      <motion.div {...fadeIn} transition={{ duration: 0.8 }} className="relative z-10 text-center px-4">
        <h1 className="font-display text-hero text-foreground mb-4">मथुरा</h1>
        <p className="text-xl text-muted-foreground">The birthplace of Lord Krishna</p>
      </motion.div>
    </section>

    {/* Town Story */}
    <section className="py-20 px-4">
      <motion.div {...fadeIn} className="max-w-3xl mx-auto space-y-6">
        <p className="text-foreground leading-relaxed">
          Mathura, one of the seven sacred cities of Hinduism, is where the universe witnessed the birth of Lord Krishna over 5,000 years ago. The city pulses with an energy that transcends time — every stone, every ghat, every temple here echoes with the divine leelas of Shri Krishna.
        </p>
        <blockquote className="border-l-4 border-primary pl-6 py-2 text-primary font-display text-xl italic">
          "मथुरा वो नगरी है जहाँ भगवान ने जन्म लिया, और भक्ति ने घर बनाया"
        </blockquote>
        <p className="text-foreground leading-relaxed">
          From the sacred prison cell at Krishna Janmabhoomi where he was born, to the majestic Dwarkadhish temple with its intricate Rajasthani carvings, Mathura is a living pilgrimage. The Yamuna flows gently past its ancient ghats, where thousands gather every evening for the mesmerizing Vishram Ghat aarti.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Mathura is also a city of colours, flavours, and festivals. The legendary Holi celebrations, the taste of pedas from centuries-old shops, and the sound of temple bells at dawn make it an experience that stays with you forever.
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
          Plan your Mathura-Vrindavan Yatra
        </h2>
        <Link to="/yatra-planner" className="inline-block bg-primary-foreground text-primary font-semibold px-8 py-3 rounded-full hover:brightness-90 transition-all">
          Start Planning →
        </Link>
      </motion.div>
    </section>

    <Footer />
  </div>
);

export default Mathura;

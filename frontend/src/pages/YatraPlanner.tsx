import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ChevronRight, Download, MapPin, Utensils, Lightbulb } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const cities = ["Delhi", "Lucknow", "Agra", "Mumbai", "Other"];
const durations = ["1 Day", "2–3 Days", "4–5 Days", "1 Week+"];
const interests = ["Temples", "Festivals", "Nature", "History", "All"];

const itineraries: Record<string, { days: { title: string; places: string[]; food: string; tip: string }[] }> = {
  "1 Day": {
    days: [{
      title: "Day 1 — Vrindavan Express",
      places: ["Banke Bihari Mandir", "Prem Mandir", "ISKCON Temple", "Yamuna Ghat Evening Aarti"],
      food: "Brijwasi Mithai for breakfast, Govinda's at ISKCON for lunch",
      tip: "Start early (6 AM). Wear comfortable shoes for temple walks.",
    }],
  },
  "2–3 Days": {
    days: [
      {
        title: "Day 1 — Vrindavan",
        places: ["Banke Bihari Mandir", "Radha Raman Temple", "Prem Mandir (night visit)"],
        food: "Brijwasi Mithai, local chaat at Loi Bazaar",
        tip: "Book a dharamshala near Banke Bihari for authentic experience.",
      },
      {
        title: "Day 2 — Mathura & Gokul",
        places: ["Krishna Janmabhoomi", "Dwarkadhish Temple", "Vishram Ghat", "Gokul (evening)"],
        food: "Peda from Mathura, dinner at Gokul dhaba",
        tip: "Hire an auto for ₹500/day for Mathura-Gokul circuit.",
      },
    ],
  },
  "4–5 Days": {
    days: [
      {
        title: "Day 1 — Vrindavan Deep Dive",
        places: ["Banke Bihari", "Radha Raman", "Seva Kunj", "Nidhivan"],
        food: "Brijwasi Mithai, Govinda's at ISKCON",
        tip: "Visit Nidhivan before sunset — it closes at dusk.",
      },
      {
        title: "Day 2 — Mathura",
        places: ["Krishna Janmabhoomi", "Dwarkadhish", "Vishram Ghat boat ride"],
        food: "Famous Mathura peda, chaat at Holi Gate",
        tip: "Morning aarti at Dwarkadhish is magical.",
      },
      {
        title: "Day 3 — Barsana & Nandgaon",
        places: ["Radha Rani Temple", "Pili Pokhar", "Nand Bhawan"],
        food: "Local thali at Barsana",
        tip: "If visiting during Holi — arrive 2 days early!",
      },
      {
        title: "Day 4 — Gokul & Govardhan",
        places: ["Raman Reti", "Gokul Ghats", "Govardhan Parikrama"],
        food: "Chhappan Bhog Thali at Govardhan",
        tip: "Govardhan Parikrama is 21 km — start at dawn.",
      },
    ],
  },
  "1 Week+": {
    days: [
      { title: "Day 1–2 — Vrindavan", places: ["All major temples + hidden gems"], food: "Full Braj cuisine exploration", tip: "Stay at a traditional ashram." },
      { title: "Day 3 — Mathura", places: ["Janmabhoomi + museums"], food: "Street food tour", tip: "Visit the Mathura Museum for Krishna artifacts." },
      { title: "Day 4 — Barsana + Nandgaon", places: ["Radha Rani Temple, Nand Bhawan"], food: "Village meals", tip: "Hire a local guide for stories." },
      { title: "Day 5 — Gokul + Govardhan", places: ["Raman Reti, Govardhan Hill"], food: "Temple prasad", tip: "Carry water for parikrama." },
      { title: "Day 6–7 — 84 Kos Parikrama start", places: ["Begin the sacred circuit"], food: "Langars along the route", tip: "This needs physical preparation." },
    ],
  },
};

const YatraPlanner = () => {
  const [step, setStep] = useState(0);
  const [city, setCity] = useState("");
  const [duration, setDuration] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [budget, setBudget] = useState(5000);

  const toggleInterest = (i: string) =>
    setSelectedInterests((prev) =>
      i === "All" ? ["All"] : prev.includes(i) ? prev.filter((x) => x !== i) : [...prev.filter((x) => x !== "All"), i]
    );

  const { user } = useAuth();
  const itinerary = itineraries[duration] || itineraries["2–3 Days"];
  const budgetLabel = budget <= 5000 ? "Budget" : budget <= 15000 ? "Mid-range" : "Premium";

  const next = async () => {
    if (step === 3) {
      // Save to database if logged in
      if (user) {
        try {
          await supabase.from("yatra_submissions").insert({
            user_id: user.id,
            origin_city: city,
            duration,
            interests: selectedInterests,
            budget,
          });
          toast.success("आपकी यात्रा योजना सेव हो गई! 🙏");
        } catch {
          // Non-blocking — still show itinerary
        }
      }
    }
    setStep((s) => Math.min(s + 1, 4));
  };
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const canNext =
    (step === 0 && city) ||
    (step === 1 && duration) ||
    (step === 2 && selectedInterests.length > 0) ||
    step === 3;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl sm:text-4xl text-center text-foreground mb-4"
          >
            Yatra <span className="text-primary">Planner</span>
          </motion.h1>
          <p className="text-center text-muted-foreground mb-12">Plan your sacred journey to Braj Bhumi</p>

          {/* Progress */}
          <div className="flex items-center justify-center gap-2 mb-12">
            {[0, 1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all ${
                  s === step ? "w-8 bg-primary" : s < step ? "w-4 bg-primary/50" : "w-4 bg-border"
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <StepWrapper key="s0" title="आप कहाँ से आ रहे हैं?">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {cities.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCity(c)}
                      className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                        city === c ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </StepWrapper>
            )}
            {step === 1 && (
              <StepWrapper key="s1" title="कितने दिन हैं?">
                <div className="grid grid-cols-2 gap-3">
                  {durations.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDuration(d)}
                      className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                        duration === d ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </StepWrapper>
            )}
            {step === 2 && (
              <StepWrapper key="s2" title="क्या देखना है?">
                <div className="flex flex-wrap gap-3">
                  {interests.map((i) => (
                    <button
                      key={i}
                      onClick={() => toggleInterest(i)}
                      className={`px-5 py-3 rounded-lg border text-sm font-medium transition-all ${
                        selectedInterests.includes(i) ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </StepWrapper>
            )}
            {step === 3 && (
              <StepWrapper key="s3" title="Budget?">
                <div className="space-y-6">
                  <input
                    type="range"
                    min={2000}
                    max={20000}
                    step={1000}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>₹2,000</span>
                    <span className="text-primary font-semibold text-lg">₹{budget.toLocaleString("en-IN")} — {budgetLabel}</span>
                    <span>₹20,000+</span>
                  </div>
                </div>
              </StepWrapper>
            )}
            {step === 4 && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="bg-card border border-primary/30 rounded-2xl p-6 sm:p-8 space-y-6">
                  <div className="text-center">
                    <h2 className="font-display text-2xl text-foreground mb-2">Your Braj Yatra Itinerary</h2>
                    <p className="text-sm text-muted-foreground">
                      From {city} · {duration} · {budgetLabel} Budget
                    </p>
                  </div>

                  {itinerary.days.map((day, i) => (
                    <div key={i} className="border border-border rounded-lg p-5 space-y-3">
                      <h3 className="font-display text-lg text-primary">{day.title}</h3>
                      <div className="flex items-start gap-2">
                        <MapPin size={16} className="text-primary mt-1 shrink-0" />
                        <p className="text-sm text-foreground">{day.places.join(" → ")}</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Utensils size={16} className="text-primary mt-1 shrink-0" />
                        <p className="text-sm text-muted-foreground">{day.food}</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Lightbulb size={16} className="text-primary mt-1 shrink-0" />
                        <p className="text-sm text-muted-foreground italic">{day.tip}</p>
                      </div>
                    </div>
                  ))}

                  <div className="text-center pt-4">
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-full hover:brightness-110 transition-all"
                    >
                      <Download size={18} /> Download as PDF
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          {step < 4 && (
            <div className="flex justify-between mt-8">
              <button
                onClick={prev}
                disabled={step === 0}
                className="px-6 py-3 rounded-lg border border-border text-muted-foreground disabled:opacity-30 hover:border-primary/50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={next}
                disabled={!canNext}
                className="inline-flex items-center gap-1 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-30 hover:brightness-110 transition-all"
              >
                {step === 3 ? "Show Itinerary" : "Next"} <ChevronRight size={18} />
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="text-center mt-8">
              <button
                onClick={() => setStep(0)}
                className="text-primary hover:underline font-medium"
              >
                ← Plan another Yatra
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

const StepWrapper = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, x: 30 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -30 }}
    transition={{ duration: 0.3 }}
  >
    <h2 className="font-display text-xl sm:text-2xl text-foreground mb-6">{title}</h2>
    {children}
  </motion.div>
);

export default YatraPlanner;

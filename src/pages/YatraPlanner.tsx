import {useText} from "@/lib/language";
import {hasDraft,readDraft,removeDraft,type Draft} from "@/lib/journeyDraft";
import {AdvisoryPanel,JourneyCard,preview,useNotice} from "@/components/JourneyPreview";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { withTimeout } from "@/lib/withTimeout";
import { useRef, useState } from "react";
import { ChevronRight, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const cities: { name: string; distance: string }[] = [
  { name: "Delhi", distance: "160 km" },
  { name: "Lucknow", distance: "260 km" },
  { name: "Agra", distance: "58 km" },
  { name: "Mumbai", distance: "1,100 km" },
  { name: "Other", distance: "Custom route" },
];
const durations = ["1 Day", "2–3 Days", "4–5 Days", "1 Week+"];

const interestOptions: { id: string; emoji: string; title: string; subtitle: string }[] = [
  { id: "Temples", emoji: "🛕", title: "Temples", subtitle: "Darshan & Aarti" },
  { id: "Festivals", emoji: "🎊", title: "Festivals", subtitle: "Utsav & Celebrations" },
  { id: "Nature", emoji: "🌿", title: "Nature", subtitle: "Ghats & Gardens" },
  { id: "History", emoji: "📜", title: "History", subtitle: "Leelas & Stories" },
  { id: "Music", emoji: "🎵", title: "Music", subtitle: "Bhajans & Kirtan" },
  { id: "All", emoji: "✨", title: "All of Braj", subtitle: "Complete Experience" },
];

const stepLabels = ["From", "Days", "Interest", "Budget", "Plan"];
const stepSubtitles = [
  "Your journey begins here",
  "Every moment in Braj is sacred",
  "Choose your path of devotion",
  "Braj welcomes all pilgrims",
];

type DaySlot = { label: string; time: "morning" | "afternoon" | "evening"; text: string };
type Day = { title: string; slots: DaySlot[] };

const itineraries: Record<string, { days: Day[]; towns: string[] }> = {
  "1 Day": {
    towns: ["Vrindavan"],
    days: [
      {
        title: "Day 1 — Vrindavan Express",
        slots: [
          { label: "Morning", time: "morning", text: "Banke Bihari Mandir darshan + Brijwasi Mithai breakfast" },
          { label: "Afternoon", time: "afternoon", text: "Prem Mandir & ISKCON · lunch at Govinda's" },
          { label: "Evening", time: "evening", text: "Yamuna Ghat aarti — start early (6 AM), wear comfortable shoes" },
        ],
      },
    ],
  },
  "2–3 Days": {
    towns: ["Vrindavan", "Mathura", "Gokul"],
    days: [
      {
        title: "Day 1 — Vrindavan",
        slots: [
          { label: "Morning", time: "morning", text: "Banke Bihari Mandir + Radha Raman Temple" },
          { label: "Afternoon", time: "afternoon", text: "Loi Bazaar chaat + local dharamshala check-in" },
          { label: "Evening", time: "evening", text: "Prem Mandir light show — book a stay near Banke Bihari" },
        ],
      },
      {
        title: "Day 2 — Mathura & Gokul",
        slots: [
          { label: "Morning", time: "morning", text: "Krishna Janmabhoomi + Dwarkadhish Temple" },
          { label: "Afternoon", time: "afternoon", text: "Vishram Ghat boat ride + famous Mathura peda" },
          { label: "Evening", time: "evening", text: "Drive to Gokul — auto for ₹500/day works best" },
        ],
      },
    ],
  },
  "4–5 Days": {
    towns: ["Vrindavan", "Mathura", "Barsana", "Nandgaon", "Gokul", "Govardhan"],
    days: [
      {
        title: "Day 1 — Vrindavan Deep Dive",
        slots: [
          { label: "Morning", time: "morning", text: "Banke Bihari + Radha Raman" },
          { label: "Afternoon", time: "afternoon", text: "Seva Kunj + Govinda's at ISKCON" },
          { label: "Evening", time: "evening", text: "Nidhivan before dusk — it closes at sunset" },
        ],
      },
      {
        title: "Day 2 — Mathura",
        slots: [
          { label: "Morning", time: "morning", text: "Krishna Janmabhoomi aarti" },
          { label: "Afternoon", time: "afternoon", text: "Dwarkadhish + Holi Gate chaat" },
          { label: "Evening", time: "evening", text: "Vishram Ghat boat ride + Mathura peda" },
        ],
      },
      {
        title: "Day 3 — Barsana & Nandgaon",
        slots: [
          { label: "Morning", time: "morning", text: "Radha Rani Temple climb" },
          { label: "Afternoon", time: "afternoon", text: "Pili Pokhar + local thali" },
          { label: "Evening", time: "evening", text: "Nand Bhawan in Nandgaon — arrive early during Holi" },
        ],
      },
      {
        title: "Day 4 — Gokul & Govardhan",
        slots: [
          { label: "Morning", time: "morning", text: "Raman Reti + Gokul Ghats" },
          { label: "Afternoon", time: "afternoon", text: "Chhappan Bhog Thali at Govardhan" },
          { label: "Evening", time: "evening", text: "Begin Govardhan Parikrama at dawn next day (21 km)" },
        ],
      },
    ],
  },
  "1 Week+": {
    towns: ["Vrindavan", "Mathura", "Barsana", "Nandgaon", "Gokul", "Govardhan", "84 Kos"],
    days: [
      { title: "Day 1–2 — Vrindavan", slots: [
        { label: "Morning", time: "morning", text: "All major temples + hidden gems" },
        { label: "Afternoon", time: "afternoon", text: "Traditional ashram stay" },
        { label: "Evening", time: "evening", text: "Full Braj cuisine exploration" },
      ]},
      { title: "Day 3 — Mathura", slots: [
        { label: "Morning", time: "morning", text: "Janmabhoomi darshan" },
        { label: "Afternoon", time: "afternoon", text: "Mathura Museum — Krishna artifacts" },
        { label: "Evening", time: "evening", text: "Street food tour" },
      ]},
      { title: "Day 4 — Barsana + Nandgaon", slots: [
        { label: "Morning", time: "morning", text: "Radha Rani Temple" },
        { label: "Afternoon", time: "afternoon", text: "Nand Bhawan + village meals" },
        { label: "Evening", time: "evening", text: "Hire a local guide for stories" },
      ]},
      { title: "Day 5 — Gokul + Govardhan", slots: [
        { label: "Morning", time: "morning", text: "Raman Reti" },
        { label: "Afternoon", time: "afternoon", text: "Govardhan Hill darshan" },
        { label: "Evening", time: "evening", text: "Temple prasad — carry water for parikrama" },
      ]},
      { title: "Day 6–7 — 84 Kos Parikrama", slots: [
        { label: "Morning", time: "morning", text: "Begin the sacred circuit" },
        { label: "Afternoon", time: "afternoon", text: "Langars along the route" },
        { label: "Evening", time: "evening", text: "Needs physical preparation" },
      ]},
    ],
  },
};

const slotBorder = (t: DaySlot["time"]) =>
  t === "morning" ? "border-orange-400" : t === "afternoon" ? "border-yellow-600/60" : "border-orange-700";

const YatraPlanner = () => {
  const tr=useText();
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
  const notice=useNotice();
  const [rest,setRest]=useState(false);
  const [initial,setInitial]=useState<Draft|null>(null);
  const [saved,setSaved]=useState(()=>preview && hasDraft());
  const [problem,setProblem]=useState("");
  const resume=()=>{
    try{
      const data=readDraft();
      if(!data){setSaved(false);return}
      setInitial(data);setRest(data.rest);setCity(data.city);setDuration(data.duration);
      setSelectedInterests(data.interests);setBudget(data.budget);setStep(4);setProblem("");
    }catch{setProblem("सेव की हुई यात्रा खुल नहीं सकी। आप नई यात्रा बना सकते हैं।")}
  };
  const base = itineraries[duration] || itineraries["2–3 Days"];
  const itinerary = preview ? {...base,days:base.days.map(day=>({...day,slots:day.slots.map(slot=>{
    if(notice.kind===2 && /Banke Bihari/.test(slot.text))return {...slot,text:slot.time==="morning"?"विश्राम और कथा पाठ · प्रवेश बंद होने का अभ्यास":"प्रेम मंदिर · समय की पुष्टि करें"};
    return {...slot,text:slot.text.replace(" — start early (6 AM), wear comfortable shoes","")};
  })}))} : base;
  const budgetLabel = budget <= 5000 ? "🙏 Bhakti Yatra" : budget <= 12000 ? "✨ Comfort Yatra" : "🌟 Grand Yatra";
  const budgetTier: 0 | 1 | 2 = budget <= 5000 ? 0 : budget <= 12000 ? 1 : 2;

  const pending = useRef(false);
  const [saving, setSaving] = useState(false);
  const next = async () => {
    if (pending.current) return;
    if (step === 3) {
      if (user) {
        pending.current = true;
        setSaving(true);
        try {
          const { error } = await withTimeout(15000, async signal => supabase.from("yatra_submissions").insert({
            user_id: user.id,
            origin_city: city,
            duration,
            interests: selectedInterests,
            budget,
          }).abortSignal(signal));
          if (error) throw error;
          toast.success("आपकी यात्रा योजना सेव हो गई! 🙏");
        } catch {
          toast.error("यात्रा योजना सेव होने की पुष्टि नहीं हुई। आप अपनी योजना अभी भी देख सकते हैं।");
        } finally {
          pending.current = false;
          setSaving(false);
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

  const buildShareText = () => {
    const towns = itinerary.towns.join(", ");
    const daySummaries = itinerary.days
      .map((d) => `${d.title}\n${d.slots.map((s) => `• ${s.label}: ${s.text}`).join("\n")}`)
      .join("\n\n");
    return `🙏 मेरी ब्रज यात्रा योजना — BrajSoul
📍 From: ${city} | 📅 ${duration} | 🕌 ${towns}

${daySummaries}

Plan yours:
brajsoul.com/yatra-planner

Jai Shri Krishna 🦚`;
  };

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
            {tr("Yatra")} <span className="text-primary">{tr("Planner")}</span>
          </motion.h1>
          <p className="text-center text-muted-foreground mb-6">{tr("Plan your sacred journey to Braj Bhumi")}</p>

          {preview && step===0 && saved && <aside className="no-print bg-card rounded-2xl border p-5 mb-6">
            <h2 className="font-display text-2xl">{tr("मेरी यात्रा · Divine Passport")}</h2>
            <p className="text-sm mb-3">{tr("इस ब्राउज़र में एक यात्रा सेव है।")}</p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-secondary text-white rounded-full px-5 py-3" onClick={resume}>{tr("सेव की हुई यात्रा खोलें")}</button>
              <button className="underline text-primary" onClick={()=>{try{if(removeDraft()){setSaved(false);setInitial(null)}}catch{setProblem("सेव की हुई कॉपी हट नहीं सकी।")}}}>{tr("सेव की हुई कॉपी मिटाएँ")}</button>
            </div><p role="status">{tr(problem)}</p>
          </aside>}
          {!preview && <a
            href="/yatra-plan"
            className="block mb-10 rounded-xl border border-primary/40 bg-primary/5 hover:bg-primary/10 transition-colors px-4 py-3 text-center text-sm"
          >
            <span className="text-foreground">Personalized plan chahiye? </span>
            <span className="text-primary font-semibold">→ Get Custom Itinerary ₹99 onwards</span>
          </a>}

          {/* Step bar */}
          <div className="flex items-center justify-center flex-wrap gap-x-6 gap-y-2 text-sm mb-10 no-print">
            {stepLabels.map((label, i) => {
              const isCurrent = i === step;
              const isDone = i < step;
              return (
                <span
                  key={label}
                  className={
                    isCurrent
                      ? "text-primary font-semibold border-b-2 border-primary pb-1"
                      : isDone
                      ? "text-muted-foreground"
                      : "text-muted-foreground/40"
                  }
                >
                  {isDone ? "✓ " : ""}
                  {tr(label)}
                </span>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <StepWrapper key="s0" title="आप कहाँ से आ रहे हैं?" subtitle={stepSubtitles[0]}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {cities.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setCity(c.name)}
                      className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                        city === c.name
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      <div>{tr(c.name)}</div>
                      <span className="bg-primary/10 text-primary text-xs rounded-full px-2 py-0.5 inline-block mt-1">
                        {tr(c.distance)}
                      </span>
                    </button>
                  ))}
                </div>
              </StepWrapper>
            )}
            {step === 1 && (
              <StepWrapper key="s1" title="कितने दिन हैं?" subtitle={stepSubtitles[1]}>
                <div className="grid grid-cols-2 gap-3">
                  {durations.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDuration(d)}
                      className={`p-4 rounded-lg border text-sm font-medium transition-all ${
                        duration === d
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {tr(d)}
                    </button>
                  ))}
                </div>
              </StepWrapper>
            )}
            {step === 2 && (
              <StepWrapper key="s2" title="क्या देखना है?" subtitle={stepSubtitles[2]}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {interestOptions.map((opt) => {
                    const active = selectedInterests.includes(opt.id);
                    return (
                      <div
                        key={opt.id}
                        onClick={() => toggleInterest(opt.id)}
                        className={`rounded-xl border p-4 text-center cursor-pointer transition ${
                          active
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <div className="text-2xl mb-1">{opt.emoji}</div>
                        <div className={`font-semibold ${active ? "text-primary" : "text-foreground"}`}>{tr(opt.title)}</div>
                        <div className="text-xs text-muted-foreground">{tr(opt.subtitle)}</div>
                      </div>
                    );
                  })}
                </div>
              </StepWrapper>
            )}
            {step === 3 && (
              <StepWrapper key="s3" title="Budget?" subtitle={stepSubtitles[3]}>
                <div className="space-y-6">
                  <input
                    type="range" disabled={saving} aria-label={tr("Budget")}
                    min={2000}
                    max={20000}
                    step={1000}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>₹2,000</span>
                    <span className="text-primary font-semibold text-lg">₹{budget.toLocaleString("en-IN")}</span>
                    <span>₹20,000+</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {["🙏 Bhakti Yatra", "✨ Comfort Yatra", "🌟 Grand Yatra"].map((tier, i) => (
                      <div
                        key={tier}
                        className={
                          budgetTier === i
                            ? "text-primary font-semibold text-sm"
                            : "text-muted-foreground text-xs"
                        }
                      >
                        {tr(tier)}
                      </div>
                    ))}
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
                className="space-y-6"
              >
                {/* Yatra Passport */}
                <div className="border border-primary/30 rounded-2xl bg-primary/5 p-6">
                  <h2 className="font-display text-2xl text-foreground text-center mb-4">{tr("Yatra Passport")}</h2>
                  <div className="flex flex-wrap justify-center gap-2">
                    <span className="bg-background border border-border rounded-full px-3 py-1 text-sm">📍 {tr(city)}</span>
                    <span className="bg-background border border-border rounded-full px-3 py-1 text-sm">📅 {tr(duration)}</span>
                    <span className="bg-background border border-border rounded-full px-3 py-1 text-sm">🛕 {itinerary.towns.length} {tr("towns")}</span>
                    <span className="bg-background border border-border rounded-full px-3 py-1 text-sm">💰 {tr(budgetLabel)}</span>
                  </div>
                  <p className="text-primary/60 italic text-sm text-center mt-4">
                    {tr("राधे राधे 🙏 — May your Braj Yatra be blessed")}
                  </p>
                </div>

                {preview && <details className="no-print border bg-card p-4 rounded-xl"><summary className="cursor-pointer">{tr("Admin preview · केवल अभ्यास")}</summary><AdvisoryPanel/></details>}
                {preview && <JourneyCard initial={initial} plan={{city,duration,budget,interests:selectedInterests}} onSaved={setSaved} rest={rest} setRest={setRest} route={[city,...itinerary.towns].join(" → ")}/>}
                {/* Timeline */}
                <div className="relative pl-8">
                  <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-primary/40" />
                  <div className="space-y-6">
                    {itinerary.days.map((day, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[1.4rem] top-1.5 w-3 h-3 bg-primary rounded-full ring-4 ring-background" />
                        <h3 className="font-display text-lg text-primary mb-3">{tr(day.title)}</h3>
                        <div className="space-y-2">
                          {day.slots.map((slot, j) => (
                            <div key={j} className={`border-l-2 pl-3 ${slotBorder(slot.time)}`}>
                              <div className="text-xs uppercase text-muted-foreground mb-1 tracking-wide">
                                {tr(slot.label)}
                              </div>
                              <div className="text-sm text-foreground">{tr(slot.text)}</div>{preview && rest && slot.time==="morning" && <p className="text-sm text-secondary">{tr("इसके बाद 30 मिनट का विश्राम · वैकल्पिक")}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* WhatsApp share */}
                {!preview && <a
                  href={`https://wa.me/?text=${encodeURIComponent(buildShareText())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center bg-[#25D366] hover:bg-[#1da851] text-white rounded-xl py-3 w-full font-semibold transition-colors no-print"
                >
                  📲 Share on WhatsApp
                </a>}

                {/* PDF */}
                <div className="text-center no-print">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-full hover:brightness-110 transition-all"
                  >
                    <Download size={18} /> {tr("Download as PDF")}
                  </button>
                </div>

                {/* Braj Gyaan tips */}
                <div className="bg-primary/5 border-l-4 border-primary rounded-r-xl p-5">
                  <h3 className="font-display text-lg text-primary mb-3">{tr("🦚 ब्रज ज्ञान")}</h3>
                  <ul className="space-y-2 text-sm text-foreground">
                    <li>{tr("• Wear comfortable footwear — temples require shoes off")}</li>
                    <li>{tr("• Carry cash — prasad stalls don't accept cards")}</li>
                    <li>{tr("• Dress modestly — shoulders and knees covered")}</li>
                    <li>{tr("• Confirm opening times and entry rules before leaving")}</li>
                    <li>{tr("• Say \"Radhe Radhe\" — the traditional Braj greeting")}</li>
                  </ul>
                  <p className="text-primary/60 italic text-xs mt-3">
                    {tr("Shared lovingly by the BrajSoul community 🙏")}
                  </p>
                </div>

                {/* Reset */}
                <button
                  onClick={() => {setRest(false);setInitial(null);setSaved(hasDraft());setStep(0)}}
                  className="block w-full border border-primary text-primary hover:bg-primary/10 rounded-xl py-3 font-medium transition-colors no-print"
                >
                  {tr("← नई यात्रा बनाएं | Plan Another Yatra")}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          {step < 4 && (
            <div className="flex justify-between mt-8">
              <button
                onClick={prev}
                disabled={saving || step === 0}
                className="px-6 py-3 rounded-lg border border-border text-muted-foreground disabled:opacity-30 hover:border-primary/50 transition-colors"
              >
                {tr("Back")}
              </button>
              <button
                onClick={next}
                disabled={saving || !canNext}
                className="inline-flex items-center gap-1 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-30 hover:brightness-110 transition-all"
              >
                {tr(saving ? "Saving…" : step === 3 ? "Show Itinerary" : "Next")} <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

const StepWrapper = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) => {const tr=useText();return (
  <motion.div
    initial={{ opacity: 0, x: 12 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -12 }}
    transition={{ duration: 0.3 }}
  >
    <h2 className="font-display text-xl sm:text-2xl text-foreground">{tr(title)}</h2>
    {subtitle && <p className="text-primary/60 italic text-sm mt-1 mb-6">{tr(subtitle)}</p>}
    {!subtitle && <div className="mb-6" />}
    {children}
  </motion.div>
)};

export default YatraPlanner;

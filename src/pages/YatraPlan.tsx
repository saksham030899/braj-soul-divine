import {useText} from "@/lib/language";
import { Catalog } from "@/components/Catalog";
import { withTimeout } from "@/lib/withTimeout";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  CalendarDays,
  Hotel,
  Landmark,
  CheckCircle2,
  MessageCircle,
  ClipboardList,
  CreditCard,
  Clock,
  Send,
} from "lucide-react";

const WHATSAPP = "https://wa.me/919335940131?text=Namaste%20BrajSoul%20%F0%9F%99%8F%0A%0AMujhe%20Yatra%20Plan%20mein%20interest%20hai!%0A%0A%E2%9E%A4%20Mera%20naam%3A%20%0A%E2%9E%A4%20Towns%3A%20%0A%E2%9E%A4%20Travel%20Date%3A%20%0A%E2%9E%A4%20Group%20Size%3A%20%0A%0APackage%20details%20batayein%20%F0%9F%99%8F";

const included = [
  { icon: CalendarDays, title: "Day-by-Day Schedule", hindi: "दिनवार योजना", desc: "Hour-by-hour plan with timings & buffer" },
  { icon: Landmark, title: "Temple Timings + Tips", hindi: "मंदिर समय", desc: "Darshan windows, aarti times, local tips" },
  { icon: Hotel, title: "Stay + Food Guide", hindi: "रहना + भोजन", desc: "Trusted dharamshalas & prasad spots" },
];

const packages = [
  {
    id: "basic",
    name: "Basic",
    price: "₹99",
    tag: "1 Town • 1 Day",
    features: ["Single town focus", "1-day personalized itinerary", "Temple timings", "Email delivery"],
    highlight: false,
  },
  {
    id: "standard",
    name: "Standard",
    price: "₹299",
    tag: "2–3 Towns • 3 Days",
    features: [
      "Multi-town route",
      "3-day personalized itinerary",
      "Hotel & stay recommendations",
      "Food guide",
      "Email + WhatsApp delivery",
    ],
    highlight: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: "₹499",
    tag: "Full Braj • 7 Days",
    features: [
      "All 5 sacred towns",
      "7-day personalized itinerary",
      "Recommended premium stays",
      "WhatsApp support",
      "Local guide information",
    ],
    highlight: false,
  },
];

const steps = [
  {
    icon: ClipboardList,
    title: "अपनी पसंद बताएं",
    desc: "Share your travel dates, group size, towns and preferences",
  },
  {
    icon: MessageCircle,
    title: "Payment Link पाएं",
    desc: "Payment link WhatsApp/Email पर प्राप्त करें",
  },
  {
    icon: CreditCard,
    title: "भुगतान करें",
    desc: "Payment ke baad hum aapka personalized Braj plan taiyaar karenge",
  },
  {
    icon: Send,
    title: "24 घंटे में Plan पाएं",
    desc: "Personalized itinerary Email + WhatsApp पर प्राप्त करें",
  },
];

const todayInIndia = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const TOWNS = ["Mathura", "Vrindavan", "Barsana", "Gokul", "Nandgaon"];
const START_POINTS = ["Delhi", "Agra", "Mathura", "Vrindavan", "Bharatpur", "Other"];
const TRAVEL_MODES = ["Own Vehicle", "Cab", "Train + Local Transport", "Bus", "Not Decided"];


type YatraForm = {
  name: string;
  email: string;
  whatsapp: string;
  towns: string[];
  travelDate: string;
  days: string;
  groupSize: string;
  startingFrom: string;
  travelMode: string;
  budget: string;
  requirements: string;
  package: string;
};

const YatraPlan = () => {
  const tr=useText();
  const navigate = useNavigate();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<YatraForm>({
    name: "",
    email: "",
    whatsapp: "",
    towns: [] as string[],
    travelDate: "",
    days: "",
    groupSize: "",
    startingFrom: "",
    travelMode: "",
    budget: "",
    requirements: "",
    package: "standard",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof YatraForm, string>>>({});

  const update = <K extends keyof YatraForm>(k: K, v: YatraForm[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((prev) => (prev[k] ? { ...prev, [k]: undefined } : prev));
  };

  const toggleTown = (t: string) => {
    setForm((f) => ({
      ...f,
      towns: f.towns.includes(t) ? f.towns.filter((x) => x !== t) : [...f.towns, t],
    }));
    setErrors((prev) => (prev.towns ? { ...prev, towns: undefined } : prev));
  };

  const fieldError = (k: keyof YatraForm) =>
    errors[k] ? <p className="text-xs text-destructive mt-1">{errors[k]}</p> : null;

  const errClass = (k: keyof YatraForm) => (errors[k] ? "border-destructive" : "");


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("🙏 Order karne ke liye pehle Login karein!", {
        description: "Apna free BrajSoul account banayein ya login karein.",
        action: {
          label: "Login Karein →",
          onClick: () => navigate("/login"),
        },
      });
      return;
    }

    const errs: Partial<Record<keyof YatraForm, string>> = {};
    if (!form.name.trim()) errs.name = "Kripya apna naam bharein";
    else if (form.name.trim().length > 100) errs.name = "Naam 100 characters se kam hona chahiye";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Sahi email address bharein";
    const whatsapp = form.whatsapp.trim().replace(/[ -]/g, "");
    if (!/^(?:\d{10}|\+?[1-9]\d{10,14}|\+[1-9]\d{7,9})$/.test(whatsapp)) {
      errs.whatsapp = "Enter 10 digits or a number with country code";
    }
    if (form.email.trim().length > 254) errs.email = "Email must be 254 characters or fewer";
    if (!form.travelDate || form.travelDate < todayInIndia()) errs.travelDate = "Travel date choose karein";
    if (!Number.isInteger(Number(form.days)) || Number(form.days) < 1 || Number(form.days) > 30) errs.days = "Kitne din ki yatra hai?";
    if (!Number.isInteger(Number(form.groupSize)) || Number(form.groupSize) < 1 || Number(form.groupSize) > 100) errs.groupSize = "Kitne yatri ja rahe hain?";
    if (!form.startingFrom) errs.startingFrom = "Yatra kahaan se shuru hogi?";
    if (form.towns.length === 0) errs.towns = "Kam se kam ek town choose karein";
    if (!packages.some((p) => p.id === form.package)) errs.package = "Ek package choose karein";
    if (form.requirements.trim().length > 1000) errs.requirements = "Maximum 1000 characters";

    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Kripya highlighted fields sahi bharein 🙏");
      document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const pkg = packages.find((p) => p.id === form.package);

    const BUDGET_LABELS: Record<string, string> = {
      bhakti: "Bhakti — ₹1k–3k/day",
      comfort: "Comfort — ₹3k–6k/day",
      grand: "Grand — ₹6k+/day",
    };
    const budgetLabel = BUDGET_LABELS[form.budget] || "Not specified";

    // Only acknowledge requests recorded in the admin booking queue.
    const saved = await withTimeout(15000, async signal =>
      supabase.from("itinerary_requests").insert({
        name: form.name.trim(), email: form.email.trim(), whatsapp,
        package: form.package, travel_date: form.travelDate,
        details: [form.startingFrom, form.towns.join(", "), form.days + " days", form.groupSize + " travellers",
          form.travelMode, budgetLabel, form.requirements.trim()].filter(Boolean).join("\n"),
      }).abortSignal(signal)
    );
    if (saved.error) throw saved.error;

    toast.success("🙏 Aapki request mil gayi hai!", {
      description:
        "Hum aapki details review kar rahe hain. Payment instructions aur delivery timing WhatsApp/Email par confirm ki jayegi. Yeh booking request hai, confirmed booking nahi.",
      duration: 8000,
    });

    const msg = encodeURIComponent(
      `Namaste BrajSoul 🙏

Mera Order:
➤ Naam: ${form.name.trim()}
➤ Email: ${form.email.trim()}
➤ WhatsApp: ${form.whatsapp.trim()}
➤ Travel Date: ${form.travelDate}
➤ Duration: ${form.days} day(s)
➤ Travellers: ${form.groupSize}
➤ Starting From: ${form.startingFrom}
➤ Towns: ${form.towns.join(", ")}
➤ Travel Mode: ${form.travelMode || "Not specified"}
➤ Budget: ${budgetLabel}
➤ Requirements: ${form.requirements.trim() || "None"}
➤ Package: ${pkg?.name ?? form.package} (${pkg?.price ?? "—"}${pkg?.tag ? ` — ${pkg.tag}` : ""})
➤ Status: New Request / Payment Pending

Payment kaise karein? 🙏`
    );
    window.open(`https://wa.me/919335940131?text=${msg}`, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("Could not confirm your request. Please contact us before retrying.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 text-center"><Link className="text-primary underline" to="/yatra-planner">{tr("Free Yatra Planner · Divine Passport →")}</Link><p className="text-sm">{tr("Testing preview · Booking and payment disabled")}</p></div>

      {/* Hero */}
      <section className="pt-6 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-sm text-primary mb-3">{tr("🗺️ अपनी यात्रा बनवाएं")}</div>
          <h1 className="font-display text-3xl sm:text-5xl text-foreground mb-4 leading-tight">
            {tr("आपकी ब्रज यात्रा —")} <span className="text-primary">{tr("हमारे हाथों में")}</span> 🙏
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mb-6">
            {tr("Personalized itinerary with temples, routes, stay & food — thoughtfully planned for your Braj Yatra.")}
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-8 text-xs sm:text-sm">
            <span className="rounded-full border border-primary/40 bg-primary/5 text-primary px-3 py-1">
              {tr("⏱️ Payment Link Within 1 Hour")}
            </span>
            <span className="rounded-full border border-primary/40 bg-primary/5 text-primary px-3 py-1">
              {tr("📋 Personalized Plan Within 24 Hours After Payment")}
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => scrollTo("pricing")} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {tr("📋 अपना Plan Order करें")}
            </Button>
            <a href={WHATSAPP} target="_blank" rel="noreferrer">
              <Button variant="outline" className="border-primary/40 text-primary hover:bg-primary/10">
                {tr("📞 WhatsApp पर पूछें")}
              </Button>
            </a>
          </div>

        </div>
      </section>

      {/* Included */}
      <section className="px-4 pb-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-center text-foreground mb-2">{tr("क्या मिलेगा / What's Included")}</h2>
          <p className="text-center text-muted-foreground mb-10 text-sm">{tr("Everything you need for a smooth Braj Yatra")}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {included.map((it) => (
              <div key={it.title} className="rounded-xl border border-border bg-card p-6 hover:border-primary/40 transition-colors">
                <it.icon className="text-primary mb-3" size={28} />
                
                <div className="text-foreground font-semibold mb-2">{tr(it.title)}</div>
                <p className="text-sm text-muted-foreground">{tr(it.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-4 pb-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-center text-foreground mb-2">{tr("Pricing / मूल्य")}</h2>
          <p className="text-center text-muted-foreground mb-10 text-sm">{tr("Choose the package that fits your yatra")}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {packages.map((p) => (
              <div
                key={p.id}
                className={`rounded-xl p-6 border transition-all ${
                  p.highlight
                    ? "border-primary bg-primary/5 md:scale-105 shadow-lg shadow-primary/10"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                {p.highlight && (
                  <div className="text-xs font-semibold text-primary mb-2">{tr("⭐ MOST POPULAR")}</div>
                )}
                <div className="font-display text-xl text-foreground">{tr(p.name)}</div>
                <div className="text-3xl font-bold text-primary mt-2">{p.price}</div>
                <div className="text-xs text-muted-foreground mb-4">{tr(p.tag)}</div>
                <ul className="space-y-2 mb-6">
                  {p.features.map((f) => (
                    <li key={f} className="text-sm text-foreground flex gap-2">
                      <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
                      <span>{tr(f)}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => {
                    update("package", p.id);
                    scrollTo("order-form");
                  }}
                  className={`w-full ${p.highlight ? "bg-primary hover:bg-primary/90 text-primary-foreground" : ""}`}
                  variant={p.highlight ? "default" : "outline"}
                >
                  {tr("Order Karein →")}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 pb-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-center text-foreground mb-10">{tr("How It Works / कैसे काम करता है")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {steps.map((s, i) => (
              <div key={s.title} className="text-center">
                <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/30 mx-auto flex items-center justify-center mb-3">
                  <s.icon className="text-primary" size={22} />
                </div>
                <div className="text-xs text-primary mb-1">{tr("Step")} {i + 1}</div>
                <div className="font-semibold text-foreground">{tr(s.title)}</div>
                <p className="text-xs text-muted-foreground mt-1">{tr(s.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Order Form */}
      <section id="order-form" className="px-4 pb-16">
        <div className="max-w-2xl mx-auto">
          <div className="rounded-2xl border border-primary/30 bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl sm:text-3xl text-center text-foreground mb-2">{tr("अपना Plan Order करें")}</h2>
            <p className="text-center text-muted-foreground mb-8 text-sm">{tr("Fill the form — we'll handle the rest 🙏")}</p>

            <form onSubmit={handleSubmit} className="space-y-8" noValidate>
              {/* 1. Contact details */}
              <fieldset className="space-y-4">
                <legend className="font-display text-lg text-primary">{tr("1. आपकी जानकारी / Your Details")}</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="yp-name">{tr("पूरा नाम / Full Name *")}</Label>
                    <Input id="yp-name" className={`mt-1 ${errClass("name")}`} value={form.name} onChange={(e) => update("name", e.target.value)} placeholder={tr("e.g. Radha Sharma")} maxLength={100} />
                    {fieldError("name")}
                  </div>
                  <div>
                    <Label htmlFor="yp-email">{tr("ईमेल / Email *")}</Label>
                    <Input id="yp-email" type="email" className={`mt-1 ${errClass("email")}`} value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@email.com" />
                    {fieldError("email")}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="yp-wa">{tr("WhatsApp Number *")}</Label>
                    <Input id="yp-wa" type="tel" inputMode="tel" className={`mt-1 ${errClass("whatsapp")}`} value={form.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} placeholder="+91 98765 43210" />
                    {fieldError("whatsapp") ?? (
                      <p className="text-xs text-muted-foreground mt-1">{tr("Payment link aur plan isi number par bheja jayega")}</p>
                    )}
                  </div>
                </div>
              </fieldset>

              {/* 2. Yatra details */}
              <fieldset className="space-y-4">
                <legend className="font-display text-lg text-primary">{tr("2. यात्रा विवरण / Yatra Details")}</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="yp-date">{tr("यात्रा की तारीख / Travel Date *")}</Label>
                    <Input id="yp-date" type="date" className={`mt-1 ${errClass("travelDate")}`} value={form.travelDate} onChange={(e) => update("travelDate", e.target.value)} min={todayInIndia()} />
                    {fieldError("travelDate")}
                  </div>
                  <div>
                    <Label htmlFor="yp-days">{tr("कितने दिन / Trip Duration (days) *")}</Label>
                    <Input id="yp-days" type="number" min={1} max={30} className={`mt-1 ${errClass("days")}`} value={form.days} onChange={(e) => update("days", e.target.value)} placeholder={tr("e.g. 3")} />
                    {fieldError("days")}
                  </div>
                  <div>
                    <Label htmlFor="yp-group">{tr("यात्रियों की संख्या / Travellers *")}</Label>
                    <Input id="yp-group" type="number" min={1} max={100} className={`mt-1 ${errClass("groupSize")}`} value={form.groupSize} onChange={(e) => update("groupSize", e.target.value)} placeholder={tr("e.g. 4")} />
                    {fieldError("groupSize")}
                  </div>
                  <div>
                    <Label>{tr("यात्रा कहाँ से शुरू होगी? / Starting From *")}</Label>
                    <Select key={tr("Budget")} value={form.startingFrom} onValueChange={(v) => update("startingFrom", v)}>
                      <SelectTrigger className={`mt-1 ${errClass("startingFrom")}`}><SelectValue placeholder={tr("Select your city")} /></SelectTrigger>
                      <SelectContent>
                        {START_POINTS.map((s) => (
                          <SelectItem key={s} value={s}>{tr(s)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldError("startingFrom")}
                  </div>
                </div>

                <div>
                  <Label className="mb-1 block">{tr("कौन-कौन से धाम? / Towns to Visit *")}</Label>
                  <p className="text-xs text-muted-foreground mb-2">{tr("Ek ya zyada select karein")}</p>
                  <div className="flex flex-wrap gap-3">
                    {TOWNS.map((t) => (
                      <label
                        key={t}
                        className={`flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer transition-colors ${
                          form.towns.includes(t) ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                        }`}
                      >
                        <Checkbox checked={form.towns.includes(t)} onCheckedChange={() => toggleTown(t)} />
                        <span className="text-sm text-foreground">{tr(t)}</span>
                      </label>
                    ))}
                  </div>
                  {fieldError("towns")}
                </div>
              </fieldset>

              {/* 3. Preferences */}
              <fieldset className="space-y-4">
                <legend className="font-display text-lg text-primary">{tr("3. आपकी पसंद / Preferences")} <span className="text-xs text-muted-foreground font-sans">{tr("(optional)")}</span></legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label>{tr("यात्रा का साधन / Travel Mode")}</Label>
                    <Select key={tr("Budget")} value={form.travelMode} onValueChange={(v) => update("travelMode", v)}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder={tr("How will you travel?")} /></SelectTrigger>
                      <SelectContent>
                        {TRAVEL_MODES.map((m) => (
                          <SelectItem key={m} value={m}>{tr(m)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{tr("अनुमानित बजट / Approx. Budget")}</Label>
                    <Select key={tr("Budget")} value={form.budget} onValueChange={(v) => update("budget", v)}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder={tr("Per day budget")} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bhakti">{tr("Bhakti — ₹1k–3k/day")}</SelectItem>
                        <SelectItem value="comfort">{tr("Comfort — ₹3k–6k/day")}</SelectItem>
                        <SelectItem value="grand">{tr("Grand — ₹6k+/day")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="yp-req">{tr("खास ज़रूरतें / Special Requirements")}</Label>
                  <Textarea
                    id="yp-req"
                    className={`mt-1 ${errClass("requirements")}`}
                    value={form.requirements}
                    onChange={(e) => update("requirements", e.target.value)}
                    placeholder={tr("Senior citizens, wheelchair, food preference, temple wish-list...")}
                    maxLength={1000}
                    rows={3}
                  />
                  {fieldError("requirements") ?? (
                    <p className="text-xs text-muted-foreground mt-1">{form.requirements.length}/1000</p>
                  )}
                </div>
              </fieldset>

              {/* 4. Package */}
              <fieldset className="space-y-3">
                <legend className="font-display text-lg text-primary">{tr("4. Package चुनें / Choose Package *")}</legend>
                <RadioGroup value={form.package} onValueChange={(v) => update("package", v)} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {packages.map((p) => {
                    const selected = form.package === p.id;
                    return (
                      <label
                        key={p.id}
                        className={`relative flex items-center gap-2 p-3 rounded-md border cursor-pointer transition-all ${
                          selected
                            ? "border-primary bg-primary/10 ring-1 ring-primary shadow-sm shadow-primary/20"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <RadioGroupItem value={p.id} />
                        <div>
                          <div className="text-sm font-semibold text-foreground">{tr(p.name)}</div>
                          <div className="text-xs text-primary">{p.price} • {tr(p.tag)}</div>
                        </div>
                        {selected && (
                          <CheckCircle2 size={16} className="text-primary absolute top-2 right-2" />
                        )}
                      </label>
                    );
                  })}
                </RadioGroup>
                {fieldError("package")}
              </fieldset>


              <Button disabled={busy} type="submit" size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                {tr("🙏 Plan Order Karein")}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                {tr("Payment link WhatsApp/Email pe 1 hour mein bheja jayega")}
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="px-4 pb-20">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { t: "24h Personalized Plan", s: "Fast turnaround after payment" },
            { t: "WhatsApp Support", s: "Available with Standard & Premium" },
            { t: "Bhakti-First Planning", s: "Darshan, temples & spiritual experiences" },
            { t: "Local Braj Knowledge", s: "Routes, temples, food & local insights" },
          ].map((x) => (
            <div key={x.t} className="rounded-lg border border-border bg-card p-4">
              <div className="text-primary mb-1">✅</div>
              <div className="text-sm font-semibold text-foreground">{tr(x.t)}</div>
              <div className="text-xs text-muted-foreground">{tr(x.s)}</div>
            </div>
          ))}
        </div>
        <div className="text-center mt-8">
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-primary hover:underline text-sm">
            <MessageCircle size={16} /> {tr("Koi sawaal? WhatsApp karein")}
          </a>
        </div>
      </section>

      <Catalog kind="packages" />
      <Footer />
    </div>
  );
};

export default YatraPlan;

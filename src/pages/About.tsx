import {useText} from "@/lib/language";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const values = [
  { icon: "🙏", title: "Devotion First", desc: "Every story rooted in bhakti." },
  { icon: "🌿", title: "Authentic & Local", desc: "Voices from Braj Bhumi itself." },
  { icon: "💛", title: "Free for All", desc: "Open access for every devotee." },
];

const About = () => {const tr=useText();return (
  <div className="min-h-screen bg-background text-foreground">
    <Navbar />
    <main className="pt-24 pb-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="text-center py-12">
        <h1 className="font-display text-4xl sm:text-5xl text-primary font-bold">{tr("हमारे बारे में")}</h1>
        <p className="mt-3 text-lg text-muted-foreground font-display">{tr("ब्रज भूमि का डिजिटल घर 🙏")}</p>
      </section>

      {/* 2-column */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center mt-8">
        <blockquote className="text-2xl sm:text-3xl italic text-primary leading-relaxed font-display border-l-4 border-primary/60 pl-6">
          {tr("\"BrajSoul was born from one belief — the divine stories of Braj deserve to reach every devotee in the world.\"")}
        </blockquote>
        <div className="space-y-4 text-foreground/90 leading-relaxed">
          <p>
            {tr("BrajSoul is India's first dedicated digital home for Braj Bhumi — the sacred land of Mathura, Vrindavan, Barsana, Gokul, and Nandgaon. We bring together hidden stories, local wisdom, and timeless devotion in one place.")}
          </p>
          <p>
            {tr("From planning your yatra to discovering lesser-known temples and seva opportunities, BrajSoul is built devotion-first — by devotees, for devotees. No ads, no clutter — just the soul of Braj.")}
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16">
        {values.map((v) => (
          <div key={v.title} className="rounded-lg border border-border bg-card p-6 text-center hover:border-primary/40 transition-colors">
            <div className="text-4xl mb-3">{v.icon}</div>
            <h3 className="font-display text-xl text-primary mb-1">{tr(v.title)}</h3>
            <p className="text-sm text-muted-foreground">{tr(v.desc)}</p>
          </div>
        ))}
      </section>
    </main>
    <Footer />
  </div>
)};

export default About;

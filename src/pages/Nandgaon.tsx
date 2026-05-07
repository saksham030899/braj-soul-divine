import TownPageLayout from "@/components/TownPageLayout";
import { otherTownsExcept } from "@/lib/towns";
import { motion } from "framer-motion";
import { Info } from "lucide-react";
import nandgaonHero from "@/assets/nandgaon-hero.jpg";

const fadeIn = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };

const Nandgaon = () => (
  <TownPageLayout
    hindiName="नंदगाँव"
    subtitle="The Village of Nanda Baba — Krishna's Father"
    heroImage={nandgaonHero}
    heroAlt="Nandgaon temple complex at golden hour"
    story={
      <>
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
      </>
    }
    temples={[
      { name: "Nanda Baba Mandir", timings: "5:00 AM – 12:00 PM, 4:00 PM – 9:00 PM", tip: "The main temple complex where Krishna lived — deeply emotional visit" },
      { name: "Yashoda Kund", timings: "Open 24 hours", tip: "The sacred pond where Yashoda bathed baby Krishna" },
      { name: "Ter Kadamba", timings: "Open 24 hours", tip: "The ancient Kadamba tree where Krishna played his flute" },
      { name: "Pavan Sarovar", timings: "Sunrise – Sunset", tip: "A serene lake associated with Radha-Krishna's divine pastimes" },
    ]}
    aartiSchedule={[
      { temple: "Nanda Baba Mandir", morning: "5:00 AM (Mangala)", evening: "8:00 PM (Shayan)" },
    ]}
    festivals={[
      { name: "Lathmar Holi", month: "Feb–March", description: "Men of Nandgaon visit Barsana and get playfully beaten with sticks — the next day women of Barsana arrive here." },
      { name: "Phoolon wali Holi", month: "Feb", description: "A gentle, fragrant celebration where flower petals replace colours in the temple courtyards." },
      { name: "Nand Mahotsav", month: "Aug", description: "Nanda Baba's celebration of Krishna's birth — joy, dahi-handi and devotional dance fill the village." },
    ]}
    routes={[
      { from: "Barsana", distance: "8 km", time: "20 min", mode: "Car / Auto" },
      { from: "Mathura", distance: "50 km", time: "1.5 hrs", mode: "Car" },
      { from: "Vrindavan", distance: "55 km", time: "1.5 hrs", mode: "Car" },
      { from: "Lucknow", distance: "305 km", time: "~5.5 hrs", mode: "Train to Mathura then bus" },
    ]}
    otherTowns={otherTownsExcept("/nandgaon")}
    relatedPosts={[
      { title: "Barsana Lathmar Holi Guide 2026", slug: "barsana-lathmar-holi-guide-2026" },
      { title: "Best Time to Visit Braj Bhumi", slug: "best-time-to-visit-braj-bhumi" },
    ]}
    extra={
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
    }
  />
);

export default Nandgaon;

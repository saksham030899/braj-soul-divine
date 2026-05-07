import TownPageLayout from "@/components/TownPageLayout";
import { otherTownsExcept } from "@/lib/towns";
import barsanaHero from "@/assets/barsana-hero.jpg";

const Barsana = () => (
  <TownPageLayout
    hindiName="बरसाना"
    subtitle="The Kingdom of Radha Rani"
    heroImage={barsanaHero}
    heroAlt="Barsana hilltop temple at twilight"
    story={
      <>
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
      </>
    }
    temples={[
      { name: "Shri Radha Rani Mandir", timings: "5:30 AM – 12:00 PM, 4:00 PM – 9:00 PM", tip: "Climb the 200+ steps for a panoramic view of Braj" },
      { name: "Maan Mandir", timings: "6:00 AM – 12:00 PM, 4:00 PM – 8:00 PM", tip: "Associated with Radha's divine sulk (maan) — deeply sacred" },
      { name: "Brahmagiri Parikrama", timings: "Open 24 hours", tip: "7km hilltop circuit, best done at sunrise" },
      { name: "Mor Kutir", timings: "6:00 AM – 12:00 PM, 4:00 PM – 7:00 PM", tip: "Where Krishna danced as a peacock to impress Radha" },
    ]}
    aartiSchedule={[
      { temple: "Radha Rani Mandir", morning: "5:30 AM (Mangala)", evening: "8:30 PM (Shayan)" },
      { temple: "Maan Mandir", morning: "6:00 AM (Shringar)", evening: "7:30 PM (Sandhya)" },
    ]}
    festivals={[
      { name: "Lathmar Holi", month: "Feb–March", description: "Women of Barsana playfully chase men of Nandgaon with sticks in this iconic centuries-old Holi tradition." },
      { name: "Radhashtami", month: "Sep", description: "Birthday of Radha Rani celebrated with grand decorations and special darshan at the hilltop temple." },
      { name: "Sawan Jhulan", month: "July–Aug", description: "Monsoon swing festival where Radha-Krishna deities are placed on beautifully decorated jhulas." },
    ]}
    routes={[
      { from: "Mathura", distance: "42 km", time: "1 hr", mode: "Car / Auto" },
      { from: "Vrindavan", distance: "48 km", time: "1.5 hrs", mode: "Car" },
      { from: "Delhi", distance: "180 km", time: "3.5 hrs", mode: "Car via NH19" },
      { from: "Lucknow", distance: "300 km", time: "~5 hrs", mode: "Train to Mathura then bus/taxi" },
    ]}
    otherTowns={otherTownsExcept("/barsana")}
    relatedPosts={[
      { title: "Barsana Lathmar Holi Guide 2026", slug: "barsana-lathmar-holi-guide-2026" },
      { title: "Best Time to Visit Braj Bhumi", slug: "best-time-to-visit-braj-bhumi" },
    ]}
  />
);

export default Barsana;

import TownPageLayout from "@/components/TownPageLayout";
import { otherTownsExcept } from "@/lib/towns";
import vrindavanHero from "@/assets/vrindavan-hero.jpg";

const Vrindavan = () => (
  <TownPageLayout
    hindiName="वृंदावन"
    subtitle="The eternal playground of Krishna"
    heroImage={vrindavanHero}
    heroAlt="Vrindavan temple at twilight"
    story={
      <>
        <p className="text-foreground leading-relaxed">
          Vrindavan, nestled along the banks of the sacred Yamuna, is where Lord Krishna spent his childhood years. Every lane, every temple, every ghat here breathes with stories that are thousands of years old — stories of divine love, playful mischief, and eternal devotion.
        </p>
        <blockquote className="border-l-4 border-primary pl-6 py-2 text-primary font-display text-xl italic">
          "वृंदावन वो भूमि है जहाँ प्रेम ही पूजा है, और पूजा ही जीवन"
        </blockquote>
        <p className="text-foreground leading-relaxed">
          From the narrow winding lanes near Banke Bihari temple to the grand marble halls of Prem Mandir, Vrindavan is a living museum of devotion. Thousands of widows, sadhus, and devotees call this city home, drawn by an inexplicable spiritual magnetism that has persisted for millennia.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Whether you're a first-time visitor or a returning devotee, Vrindavan reveals something new with each visit — a hidden temple, a forgotten ghat, a melody floating through the evening air.
        </p>
      </>
    }
    temples={[
      { name: "Banke Bihari Mandir", timings: "7:45 AM – 12:00 PM, 5:30 PM – 9:30 PM", tip: "Avoid weekends — extremely crowded" },
      { name: "ISKCON Vrindavan", timings: "4:30 AM – 1:00 PM, 4:00 PM – 8:30 PM", tip: "Don't miss the evening aarti" },
      { name: "Prem Mandir", timings: "5:30 AM – 12:00 PM, 4:30 PM – 8:30 PM", tip: "Visit at night for illuminated views" },
      { name: "Radha Raman Mandir", timings: "9:00 AM – 12:00 PM, 5:00 PM – 8:00 PM", tip: "One of the oldest Vrindavan temples" },
    ]}
    aartiSchedule={[
      { temple: "Banke Bihari", morning: "7:45 AM (Shringar)", evening: "7:00 PM (Sandhya)" },
      { temple: "ISKCON", morning: "4:30 AM (Mangala)", evening: "7:00 PM (Gaura)" },
      { temple: "Prem Mandir", morning: "5:30 AM (Mangala)", evening: "7:30 PM (Shayan)" },
    ]}
    festivals={[
      { name: "Holi", month: "March", description: "Vrindavan's iconic Phoolon ki Holi and rangwali celebrations fill the temples with petals and colours." },
      { name: "Janmashtami", month: "Aug", description: "Midnight celebration of Krishna's birth with jhankis, kirtan and elaborate temple shringar." },
      { name: "Radhashtami", month: "Sep", description: "Birth of Radha Rani — temples celebrate with special darshan and devotional bhajans." },
      { name: "Kartik Maas", month: "Oct–Nov", description: "Most auspicious month in Vrindavan with daily deepdaan along the Yamuna ghats." },
    ]}
    routes={[
      { from: "Delhi", distance: "180 km", time: "3–4 hrs", mode: "Car / Train" },
      { from: "Agra", distance: "75 km", time: "1.5 hrs", mode: "Car / Bus" },
      { from: "Jaipur", distance: "295 km", time: "5 hrs", mode: "Car / Train" },
      { from: "Lucknow", distance: "275 km", time: "~4.5 hrs", mode: "Train to Mathura then auto" },
    ]}
    otherTowns={otherTownsExcept("/vrindavan")}
    relatedPosts={[
      { title: "Mathura Vrindavan 2-Day Itinerary", slug: "mathura-vrindavan-2-day-itinerary" },
      { title: "Best Time to Visit Braj Bhumi", slug: "best-time-to-visit-braj-bhumi" },
    ]}
  />
);

export default Vrindavan;

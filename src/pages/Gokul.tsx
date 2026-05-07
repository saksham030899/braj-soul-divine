import TownPageLayout from "@/components/TownPageLayout";
import { otherTownsExcept } from "@/lib/towns";
import gokulHero from "@/assets/gokul-hero.jpg";

const Gokul = () => (
  <TownPageLayout
    hindiName="गोकुल"
    subtitle="Where Krishna First Opened His Eyes"
    heroImage={gokulHero}
    heroAlt="Gokul village along the Yamuna at twilight"
    story={
      <>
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
      </>
    }
    temples={[
      { name: "Nand Baba's Haveli", timings: "5:00 AM – 12:00 PM, 4:00 PM – 9:00 PM", tip: "The original home where Krishna was raised" },
      { name: "Brahmanda Ghat", timings: "Open 24 hours", tip: "Where Yashoda saw the universe in Krishna's mouth" },
      { name: "Raman Reti", timings: "6:00 AM – 8:00 PM", tip: "Sacred sand where Krishna played — take some home as prasad" },
      { name: "Chintaharan Mahadev", timings: "6:00 AM – 12:00 PM, 4:00 PM – 8:00 PM", tip: "Shiva temple that guards Gokul's entrance" },
    ]}
    aartiSchedule={[
      { temple: "Nand Baba Haveli", morning: "5:30 AM (Mangala)", evening: "8:30 PM (Shayan)" },
    ]}
    festivals={[
      { name: "Janmashtami", month: "Aug", description: "Gokul celebrates Krishna's arrival with quiet devotion, midnight aarti and traditional folk songs." },
      { name: "Nand Mahotsav", month: "Aug", description: "Day after Janmashtami — Nanda Baba's joy at receiving Krishna celebrated with butter, curd and dance." },
      { name: "Annakut", month: "Nov", description: "Grand 56-bhog offering at Nand Baba's haveli echoing Krishna's lifting of Govardhan." },
    ]}
    routes={[
      { from: "Mathura", distance: "15 km", time: "30 min", mode: "Auto / Car (closest town)" },
      { from: "Vrindavan", distance: "25 km", time: "45 min", mode: "Car" },
      { from: "Delhi", distance: "165 km", time: "3 hrs", mode: "Car" },
      { from: "Lucknow", distance: "275 km", time: "~4.5 hrs", mode: "Train to Mathura then auto" },
    ]}
    otherTowns={otherTownsExcept("/gokul")}
    relatedPosts={[
      { title: "Best Time to Visit Braj Bhumi", slug: "best-time-to-visit-braj-bhumi" },
      { title: "Mathura Vrindavan 2-Day Itinerary", slug: "mathura-vrindavan-2-day-itinerary" },
    ]}
  />
);

export default Gokul;

import TownPageLayout from "@/components/TownPageLayout";
import { otherTownsExcept } from "@/lib/towns";
import mathuraHero from "@/assets/mathura-hero.jpg";

const Mathura = () => (
  <TownPageLayout
    hindiName="मथुरा"
    subtitle="The birthplace of Lord Krishna"
    heroImage={mathuraHero}
    heroAlt="Mathura ghats at twilight"
    story={
      <>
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
      </>
    }
    temples={[
      { name: "Shri Krishna Janmabhoomi", timings: "5:00 AM – 12:00 PM, 4:00 PM – 9:30 PM", tip: "The exact birthplace of Lord Krishna — most sacred spot in Mathura" },
      { name: "Dwarkadhish Mandir", timings: "6:30 AM – 12:30 PM, 4:00 PM – 9:00 PM", tip: "Stunning Rajasthani architecture, don't miss the swing festival" },
      { name: "Vishram Ghat", timings: "Open 24 hours", tip: "Where Krishna rested after slaying Kansa — evening aarti is magical" },
      { name: "Kusum Sarovar", timings: "6:00 AM – 6:00 PM", tip: "A serene lake surrounded by ancient cenotaphs — perfect for meditation" },
    ]}
    aartiSchedule={[
      { temple: "Krishna Janmabhoomi", morning: "5:30 AM (Mangala)", evening: "7:30 PM (Sandhya)" },
      { temple: "Dwarkadhish", morning: "6:30 AM (Mangala)", evening: "7:00 PM (Sandhya)" },
      { temple: "Vishram Ghat", morning: "6:00 AM (Subah)", evening: "7:00 PM (Sandhya)" },
    ]}
    festivals={[
      { name: "Janmashtami", month: "Aug", description: "Krishna's birthday celebrated with midnight aarti, jhankis and grand temple decorations across the city." },
      { name: "Holi", month: "March", description: "Seven-day festival of colours bringing the streets alive with traditional music, gulal and devotional joy." },
      { name: "Annakut", month: "Nov", description: "A grand offering of 56 dishes (Chappan Bhog) to Krishna in temples across Mathura." },
    ]}
    routes={[
      { from: "Delhi", distance: "160 km", time: "3–3.5 hrs", mode: "Car / Train" },
      { from: "Agra", distance: "58 km", time: "1 hr", mode: "Car / Bus" },
      { from: "Jaipur", distance: "280 km", time: "4–5 hrs", mode: "Train / Car" },
      { from: "Lucknow", distance: "260 km", time: "~4 hrs", mode: "Train (Mathura Express) / Road via NH19" },
    ]}
    otherTowns={otherTownsExcept("/mathura")}
    relatedPosts={[
      { title: "Mathura Vrindavan 2-Day Itinerary", slug: "mathura-vrindavan-2-day-itinerary" },
      { title: "Best Time to Visit Braj Bhumi", slug: "best-time-to-visit-braj-bhumi" },
    ]}
  />
);

export default Mathura;

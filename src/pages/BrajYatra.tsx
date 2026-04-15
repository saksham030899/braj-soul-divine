import ComingSoonPage from "@/components/ComingSoonPage";

const features = [
  {
    icon: "🗺️",
    title: "यात्रा प्लानर",
    description: "Plan your complete Braj pilgrimage — routes, stays, darshan timings, all in one place.",
  },
  {
    icon: "🚶",
    title: "84 कोस परिक्रमा",
    description: "The sacred 252 km circumambulation — guided maps, rest stops, and spiritual insights.",
  },
  {
    icon: "🎉",
    title: "फेस्टिवल यात्रा",
    description: "Special festival itineraries for Holi, Janmashtami, Radhashtami, and more.",
  },
];

const BrajYatra = () => (
  <ComingSoonPage
    title="ब्रज यात्रा"
    subtitle="Your complete guide to the sacred Braj pilgrimage"
    features={features}
  />
);

export default BrajYatra;

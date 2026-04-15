import ComingSoonPage from "@/components/ComingSoonPage";

const features = [
  {
    icon: "🍬",
    title: "मथुरा पेड़ा",
    description: "The legendary Mathura Peda — authentic shops, best varieties, and the story behind the sweet.",
  },
  {
    icon: "🎨",
    title: "सांझी कला",
    description: "Ancient Braj stencil art — meet the artisans keeping this 500-year-old tradition alive.",
  },
  {
    icon: "🙏",
    title: "ब्रज प्रसाद",
    description: "Sacred offerings and spiritual souvenirs — bring home the blessings of Braj Bhumi.",
  },
];

const BrajBazaar = () => (
  <ComingSoonPage
    title="ब्रज बाज़ार"
    subtitle="Sacred crafts, divine sweets, and spiritual souvenirs of Braj"
    features={features}
  />
);

export default BrajBazaar;

import ComingSoonPage from "@/components/ComingSoonPage";

const features = [
  {
    icon: "🕌",
    title: "छुपे मंदिरों की कहानियाँ",
    description: "Discover forgotten temples and their untold stories from the heart of Braj Bhumi.",
  },
  {
    icon: "👤",
    title: "संतों के रहस्य",
    description: "The mystic lives of saints who walked these sacred lands — secrets never told before.",
  },
  {
    icon: "📜",
    title: "ऐतिहासिक रहस्य",
    description: "Historical mysteries of Braj — from Mughal encounters to ancient traditions.",
  },
];

const BrajKahaniyan = () => (
  <ComingSoonPage
    title="ब्रज की कहानियाँ"
    subtitle="Hidden history, forgotten temples, timeless mysteries"
    features={features}
  />
);

export default BrajKahaniyan;

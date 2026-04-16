import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Pillars from "@/components/Pillars";
import VideoFeed from "@/components/VideoFeed";
import BrajMap from "@/components/BrajMap";
import StorySlider from "@/components/StorySlider";
import CommunityCounter from "@/components/CommunityCounter";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";

const Index = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <Hero />
    <Pillars />
    <VideoFeed />
    <BrajMap />
    <StorySlider />
    <CommunityCounter />
    <Newsletter />
    <Footer />
  </div>
);

export default Index;

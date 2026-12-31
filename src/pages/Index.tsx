import {useText} from "@/lib/language";
import Destinations from "@/components/Destinations";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Pillars from "@/components/Pillars";
import VideoFeed from "@/components/VideoFeed";
import BrajMap from "@/components/BrajMap";
import StorySlider from "@/components/StorySlider";
import CommunityCounter from "@/components/CommunityCounter";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";
import SectionDivider from "@/components/SectionDivider";

const Index = () => {const tr=useText();return (
  <div className="min-h-screen bg-background">
    <Navbar />
    <Hero />
    <Destinations />
    <SectionDivider />
    <Pillars />
    <SectionDivider />
    <VideoFeed />
    <SectionDivider />
    <BrajMap />
    <SectionDivider />
    <StorySlider />
    <SectionDivider />
    <CommunityCounter />
    <SectionDivider />
    <nav aria-label="BrajSoul services" className="flex flex-wrap gap-4 justify-center px-5 py-8">
      {[["/yatra-planner","Free Yatra Planner"],["/yatra-plan","Itineraries & Tours"],["/blog","Travel Guides"],["/contact","Contact Us"],["#newsletter","Newsletter"]].map(([to,label])=>
        <a className="rounded-full border px-5 py-3 hover:bg-muted" key={to} href={to}>{tr(label)} →</a>)}
    </nav>
    <div id="newsletter"><Newsletter /></div>
    <Footer />
  </div>
)};

export default Index;

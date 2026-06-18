import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Vrindavan from "./pages/Vrindavan";
import Mathura from "./pages/Mathura";
import Barsana from "./pages/Barsana";
import Nandgaon from "./pages/Nandgaon";
import Gokul from "./pages/Gokul";
import YatraPlanner from "./pages/YatraPlanner";
import YatraPlan from "./pages/YatraPlan";
import BrajKahaniyan from "./pages/BrajKahaniyan";
import BrajYatra from "./pages/BrajYatra";
import BrajBazaar from "./pages/BrajBazaar";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Story from "./pages/Story";
import Trust from "./pages/Trust";
import NotFound from "./pages/NotFound";
import BrajBot from "./components/BrajBot";
import SEO from "./components/SEO";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <SEO />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/vrindavan" element={<Vrindavan />} />
            <Route path="/mathura" element={<Mathura />} />
            <Route path="/barsana" element={<Barsana />} />
            <Route path="/nandgaon" element={<Nandgaon />} />
            <Route path="/gokul" element={<Gokul />} />
            <Route path="/yatra-planner" element={<YatraPlanner />} />
            <Route path="/yatra-plan" element={<YatraPlan />} />
            <Route path="/kahaniyan" element={<BrajKahaniyan />} />
            <Route path="/yatra" element={<BrajYatra />} />
            <Route path="/bazaar" element={<BrajBazaar />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/stories/:slug" element={<Story />} />
            <Route path="/trust" element={<Trust />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <BrajBot />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

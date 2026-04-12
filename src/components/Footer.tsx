import { Link } from "react-router-dom";
import { Youtube, Instagram, MessageCircle } from "lucide-react";

const Footer = () => (
  <footer className="bg-card border-t border-border">
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div>
          <span className="font-display text-2xl text-primary font-bold">BrajSoul</span>
          <p className="mt-2 text-sm text-muted-foreground">India's first digital home for Braj Bhumi</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 md:justify-center">
          <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Home</Link>
          <Link to="/vrindavan" className="text-sm text-muted-foreground hover:text-primary transition-colors">Vrindavan</Link>
          <Link to="/yatra-planner" className="text-sm text-muted-foreground hover:text-primary transition-colors">Yatra Planner</Link>
        </div>
        <div className="flex gap-4 md:justify-end">
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Youtube size={20} /></a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Instagram size={20} /></a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><MessageCircle size={20} /></a>
        </div>
      </div>
      <div className="mt-8 pt-8 border-t border-border text-center text-xs text-muted-foreground">
        © 2025 BrajSoul | brajsoul.com | Made with 🙏 in Braj Bhumi
      </div>
    </div>
  </footer>
);

export default Footer;

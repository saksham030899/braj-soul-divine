import {useText} from "@/lib/language";
import { Link } from "react-router-dom";
import Brand from "./Brand";
import { Youtube, Instagram } from "lucide-react";

const dhams = [
  { name: "Mathura", path: "/mathura" },
  { name: "Vrindavan", path: "/vrindavan" },
  { name: "Barsana", path: "/barsana" },
  { name: "Gokul", path: "/gokul" },
  { name: "Nandgaon", path: "/nandgaon" },
];

const info = [
  { name: "Home", path: "/" },
  { name: "Get Custom Plan", path: "/yatra-plan" },
  { name: "Blog", path: "/blog" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
  { name: "Trust & Privacy", path: "/trust" },
];

const Footer = () => {const tr=useText();return (
  <footer className="night bg-card border-t-2 border-primary/40">
    <div className="max-w-7xl mx-auto px-4 pt-12 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* LEFT */}
        <div>
          <Brand />
          <p className="mt-2 text-sm text-muted-foreground font-display">
            {tr("ब्रज भूमि का डिजिटल घर 🙏")}
          </p>
          <div className="flex gap-4 mt-4">
            <a href="https://www.youtube.com/@BrajSoul108" aria-label="YouTube" className="text-muted-foreground hover:text-primary transition-colors">
              <Youtube size={20} />
            </a>
            <a href="https://www.instagram.com/brajsoul108?igsh=NTdrYWVkajUyNzBs" aria-label="Instagram" className="text-muted-foreground hover:text-primary transition-colors">
              <Instagram size={20} />
            </a>
          </div>
        </div>
        {/* CENTER */}
        <div>
          <h3 className="font-display text-lg text-primary mb-3">{tr("पवित्र धाम")}</h3>
          <ul className="space-y-2">
            {dhams.map((d) => (
              <li key={d.name}>
                <Link to={d.path} className="text-sm text-foreground hover:text-primary transition-colors">
                  {tr(d.name)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* RIGHT */}
        <div>
          <h3 className="font-display text-lg text-primary mb-3">{tr("जानकारी")}</h3>
          <ul className="space-y-2">
            {info.map((i) => (
              <li key={i.name}>
                <Link to={i.path} className="text-sm text-foreground hover:text-primary transition-colors">
                  {tr(i.name)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-border text-center text-xs text-muted-foreground">
        {tr("© 2026 BrajSoul | brajsoul.com | Made with 🙏 in Braj Bhumi 🇮🇳")}
      </div>
    </div>
  </footer>
)};

export default Footer;

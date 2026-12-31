import {useText} from "@/lib/language";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import mathura from "@/assets/mathura-hero.jpg";
import vrindavan from "@/assets/vrindavan-hero.jpg";
import barsana from "@/assets/barsana-hero.jpg";
import nandgaon from "@/assets/nandgaon-hero.jpg";
import gokul from "@/assets/gokul-hero.jpg";

export const towns = [
  { label: "Mathura", name: "मथुरा", image: mathura, to: "/mathura" },
  { label: "Vrindavan", name: "वृंदावन", image: vrindavan, to: "/vrindavan" },
  { label: "Barsana", name: "बरसाना", image: barsana, to: "/barsana" },
  { label: "Nandgaon", name: "नंदगाँव", image: nandgaon, to: "/nandgaon" },
  { label: "Gokul", name: "गोकुल", image: gokul, to: "/gokul" },
];

export default function Destinations() {
  const tr=useText();
  return (
    <section className="towns braj-width" aria-labelledby="towns-title">
      <div className="town-heading">
        <div>
          <p className="eyebrow">{tr("Explore Braj")}</p>
          <h2 id="towns-title">{tr("Five Sacred Towns")}</h2>
        </div>
        <a href="#braj-map"><MapPin size={17}/> {tr("View map")}</a>
      </div>
      <div className="town-grid">
        {towns.map(town => (
          <Link key={town.to} to={town.to} className="town-card">
            <img src={town.image} alt="" loading="lazy" />
            <div><h3>{tr(town.label)}</h3></div>
            <ArrowUpRight aria-hidden="true" size={32}/>
          </Link>
        ))}
      </div>
    </section>
  );
}

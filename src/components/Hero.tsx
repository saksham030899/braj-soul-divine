import {useText} from "@/lib/language";
import { ArrowRight, BookOpen, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import yamuna from "@/assets/yamuna.webp";

export function Petals() {
  const tr=useText();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const target = canvas.current;
    if (!target || !playing) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let active = true;
    async function start() {
      if (!target || motion.matches || !window.WebGL2RenderingContext) return;
      try {
        const { mountPetals } = await import("./petals");
        if (!active || motion.matches) return;
        dispose = mountPetals(target);
        setReady(Boolean(dispose));
      } catch {
        // The image, title and links work independently of WebGL and the optional chunk.
        setReady(false);
      }
    }
    function refresh() {
      dispose?.();
      setReady(false);
      void start();
    }
    void start();
    motion.addEventListener("change", refresh);
    return () => {
      active = false;
      motion.removeEventListener("change", refresh);
      dispose?.();
    };
  }, [playing]);

  return (
    <>
      <canvas ref={canvas} className="petals" hidden={!playing} aria-hidden="true" />
      {ready && (
        <button className="petal-control" onClick={() => setPlaying(!playing)}
          aria-label={tr(playing ? "Pause petals" : "Play petals")}>
          {playing ? <Pause size={15}/> : <Play size={15}/>}
        </button>
      )}
    </>
  );
}

export default function Hero() {
  const tr=useText();
  return (
    <section className="yamuna">
      <img className="yamuna-scene" src={yamuna} alt="A peacock overlooking the Yamuna and temple ghats at sunset" fetchPriority="high" />
      <Petals />
      <div className="braj-width">
        <div className="invocation">{tr("राधे राधे")}</div>
        <h1>{tr("Discover the")}<br/><em>{tr("Soul of Braj")}</em></h1>
        <p>{tr("ब्रज भूमि की अनसुनी कहानियाँ — सिर्फ BrajSoul पर")}</p>
        <div className="hero-actions">
          <Link to="/yatra-planner">{tr("Plan Your Yatra")} <ArrowRight size={18}/></Link>
          <a href="#hidden-stories"><BookOpen size={18}/> {tr("Hidden Stories")}</a>
        </div>
      </div>
    </section>
  );
}

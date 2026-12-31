import {useText} from "@/lib/language";
import { useEffect, useState } from "react";
import { ArrowUpRight, PlayCircle } from "lucide-react";

const channel = "https://www.youtube.com/@brajsoul108";
type Clip = { id: string; title: string };

function parseFeed(xml: string): Clip[] {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  return Array.from(doc.getElementsByTagName("entry")).map(entry => ({
    id: entry.getElementsByTagName("yt:videoId")[0]?.textContent?.trim() ?? "",
    title: entry.getElementsByTagName("title")[0]?.textContent?.trim() ?? "",
  })).filter(item => /^[\w-]{11}$/.test(item.id) && item.title).slice(0, 3);
}

export default function VideoFeed() {
  const tr=useText();
  const [clips, setClips] = useState<Clip[]>([]);
  useEffect(() => {
    if(import.meta.env.MODE==="journey-preview") return;
    const controller = new AbortController();
    fetch("/api/braj-youtube", { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (data?.xml && !controller.signal.aborted) setClips(parseFeed(data.xml));
      })
      .catch(() => { /* The two channel links stay available offline from the feed. */ });
    return () => controller.abort();
  }, []);

  return (
    <section className="py-[60px] px-4 bg-card/50" aria-labelledby="youtube-heading">
      <div className="max-w-6xl mx-auto">
        <h2 id="youtube-heading" className="font-display text-3xl sm:text-4xl text-center text-foreground">
          {tr("Latest from BrajSoul")}
        </h2>
        <p className="mt-3 text-center text-muted-foreground">{tr("YouTube पर देखें ब्रज की कथाएँ और भक्ति प्रसंग")}</p>
        {clips.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {clips.map(({ id, title }) => (
              <a key={id} href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer"
                className="group rounded-xl overflow-hidden border border-border bg-card hover:border-primary focus-visible:ring-2 focus-visible:ring-primary">
                <div className="relative">
                  <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                  <PlayCircle aria-hidden="true" className="absolute bottom-3 left-3 w-10 h-10 text-white bg-black/60 rounded-full" />
                </div>
                <h3 className="p-4 font-display text-lg group-hover:text-primary">{tr(title)}</h3>
              </a>
            ))}
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {["Videos", "Shorts"].map(label => (
            <a key={label} href={channel + "/" + label.toLowerCase()} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 border border-primary text-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary">
              {tr(label)} <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

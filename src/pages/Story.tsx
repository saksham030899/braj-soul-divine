import {useText} from "@/lib/language";
import { Link, useParams, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect } from "react";
import { applySeo } from "@/lib/applySeo";
import brajLane from "@/assets/braj-lane.jpg";
import brajTemple from "@/assets/braj-temple.jpg";
import brajPilgrimage from "@/assets/braj-pilgrimage.jpg";

type Story = {
  slug: string;
  title: string;
  subtitle: string;
  hero: string;
  alt: string;
  location: string;
  date: string;
  excerpt: string;
  sections: { heading: string; body: string[] }[];
  closing: string;
};

const STORIES: Record<string, Story> = {
  "vrindavan-ki-galiyan": {
    slug: "vrindavan-ki-galiyan",
    title: "वृंदावन की गलियाँ — A Walk Through Vrindavan",
    subtitle: "Wander the golden lanes where every stone whispers Krishna's name.",
    hero: brajLane,
    alt: "Narrow Vrindavan temple lane bathed in golden light",
    location: "Vrindavan, Mathura",
    date: "Timeless",
    excerpt:
      "To walk through Vrindavan is to slow down — every turn reveals a courtyard, a kirtan, a glimpse of saffron robes disappearing into a sanctum.",
    sections: [
      {
        heading: "The First Step Into Nidhivan",
        body: [
          "As dawn breaks over the Yamuna, the lanes of Vrindavan begin to hum. The aroma of jasmine garlands mingles with the smoke of fresh incense, and the bells of Banke Bihari echo through narrow stone alleys.",
          "Sadhus in saffron and white walk barefoot, repeating 'Radhe Radhe' to every passerby — a greeting, a prayer, a reminder of who truly resides here.",
        ],
      },
      {
        heading: "Where Every Wall Sings",
        body: [
          "The walls of Vrindavan are painted with murals of Krishna's leelas — the butter thief, the flute player, the divine lover of Radha. Children chase peacocks across rooftops while elderly devotees sit in silent meditation at Kesi Ghat.",
          "It is said that 5,000 temples thrive in this small town. Many are tiny shrines tucked between homes, lit by a single oil lamp, tended by one family for generations.",
        ],
      },
      {
        heading: "The Lanes That Lead Inward",
        body: [
          "Whether you are lost or guided, every lane in Vrindavan eventually opens to a temple. And every temple eventually opens to something within you — a quiet, an ache, a homecoming.",
        ],
      },
    ],
    closing: "Radhe Radhe 🙏",
  },
  "banke-bihari-ka-rahasya": {
    slug: "banke-bihari-ka-rahasya",
    title: "बांके बिहारी का रहस्य — Secrets of Banke Bihari",
    subtitle: "Lit lamps, drifting incense, and the hidden mysteries within the sanctum.",
    hero: brajTemple,
    alt: "Devotional temple interior with lit oil lamps and incense smoke",
    location: "Banke Bihari Mandir, Vrindavan",
    date: "Open all year",
    excerpt:
      "Why is the curtain drawn every few minutes? Why are there no bells? The secrets of Banke Bihari are answers wrapped in love.",
    sections: [
      {
        heading: "The Curtain That Protects Love",
        body: [
          "At Banke Bihari, the priests draw a curtain over the deity every few minutes. The reason is tender — it is believed that Bihariji's glance is so captivating that a devotee who stares too long may simply leave their body, unable to look away.",
          "The curtain, then, is not a barrier. It is mercy.",
        ],
      },
      {
        heading: "No Bells, No Conch",
        body: [
          "Unlike most temples in India, Banke Bihari has no bells and no conch shells. The mandir was discovered by Swami Haridas, the divine musician, and silence is preserved so that Bihariji is never disturbed from his eternal rest.",
          "The only sound permitted is the gentle chant of 'Radhe Radhe' rising from thousands of devotees pressed together in love.",
        ],
      },
      {
        heading: "The Self-Manifested Deity",
        body: [
          "The black-stone idol of Bihariji was not carved — devotees believe Swami Haridas's bhajans summoned Krishna and Radha out of Nidhivan, and they merged into a single form before him. That form is what we see today.",
        ],
      },
    ],
    closing: "Jai Shri Banke Bihari 🙏",
  },
  "84-kos-parikrama": {
    slug: "84-kos-parikrama",
    title: "84 कोस परिक्रमा — The Sacred Walk",
    subtitle: "An aerial journey across the timeless pilgrimage path of Braj.",
    hero: brajPilgrimage,
    alt: "Aerial view of a sacred pilgrimage path through Braj countryside",
    location: "Across Braj — Mathura, Vrindavan, Govardhan, Barsana, Nandgaon",
    date: "Best in winter (Oct–Feb)",
    excerpt:
      "Across 252 km of forests, ponds, hills, and villages — the 84 Kos Parikrama traces every footprint Krishna left in Braj.",
    sections: [
      {
        heading: "Why 84?",
        body: [
          "The number 84 is sacred — it represents the 84 lakh yonis (life forms) the soul travels through. To walk all 84 kos is symbolic of completing the cycle of existence and arriving at Krishna's feet.",
          "The parikrama covers Mathura, Vrindavan, Govardhan, Barsana, Nandgaon, Gokul, and dozens of smaller kunds and groves between them.",
        ],
      },
      {
        heading: "The Path of Leelas",
        body: [
          "Every kos of the trail is tied to a leela. Here Krishna lifted Govardhan. There, Radha first heard his flute. At Seva Kunj, the divine couple still dances at night. At Vansi Vat, the gopis once searched for him through the forest.",
          "Pilgrims walk barefoot, sing kirtans, and stop at ashrams where they are fed and sheltered without cost — a kindness preserved for 500 years.",
        ],
      },
      {
        heading: "What You Carry Home",
        body: [
          "Most who complete the 84 Kos say the same thing: their feet hurt, their hearts cracked open, and Braj refused to leave them. They returned home, but home was no longer the same place.",
        ],
      },
    ],
    closing: "Braj-raj ki jai 🙏",
  },
};

const Story = () => {
  const tr=useText();
  const { slug } = useParams<{ slug: string }>();
  const story = slug ? STORIES[slug] : undefined;

  useEffect(() => {
    if (!story) return;
    applySeo({
      title: `${story.title} | BrajSoul`,
      description: story.excerpt,
      path: `/stories/${story.slug}`,
      image: story.hero,
      type: "article",
    });
  }, [story]);

  if (!story) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="pt-16 pb-20">
        {/* Hero */}
        <div className="relative h-[55vh] min-h-[360px] w-full overflow-hidden">
          <img
            src={story.hero}
            alt={story.alt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/35 to-black/90" />
          <div className="night absolute inset-0 flex items-end">
            <div className="max-w-3xl mx-auto px-4 pb-10 w-full">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 mb-4"
              >
                <ArrowLeft size={16} /> {tr("Back to Home")}
              </Link>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display text-3xl sm:text-5xl text-foreground leading-tight"
              >
                {tr(story.title)}
              </motion.h1>
              <p className="mt-3 text-muted-foreground text-base sm:text-lg max-w-2xl">
                {tr(story.subtitle)}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-primary" /> {tr(story.location)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} className="text-primary" /> {tr(story.date)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="max-w-3xl mx-auto px-4 mt-10">
          <p className="text-lg text-foreground/90 leading-relaxed italic border-l-2 border-primary pl-4">
            {tr(story.excerpt)}
          </p>

          {story.sections.map((sec, i) => (
            <motion.section
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-10"
            >
              <h2 className="font-display text-2xl text-primary mb-3">
                {tr(sec.heading)}
              </h2>
              {sec.body.map((p, j) => (
                <p
                  key={j}
                  className="text-muted-foreground leading-relaxed my-3"
                >
                  {tr(p)}
                </p>
              ))}
            </motion.section>
          ))}

          <div className="mt-14 pt-8 border-t border-border text-center">
            <p className="text-primary/80 italic text-lg">{tr(story.closing)}</p>
            <Link
              to="/"
              className="inline-block mt-5 border border-primary text-primary hover:bg-primary/10 rounded-lg px-5 py-2 transition-all"
            >
              {tr("← Back to BrajSoul")}
            </Link>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default Story;

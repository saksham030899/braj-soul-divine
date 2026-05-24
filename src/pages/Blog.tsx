import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Tag } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { applySeo } from "@/lib/applySeo";
import { routeSeo } from "@/lib/seo";
import barsanaHero from "@/assets/barsana-hero.jpg";
import brajPilgrimage from "@/assets/braj-pilgrimage.jpg";
import heroBg from "@/assets/hero-bg.jpg";

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image_url: string | null;
  tags: string[];
  published_at: string;
};

const blogCardImages: Record<string, string> = {
  "mathura-vrindavan-2-day-itinerary": brajPilgrimage,
  "barsana-lathmar-holi-guide-2026": barsanaHero,
  "best-time-to-visit-braj-bhumi": heroBg,
};

const getCardImage = (post: Post) =>
  blogCardImages[post.slug] || post.cover_image_url || heroBg;

const Blog = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applySeo(routeSeo["/blog"]);

    (async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("id,title,slug,excerpt,cover_image_url,tags,published_at")
        .eq("is_published", true)
        .order("published_at", { ascending: false });
      setPosts((data as Post[]) || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-28 pb-12 px-4 text-center">
        <h1 className="font-display text-4xl sm:text-5xl text-foreground">
          ब्रज <span className="text-primary">कथाएँ</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Stories, itineraries & festival guides from Braj Bhumi 🦚
        </p>
      </section>

      <section className="px-4 pb-20">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <p className="text-center text-muted-foreground">Loading…</p>
          ) : posts.length === 0 ? (
            <p className="text-center text-muted-foreground">No posts yet. Radhe Radhe 🙏</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((p) => (
                <Link
                  key={p.id}
                  to={`/blog/${p.slug}`}
                  className="group bg-card/40 border border-border/50 hover:border-primary/50 rounded-xl overflow-hidden transition-all hover:scale-[1.01]"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-card">
                    <img
                      src={getCardImage(p)}
                      alt={p.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex flex-wrap gap-2 mb-3">
                      {p.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                        >
                          <Tag size={10} /> {t}
                        </span>
                      ))}
                    </div>
                    <h2 className="font-display text-xl text-foreground group-hover:text-primary transition-colors">
                      {p.title}
                    </h2>
                    {p.excerpt && (
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.excerpt}</p>
                    )}
                    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar size={12} />
                      {new Date(p.published_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;

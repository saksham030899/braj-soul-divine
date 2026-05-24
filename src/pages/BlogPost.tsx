import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, ArrowLeft, Tag } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { applySeo } from "@/lib/applySeo";

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  tags: string[];
  published_at: string;
};

// Tiny markdown-ish renderer (headings, bold, lists, paragraphs)
const renderContent = (md: string) => {
  const lines = md.split("\n");
  const blocks: JSX.Element[] = [];
  let list: string[] = [];
  const flushList = () => {
    if (list.length) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="list-disc pl-6 space-y-1 text-muted-foreground my-4">
          {list.map((li, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: inline(li) }} />
          ))}
        </ul>
      );
      list = [];
    }
  };
  const escapeHtml = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const inline = (s: string) =>
    escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground">$1</strong>');

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      flushList();
      blocks.push(
        <h2 key={i} className="font-display text-2xl text-primary mt-8 mb-3">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      flushList();
      blocks.push(
        <h3 key={i} className="font-display text-lg text-foreground mt-6 mb-2">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("- ")) {
      list.push(line.slice(2));
    } else if (line === "") {
      flushList();
    } else {
      flushList();
      blocks.push(
        <p
          key={i}
          className="text-muted-foreground leading-relaxed my-3"
          dangerouslySetInnerHTML={{ __html: inline(line) }}
        />
      );
    }
  });
  flushList();
  return blocks;
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      setPost((data as Post) || null);
      setLoading(false);
    })();
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    applySeo({
      title: `${post.title} | BrajSoul Blog`,
      description: post.excerpt || post.title,
      path: `/blog/${post.slug}`,
      image: post.cover_image_url || undefined,
      type: "article",
    });
  }, [post]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="pt-28 pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 mb-6"
          >
            <ArrowLeft size={16} /> All Posts
          </Link>

          {loading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : !post ? (
            <div className="text-center py-20">
              <h1 className="font-display text-3xl text-foreground mb-2">Post not found</h1>
              <p className="text-muted-foreground">Radhe Radhe 🙏</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                  >
                    <Tag size={10} /> {t}
                  </span>
                ))}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl text-foreground">{post.title}</h1>
              <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar size={14} />
                {new Date(post.published_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </div>

              {post.cover_image_url && (
                <img
                  src={post.cover_image_url}
                  alt={post.title}
                  className="mt-6 w-full rounded-xl border border-border/50"
                />
              )}

              <div className="mt-8">{renderContent(post.content)}</div>

              <div className="mt-12 pt-8 border-t border-border text-center">
                <p className="text-primary/70 italic">Jai Shri Krishna 🙏</p>
                <Link
                  to="/blog"
                  className="inline-block mt-4 border border-primary text-primary hover:bg-primary/10 rounded-lg px-5 py-2 transition-all"
                >
                  ← More Posts
                </Link>
              </div>
            </>
          )}
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogPost;


CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT,
  cover_image_url TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published posts"
  ON public.blog_posts FOR SELECT
  USING (is_published = true);

CREATE POLICY "Admins can view all posts"
  ON public.blog_posts FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert posts"
  ON public.blog_posts FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update posts"
  ON public.blog_posts FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete posts"
  ON public.blog_posts FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_blog_posts_slug ON public.blog_posts(slug);
CREATE INDEX idx_blog_posts_published ON public.blog_posts(is_published, published_at DESC);

INSERT INTO public.blog_posts (title, slug, excerpt, cover_image_url, tags, is_published, content) VALUES
(
  'Mathura Vrindavan 2-Day Itinerary',
  'mathura-vrindavan-2-day-itinerary',
  'Plan a perfect 2-day spiritual journey through Mathura and Vrindavan — temples, aartis, ghats, and prasad spots.',
  'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1200',
  ARRAY['Mathura','Vrindavan','Itinerary'],
  true,
  E'## Day 1 — Mathura\n\nStart your yatra at **Shri Krishna Janmabhoomi** for the morning darshan. Walk to **Dwarkadhish Temple** and enjoy the Yamuna aarti at **Vishram Ghat** by evening.\n\n### Don''t miss\n- Pedha from Brijwasi Mithai Wala\n- Boat ride at Vishram Ghat\n\n## Day 2 — Vrindavan\n\nBegin at **Banke Bihari Temple** early morning. Then visit **Prem Mandir**, **ISKCON**, and **Nidhivan**. End with the magical **Yamuna aarti at Keshi Ghat**.\n\nJai Shri Krishna 🙏'
),
(
  'Barsana Lathmar Holi Guide 2026',
  'barsana-lathmar-holi-guide-2026',
  'Everything you need to know about Lathmar Holi in Barsana — dates, rituals, what to wear, and travel tips.',
  'https://images.unsplash.com/photo-1583317314376-15c3f86264ec?w=1200',
  ARRAY['Barsana','Holi','Festival'],
  true,
  E'## What is Lathmar Holi?\n\nLathmar Holi is the legendary festival of Barsana where women playfully beat men with sticks (laths) — a tradition rooted in the leelas of Radha and Krishna.\n\n## 2026 Dates\n- **Barsana Lathmar Holi:** 27 February 2026\n- **Nandgaon Lathmar Holi:** 28 February 2026\n\n## Tips\n- Reach early — the streets get extremely crowded.\n- Wear old white clothes.\n- Stay hydrated and protect your eyes from colors.\n\nRadhe Radhe 🦚'
),
(
  'Best Time to Visit Braj Bhumi',
  'best-time-to-visit-braj-bhumi',
  'A month-by-month guide to planning your Braj yatra around weather, festivals, and crowd levels.',
  'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1200',
  ARRAY['Travel Tips','Braj','Seasons'],
  true,
  E'## Best Months: October to March\n\nWinter is the ideal time to visit Braj — pleasant weather and major festivals like **Janmashtami** (Aug/Sep), **Govardhan Puja** (Nov), and **Holi** (Mar).\n\n## Avoid\n- **April–June:** Extreme heat (40°C+).\n- **July–September:** Heavy monsoon, but spiritually beautiful for Janmashtami.\n\n## Pro Tip\nPlan around festivals only if you can handle large crowds — otherwise pick a quiet weekday in winter for peaceful darshan.\n\nJai Shri Krishna 🙏'
);

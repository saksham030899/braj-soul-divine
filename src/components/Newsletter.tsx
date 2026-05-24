import { motion } from "framer-motion";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const getErrorMessage = (err: unknown) => (err instanceof Error ? err.message : "कुछ गलत हो गया");

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email });
      if (error) {
        if (error.code === "23505") {
          toast.info("आप पहले से subscribed हैं! 🙏");
        } else {
          throw error;
        }
      }
      setSubmitted(true);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-9 px-4 bg-card/50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-2xl mx-auto text-center"
      >
        <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-3">
          हर सोमवार — ब्रज का एक नया रहस्य आपके inbox में
        </h2>
        <p className="text-muted-foreground mb-5">
          हर सप्ताह ब्रज की नई कथा, यात्रा संकेत और सांस्कृतिक अपडेट।
        </p>
        {submitted ? (
          <p className="text-primary font-medium">🙏 Thank you! You're now part of the Braj family.</p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-lg hover:brightness-110 transition-all disabled:opacity-50"
            >
              {loading ? "..." : "Subscribe"}
            </button>
          </form>
        )}
      </motion.div>
    </section>
  );
};

export default Newsletter;

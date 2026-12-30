import {useText} from "@/lib/language";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const address = z.string().trim().toLowerCase().max(254).email()
  .regex(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/);

export function SignupForm() {
  const tr=useText();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const pending = useRef(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pending.current) return;
    const parsed = address.safeParse(email);
    if (!parsed.success) {
      setError("कृपया सही ईमेल लिखें। Enter a valid email.");
      return;
    }
    setError("");
    pending.current = true;
    setLoading(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const { error } = await supabase.from("newsletter_subscribers")
        .insert({ email: parsed.data }).abortSignal(controller.signal);
      if (error && error.code !== "23505") throw error;
      setSubmitted(true);
    } catch {
      setError("सदस्यता की पुष्टि नहीं हुई। Please try again.");
    } finally {
      window.clearTimeout(timeout);
      pending.current = false;
      setLoading(false);
    }
  };

  if (submitted) return <p role="status" className="text-primary">🙏 धन्यवाद! आपका अनुरोध मिल गया है।</p>;
  return (
    <>
      <form noValidate aria-busy={loading}
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
      >
        <input
          type="email"
          required disabled={loading} autoComplete="email" aria-label="Newsletter email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }}
          placeholder="your@email.com"
          className="min-w-0 flex-1 px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-lg hover:brightness-110 transition-all disabled:opacity-50"
        >
          {tr(loading ? "Saving…" : "Subscribe")}
        </button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{tr(error)}</p>}
      <p className="mt-3 text-xs text-muted-foreground">{tr("Subscribe करने पर हम ब्रज की खबरों के लिए आपका ईमेल सेव करेंगे।")} <a className="underline" href="/trust">{tr("Privacy")}</a></p>
    </>
  );
}

const Newsletter = () => {
  const tr=useText();
  return (
    <section className="py-9 px-4 bg-card/50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-2xl mx-auto text-center"
      >
        <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-3">
          {tr("ब्रज की कथाएँ आपके inbox में")}
        </h2>
        <p className="text-muted-foreground mb-5">
          {tr("ब्रज की नई कथा, यात्रा संकेत और सांस्कृतिक अपडेट।")}
        </p>
        <SignupForm />
      </motion.div>
    </section>
  );
};

export default Newsletter;

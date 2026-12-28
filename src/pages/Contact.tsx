import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useState, useRef } from "react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const subjects = ["Suggest a Temple", "Report an Error", "Partnership", "General Query"];

const Contact = () => {
  const tour = new URLSearchParams(useLocation().search).get("tour")?.trim().slice(0,200);
  const [form, setForm] = useState({ name: "", email: "", subject: tour ? "General Query" : "", message: tour ? "Please share availability and details for " + tour + "." : "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending.current) return;
    setFailed(false);
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Valid email required";
    if (!subjects.includes(form.subject)) errs.subject = "Please select a subject";
    if (form.message.trim().length < 5) errs.message = "Message too short";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    pending.current = true;
    setBusy(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const { error } = await supabase.from("contact_messages").insert({
        name: form.name.trim(), email: form.email.trim(),
        subject: form.subject, message: form.message.trim(),
      }).abortSignal(controller.signal);
      if (error) throw error;
      toast.success("🙏 आपका संदेश मिल गया है। Message received.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setFailed(true);
    } finally {
      window.clearTimeout(timeout);
      pending.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-24 pb-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <section className="text-center py-10">
          <h1 className="font-display text-4xl sm:text-5xl text-primary font-bold">संपर्क करें / Contact Us</h1>
          <p className="mt-3 text-muted-foreground">We'd love to hear from you 🙏</p>
        </section>

        <form noValidate aria-busy={busy} onSubmit={submit} className="max-w-[560px] mx-auto bg-card border border-border rounded-lg p-6 space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" disabled={busy} maxLength={100} aria-invalid={!!errors.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
            {errors.name && <p role="alert" className="text-xs text-destructive mt-1">{errors.name}</p>}
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" disabled={busy} maxLength={254} aria-invalid={!!errors.email} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" />
            {errors.email && <p role="alert" className="text-xs text-destructive mt-1">{errors.email}</p>}
          </div>
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Select disabled={busy} value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
              <SelectTrigger id="subject" className="mt-1"><SelectValue placeholder="Select a subject" /></SelectTrigger>
              <SelectContent>
                {subjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.subject && <p role="alert" className="text-xs text-destructive mt-1">{errors.subject}</p>}
          </div>
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" disabled={busy} maxLength={3000} aria-invalid={!!errors.message} rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1" />
            {errors.message && <p role="alert" className="text-xs text-destructive mt-1">{errors.message}</p>}
          </div>
          <p className="text-sm text-muted-foreground">हम आपके नाम, ईमेल और संदेश को आपकी पूछताछ का जवाब देने के लिए सेव करते हैं। <a className="underline" href="/trust">Privacy</a></p>
          {failed && <p role="alert" className="text-destructive">संदेश सेव होने की पुष्टि नहीं हुई। आपकी जानकारी फ़ॉर्म में है। कृपया फिर कोशिश करें।</p>}
          <Button disabled={busy} type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            {busy ? "भेज रहे हैं…" : "🙏 संदेश भेजें / Send Message"}
          </Button>
        </form>

        <div className="mt-10 text-center space-y-2 text-muted-foreground">
          <a href="https://www.instagram.com/brajsoul108/" className="block hover:text-primary transition-colors">📸 @brajsoul108</a>
          <a href="https://www.youtube.com/@BrajSoul108" className="block hover:text-primary transition-colors">▶️ BrajSoul</a>
          <a href="https://www.brajsoul.com" className="block hover:text-primary transition-colors">🌐 brajsoul.com</a>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;

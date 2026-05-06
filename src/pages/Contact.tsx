import { useState } from "react";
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
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Valid email required";
    if (!form.subject) errs.subject = "Please select a subject";
    if (form.message.trim().length < 5) errs.message = "Message too short";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    toast.success("🙏 Jai Shri Krishna! Message received.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-24 pb-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <section className="text-center py-10">
          <h1 className="font-display text-4xl sm:text-5xl text-primary font-bold">संपर्क करें / Contact Us</h1>
          <p className="mt-3 text-muted-foreground">We'd love to hear from you 🙏</p>
        </section>

        <form onSubmit={submit} className="max-w-[560px] mx-auto bg-card border border-border rounded-lg p-6 space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
            {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" />
            {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
          </div>
          <div>
            <Label>Subject</Label>
            <Select value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Select a subject" /></SelectTrigger>
              <SelectContent>
                {subjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.subject && <p className="text-xs text-destructive mt-1">{errors.subject}</p>}
          </div>
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1" />
            {errors.message && <p className="text-xs text-destructive mt-1">{errors.message}</p>}
          </div>
          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            🙏 संदेश भेजें / Send Message
          </Button>
        </form>

        <div className="mt-10 text-center space-y-2 text-muted-foreground">
          <a href="https://instagram.com/brajsoul.in" className="block hover:text-primary transition-colors">📸 @brajsoul.in</a>
          <a href="#" className="block hover:text-primary transition-colors">▶️ BrajSoul</a>
          <a href="https://brajsoul.com" className="block hover:text-primary transition-colors">🌐 brajsoul.com</a>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;

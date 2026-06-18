import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Shield, Lock, Database, Mail, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { applySeo } from "@/lib/applySeo";

const Section = ({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Shield;
  title: string;
  children: React.ReactNode;
}) => (
  <section className="rounded-2xl border border-primary/20 bg-card/60 p-6 backdrop-blur">
    <div className="flex items-center gap-3 mb-3">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Icon size={18} />
      </span>
      <h2 className="font-display text-xl text-primary">{title}</h2>
    </div>
    <div className="text-sm text-foreground/85 leading-relaxed space-y-3">{children}</div>
  </section>
);

const Trust = () => {
  useEffect(() => {
    applySeo({
      title: "Trust & Privacy — BrajSoul",
      description:
        "How BrajSoul handles your account, data, and privacy. App-owned page maintained by the BrajSoul team.",
    });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft size={16} /> Back to BrajSoul
        </Link>

        <header className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl text-primary mb-2">
            Trust & Privacy 🙏
          </h1>
          <p className="text-muted-foreground text-sm">
            This page is maintained by the BrajSoul team to answer common security and privacy
            questions about the BrajSoul app. It describes app-visible controls and current
            practices — it is not an independent certification or audit.
          </p>
        </header>

        <div className="grid gap-5">
          <Section icon={Shield} title="Shared Responsibility">
            <p>
              BrajSoul is built on the Lovable Cloud platform. The platform provides managed
              hosting, authentication, and database infrastructure. The BrajSoul team is
              responsible for the application code, content, and how user data is used inside
              the app. You, as a visitor, are responsible for keeping your account credentials
              private.
            </p>
          </Section>

          <Section icon={Lock} title="Accounts & Authentication">
            <p>
              Accounts are protected by email and password sign-in. Passwords are never stored
              by the BrajSoul app directly — authentication is handled by the managed Lovable
              Cloud auth service. You can log in or register from the Login page.
            </p>
            <p>
              Some features — like asking the Natwar chatbot — require you to be logged in. Guest
              visitors can browse public content (dham pages, stories, blog) without an account.
            </p>
          </Section>

          <Section icon={Database} title="Data We Collect">
            <p>
              When you create an account we store the information you provide (such as your email
              and any profile details you choose to share). If you use the Yatra Planner or chat
              with Natwar, the questions and preferences you send are processed so we can return
              a response.
            </p>
            <p>
              We do not sell personal data. Static contact details and social links shown on the
              site (YouTube, Instagram, contact page) are public information about BrajSoul, not
              about visitors.
            </p>
          </Section>

          <Section icon={Shield} title="Third-Party Services">
            <p>
              BrajSoul uses the Lovable Cloud platform for hosting, database, authentication, and
              edge functions. The Natwar chatbot is powered by an AI model accessed through the
              Lovable AI gateway. These providers process requests on our behalf to deliver app
              functionality.
            </p>
          </Section>

          <Section icon={Mail} title="Contact & Requests">
            <p>
              For privacy questions, account deletion requests, or to report a security concern,
              please reach out through the{" "}
              <Link to="/contact" className="text-primary underline-offset-4 hover:underline">
                Contact page
              </Link>
              . We aim to respond to legitimate requests as quickly as we can.
            </p>
          </Section>

          <p className="text-xs text-muted-foreground text-center pt-2">
            This page is editable app content maintained by BrajSoul. It does not constitute legal
            advice, a warranty, or an independent certification.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Trust;

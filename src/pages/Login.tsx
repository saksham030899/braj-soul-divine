import {useText,translate} from "@/lib/language";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Check, Mail, Lock, User, Sparkles } from "lucide-react";
import { toast } from "sonner";
import PasswordReset from "@/components/PasswordReset";
import { startGoogleSignIn, loginUrl } from "@/lib/authReturn";
import Navbar from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import loginBg from "@/assets/login-bg.jpg";

type LoginForm = {
  name: string;
  email: string;
  password: string;
  confirm: string;
};

const getErrorMessage = (err: unknown) => (err instanceof Error ? err.message : "कुछ गलत हो गया");

const Login = () => {
  const tr=useText();
  const notice=tr("Preview only. Use fictional details. Sign-in, emails and account changes are disabled.");
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [newsletter, setNewsletter] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [forgot, setForgot] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<LoginForm>({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [welcome, setWelcome] = useState<{ open: boolean; name: string; mode: "login" | "register" }>({
    open: false,
    name: "",
    mode: "login",
  });

  const busy = submitting || googlePending;
  if (user && !submitting && !welcome.open) return <Navigate to="/" replace />;

  const googleSignIn = async () => {
    if (busy) return;
    if(import.meta.env.MODE==="journey-preview")return toast.info(notice);
    setGooglePending(true);
    try {
      if (!(await startGoogleSignIn())) toast.error(translate("Google साइन-इन अभी उपलब्ध नहीं है। कृपया ईमेल से लॉगिन करें।"));
    } catch {
      toast.error(translate("Google से संपर्क नहीं हुआ। फिर कोशिश करें या ईमेल से लॉगिन करें।"));
    } finally {
      setGooglePending(false);
    }
  };

  const set = (k: keyof LoginForm, v: string) => {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = "कृपया सही ईमेल दर्ज करें";
    if (form.password.length < 8)
      e.password = "पासवर्ड कम से कम 8 अक्षर का होना चाहिए";
    if (mode === "register") {
      if (!form.name.trim()) e.name = "कृपया अपना नाम दर्ज करें";
      if (form.password !== form.confirm)
        e.confirm = "पासवर्ड मेल नहीं खाता";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (busy || !validate()) return;
    if(import.meta.env.MODE==="journey-preview")return toast.info(notice);
    setSubmitting(true);

    try {
      if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: form.email.trim(),
          password: form.password,
        });
        if (error) throw error;
        const displayName =
          (data.user?.user_metadata as Record<string, unknown> | undefined)?.full_name?.toString() ||
          data.user?.email?.split("@")[0] ||
          "Bhakt";
        setWelcome({ open: true, name: displayName, mode: "login" });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            emailRedirectTo: loginUrl(),
            data: {
              full_name: form.name,
              newsletter_opt_in: newsletter,
            },
          },
        });
        if (error) throw error;
        setWelcome({ open: true, name: form.name || "Bhakt", mode: data?.session ? "login" : "register" });
      }
    } catch (err) {
      const message=getErrorMessage(err);
      const known=["Invalid credentials","Invalid login credentials","User already registered","Email not confirmed"];
      toast.error(tr(known.includes(message)?message:"कुछ गलत हो गया"));
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full bg-background border border-border rounded-lg px-4 py-3 pl-11 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex min-h-screen pt-16">
        {/* Left — cinematic panel */}
        <div className="night hidden lg:flex lg:w-1/2 relative overflow-hidden">
          <img
            src={loginBg}
            alt={tr("Braj temple at twilight")}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-background/70" />
          <div className="relative z-10 flex flex-col justify-between p-12 w-full">
            <Link to="/" className="font-display text-2xl text-primary font-bold">
              BrajSoul
            </Link>
            <div className="space-y-6">
              <h2 className="font-display text-4xl xl:text-5xl text-foreground leading-tight">
                {tr("ब्रज भूमि की यात्रा शुरू करें 🙏")}
              </h2>
              <p className="text-muted-foreground text-lg max-w-md">
                {tr("Save your yatra plans, follow hidden stories, join the Braj community")}
              </p>
              <ul className="space-y-3 text-foreground/90">
                {[
                  "Save & download your Yatra itineraries",
                  "Get weekly Braj Rahasya in your inbox",
                  "Join 2.4 lakh Braj Bhakts",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3">
                    <Check className="text-primary shrink-0" size={18} />
                    <span>{tr(t)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div />
          </div>
        </div>

        {/* Right — form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            {import.meta.env.MODE==="journey-preview" && <aside className="mb-4 p-4 border rounded-xl text-sm bg-card">{notice}<Link className="block mt-2 underline text-primary" to="/admin">{tr("View sample admin panel")}</Link></aside>}
            {/* Mobile-only hero */}
            <div className="lg:hidden mb-8 text-center space-y-3">
              <h2 className="font-display text-2xl text-foreground">
                {tr("ब्रज भूमि की यात्रा शुरू करें 🙏")}
              </h2>
              <p className="text-muted-foreground text-sm">
                {tr("Save your yatra plans, follow hidden stories, join the Braj community")}
              </p>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-foreground/80">
                {["Yatra itineraries", "Weekly Rahasya", "2.4L Bhakts"].map((t) => (
                  <span key={t} className="flex items-center gap-1">
                    <Check className="text-primary" size={14} />
                    {tr(t)}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-card rounded-xl p-8 border border-border">
              {forgot ? (
                <PasswordReset initialEmail={form.email} onBack={() => setForgot(false)} />
              ) : <>
              {/* Tabs */}
              <div className="flex border-b border-border mb-8">
                {(["login", "register"] as const).map((m) => (
                  <button
                    key={m}
                    disabled={busy}
                    onClick={() => { setMode(m); setErrors({}); setShowPassword(false); setShowConfirm(false); }}
                    className={`flex-1 pb-3 text-sm font-medium transition-colors border-b-2 ${
                      mode === m
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tr(m === "login" ? "लॉगिन करें" : "नया अकाउंट")}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.form
                  key={mode}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  noValidate autoComplete={import.meta.env.MODE==="journey-preview"?"off":undefined} onSubmit={submit}
                  className="space-y-5"
                >
                  {mode === "register" && (
                    <div>
                      <div className="relative">
                        <User className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                        <input
                          className={inputCls}
                          aria-label={tr("Full Name")} placeholder={tr("Full Name")}
                          value={form.name}
                          onChange={(e) => set("name", e.target.value)}
                        />
                      </div>
                      {errors.name && <p className="text-destructive text-xs mt-1">{tr(errors.name)}</p>}
                    </div>
                  )}

                  <div>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                      <input
                        className={inputCls}
                        type="email"
                        aria-label={tr("Email address")} placeholder={tr("Email address")}
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                      />
                    </div>
                    {errors.email && <p className="text-destructive text-xs mt-1">{tr(errors.email)}</p>}
                  </div>

                  <div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                      <input
                        className={inputCls}
                        type={showPassword ? "text" : "password"}
                        aria-label={tr("Password")} placeholder={tr("Password")}
                        value={form.password}
                        onChange={(e) => set("password", e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={tr(showPassword?"Hide password":"Show password")} onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {errors.password && <p className="text-destructive text-xs mt-1">{tr(errors.password)}</p>}
                  </div>

                  {mode === "register" && (
                    <div>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3.5 text-muted-foreground" size={18} />
                        <input
                          className={inputCls}
                          type={showConfirm ? "text" : "password"}
                          aria-label={tr("Confirm Password")} placeholder={tr("Confirm Password")}
                          value={form.confirm}
                          onChange={(e) => set("confirm", e.target.value)}
                        />
                        <button
                          type="button"
                          aria-label={tr(showConfirm?"Hide confirmation":"Show confirmation")} onClick={() => setShowConfirm(!showConfirm)}
                          className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground"
                        >
                          {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {errors.confirm && <p className="text-destructive text-xs mt-1">{tr(errors.confirm)}</p>}
                    </div>
                  )}

                  {mode === "login" && (
                    <div className="text-right">
                      <button type="button" disabled={busy} className="text-primary text-xs hover:underline"
                        onClick={() => {
                          setForm(p => ({ ...p, password: "", confirm: "" }));
                          setShowPassword(false);
                          setShowConfirm(false);
                          setErrors({});
                          setForgot(true);
                        }}>
                        {tr("पासवर्ड भूल गए?")}
                      </button>
                    </div>
                  )}

                  {mode === "register" && (
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newsletter}
                        onChange={(e) => setNewsletter(e.target.checked)}
                        className="mt-1 accent-primary"
                      />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        {tr("मैं BrajSoul की साप्ताहिक Braj Rahasya newsletter लेना चाहता/चाहती हूँ ✓")}
                      </span>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full bg-primary text-primary-foreground font-medium py-3 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {tr(submitting
                      ? "कृपया प्रतीक्षा करें..."
                      : mode === "login"
                        ? "ब्रज यात्रा शुरू करें →"
                        : "BrajSoul परिवार में जुड़ें →")}
                  </button>

                  <div className="flex items-center gap-4 text-muted-foreground text-xs">
                    <span className="flex-1 h-px bg-border" />
                    {tr("— या —")}
                    <span className="flex-1 h-px bg-border" />
                  </div>

                  <button
                    type="button"
                    onClick={googleSignIn}
                    disabled={busy}
                    className="w-full flex items-center justify-center gap-3 bg-background border border-border text-foreground py-3 rounded-lg hover:bg-muted transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    {tr(googlePending ? "Google से जुड़ रहे हैं…" : "Google से जारी रखें")}
                  </button>
                </motion.form>
              </AnimatePresence>
              </>}
            </div>
          </div>
        </div>
      </div>

      {/* Welcome modal */}
      <Dialog
        open={welcome.open}
        onOpenChange={(open) => {
          if (!open) {
            const wasLogin = welcome.mode === "login";
            setWelcome((p) => ({ ...p, open: false }));
            if (wasLogin) navigate("/", { replace: true });
          }
        }}
      >
        <DialogContent className="sm:max-w-md bg-card border-border text-center">
          <DialogHeader className="items-center space-y-4">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", duration: 0.6 }}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg mx-auto"
            >
              <Sparkles className="text-primary-foreground" size={28} />
            </motion.div>
            <DialogTitle className="font-display text-3xl text-foreground">
              {tr(welcome.mode === "login" ? "राधे राधे! 🙏" : "जय श्री कृष्ण! 🙏")}
            </DialogTitle>
            <DialogDescription className="text-base text-muted-foreground leading-relaxed">
              {welcome.mode === "login" ? (
                <>
                  {tr("स्वागत है,")} <span className="text-primary font-medium">{welcome.name}</span>!
                  <br />
                  {tr("BrajSoul की दिव्य यात्रा में आपका पुनः स्वागत है ✨")}
                </>
              ) : (
                <>
                  <span className="text-primary font-medium">{welcome.name}</span>{tr(", BrajSoul परिवार में आपका हार्दिक स्वागत है!")}
                  <br />
                  {tr("कृपया अपना ईमेल verify करें और यात्रा शुरू करें ✨")}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center">
            <button
              onClick={() => {
                const wasLogin = welcome.mode === "login";
                setWelcome((p) => ({ ...p, open: false }));
                if (wasLogin) navigate("/", { replace: true });
              }}
              className="w-full sm:w-auto bg-primary text-primary-foreground font-medium px-8 py-3 rounded-lg hover:bg-primary/90 transition-colors"
            >
              {tr(welcome.mode === "login" ? "ब्रज यात्रा शुरू करें →" : "ठीक है")}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;

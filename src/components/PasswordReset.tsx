import {useText} from "@/lib/language";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { loginUrl } from "@/lib/authReturn";

type Props = {
  initialEmail?: string;
  recoveryUserId?: string;
  expired?: boolean;
  onBack: () => void;
};

const field = "mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 focus:ring-1 focus:ring-primary";
const action = "w-full rounded-lg bg-primary py-3 font-medium text-primary-foreground disabled:opacity-50";

export default function PasswordReset({ initialEmail = "", recoveryUserId, expired, onBack }: Props) {
  const tr=useText();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [target, setTarget] = useState(recoveryUserId);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(expired ? "लिंक अमान्य है या उसकी अवधि समाप्त हो गई है। नया लिंक मँगाएँ।" : "");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!target && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("कृपया सही ईमेल दर्ज करें।");
    if (target && password.length < 8) return setError("पासवर्ड कम से कम 8 अक्षर का होना चाहिए।");
    if (target && password !== confirm) return setError("पासवर्ड मेल नहीं खाते।");
    if(import.meta.env.MODE==="journey-preview")return setError("Preview only. Use fictional details. Sign-in, emails and account changes are disabled.");
    setBusy(true);
    setError("");
    try {
      if (!target) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: loginUrl() });
        if (error) throw error;
      } else {
        // A different account may have signed in from another tab.
        const { data, error } = await supabase.auth.getSession();
        if (error || data.session?.user.id !== target) {
          setTarget(undefined);
          setPassword("");
          setConfirm("");
          setError("सेशन बदल गया है। कृपया नया लिंक मँगाएँ।");
          return;
        }
        const result = await supabase.auth.updateUser({ password });
        if (result.error) throw result.error;
        setPassword("");
        setConfirm("");
      }
      setDone(true);
    } catch {
      setError(target
        ? "पासवर्ड नहीं बदला। कोई दूसरा पासवर्ड डालें या नया लिंक मँगाएँ।"
        : "लिंक भेजने में समस्या हुई। थोड़ी देर बाद फिर कोशिश करें।");
    } finally {
      setBusy(false);
    }
  };

  if (done) return (
    <div className="space-y-5 text-center">
      <p role="status">{tr(target
        ? "आपका पासवर्ड बदल गया है।"
        : "अगर इस ईमेल से अकाउंट है, तो आपको रीसेट लिंक मिलेगा। स्पैम फ़ोल्डर भी देखें।")}</p>
      <button className={action} type="button" onClick={onBack}>{tr(target ? "आगे बढ़ें" : "लॉगिन पर लौटें")}</button>
    </div>
  );

  return (
    <form className="space-y-5" onSubmit={submit} noValidate>
      <h1 className="text-xl font-semibold">{tr(target ? "नया पासवर्ड बनाएँ" : "पासवर्ड रीसेट करें")}</h1>
      {target ? (
        <>
          <label className="block">{tr("नया पासवर्ड (कम से कम 8 अक्षर)")}
            <input className={field} type="password" autoComplete="new-password" value={password}
              onChange={e => setPassword(e.target.value)} required />
          </label>
          <label className="block">{tr("नया पासवर्ड दोबारा डालें")}
            <input className={field} type="password" autoComplete="new-password" value={confirm}
              onChange={e => setConfirm(e.target.value)} required />
          </label>
        </>
      ) : (
        <label className="block">{tr("अकाउंट का ईमेल")}
          <input className={field} type="email" autoComplete="email" value={email}
            onChange={e => setEmail(e.target.value)} required />
        </label>
      )}
      {error && <p className="text-sm text-destructive" role="alert">{tr(error)}</p>}
      <button type="submit" disabled={busy} className={action}>
        {tr(busy ? "कृपया प्रतीक्षा करें…" : target ? "पासवर्ड बदलें" : "रीसेट लिंक भेजें")}
      </button>
      {!target && <button type="button" disabled={busy} onClick={onBack} className="w-full text-primary hover:underline">{tr("लॉगिन पर लौटें")}</button>}
      {target && error && <button type="button" disabled={busy} className="w-full text-primary" onClick={() => {
        setTarget(undefined);
        setPassword("");
        setConfirm("");
        setError("");
      }}>{tr("नया लिंक मँगाएँ")}</button>}
    </form>
  );
}

import { takeAuthLanding } from "./authLanding";
import { withTimeout } from "./withTimeout";
import { supabase } from "@/integrations/supabase/client";

export const loginUrl = () => new URL("/login", window.location.origin).href;

export type AuthReturn =
  | { kind: "recovery"; userId: string }
  | { kind: "expired" | "failed" | "signed-in" };

// The browser client uses implicit redirects. Listen before React mounts:
// INITIAL_SESSION can precede PASSWORD_RECOVERY, even with a prior login.
export function readAuthReturn(url: URL): Promise<AuthReturn> | null {
  const hash = new URLSearchParams(url.hash.slice(1));
  const field = (name: string) => hash.get(name) ?? url.searchParams.get(name);
  const recovery = field("type") === "recovery";
  const expired = { kind: "expired" } as const;
  if (field("error") || field("error_code") || field("error_description")) {
    return Promise.resolve(recovery || field("error_code") === "otp_expired" ? expired : { kind: "failed" });
  }
  if (!hash.has("access_token") && !recovery) return null;
  if (!recovery) {
    return supabase.auth.initialize().then(({ error }) =>
      error ? { kind: "failed" } as const : { kind: "signed-in" } as const
    ).catch(() => ({ kind: "failed" } as const));
  }
  if (!hash.get("access_token") || !hash.get("refresh_token")) return Promise.resolve(expired);

  return new Promise<AuthReturn>((resolve) => {
    const timeout = window.setTimeout(() => finish(expired), 20000);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session?.access_token === hash.get("access_token") && session?.user.id) {
        finish({ kind: "recovery", userId: session.user.id });
      }
    });
    function finish(result: AuthReturn) {
      window.clearTimeout(timeout);
      subscription.unsubscribe();
      resolve(result);
    }
    supabase.auth.initialize().then(({ error }) => {
      if (error) finish(expired);
    }).catch(() => finish(expired));
  });
}

// OAuth normally navigates away even if Google is disabled. Check first
// so the visitor can still use email on the same page.
export async function startGoogleSignIn() {
  const settings = await withTimeout(10000, async signal => {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
      signal,
    });
    if (!response.ok) throw new Error("Auth settings unavailable");
    return response.json();
  });
  if (settings.external?.google !== true) return false;

  // The managed provider holds its credentials at Lovable, not Supabase.
  const { lovable } = await import("@/integrations/lovable");
  const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: loginUrl() });
  if (result.error) throw result.error;
  if (!result.redirected) {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session) throw new Error("Google session unavailable");
  }
  return true;
}

// Start listening as soon as the client module is loaded, before importing the app.
export const initialAuthReturn = readAuthReturn(takeAuthLanding());

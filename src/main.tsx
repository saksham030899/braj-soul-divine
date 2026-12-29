import { initialAuthReturn as callback } from "./lib/authReturn";
import "@fontsource-variable/dm-sans";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/cormorant-garamond/latin-700.css";
import "@fontsource/tiro-devanagari-hindi/devanagari-400.css";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import PasswordReset from "./components/PasswordReset";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

if (!callback) {
  root.render(<App />);
} else {
  root.render(<p role="status" className="p-10 text-center">लिंक जाँचा जा रहा है…</p>);
  callback.then(result => {
    // Remove credentials and provider messages before mounting the router.
    window.history.replaceState(null, "", "/login");
    if (result.kind === "signed-in") {
      root.render(<App />);
      return;
    }
    root.render(
      <main className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
        <section className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-7">
          <p className="font-display text-3xl text-primary">BrajSoul</p>
          {result.kind === "failed" ? (
            <>
              <p role="alert">साइन-इन पूरा नहीं हुआ। फिर कोशिश करें या ईमेल से लॉगिन करें।</p>
              <a href="/login" className="block text-primary underline">लॉगिन पर लौटें</a>
            </>
          ) : (
            <PasswordReset
              recoveryUserId={result.kind === "recovery" ? result.userId : undefined}
              expired={result.kind === "expired"}
              onBack={() => window.location.replace(result.kind === "recovery" ? "/" : "/login")}
            />
          )}
        </section>
      </main>
    );
  });
}

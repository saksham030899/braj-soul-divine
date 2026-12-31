import {useText} from "@/lib/language";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type Msg = { role: "user" | "assistant"; content: string; suggestions?: string[] };

const WELCOME: Msg = {
  role: "assistant",
  content:
    "Jai Shri Krishna! 🙏 Main Natwar hoon — aapka Braj yatra guide. Mathura, Vrindavan, Barsana aur Braj se related sawaal pooch sakte hain. 🦚",
  suggestions: ["Vrindavan temples?", "Mathura darshan plan?", "Barsana Holi?", "Yatra Plan 🗺️"],
};

const INITIAL_QUICK_REPLIES = [
  "Vrindavan temples?",
  "Mathura darshan plan?",
  "Barsana Holi?",
  "Yatra Plan 🗺️",
];

const FALLBACK = "Natwar abhi setup ho raha hai — jald aayega! 🙏";

export default function BrajBot() {
  const tr=useText();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(() => {
    if (typeof window === "undefined") return [WELCOME];
    try {
      const raw = sessionStorage.getItem("brajbot:msgs");
      return raw ? (JSON.parse(raw) as Msg[]) : [WELCOME];
    } catch {
      return [WELCOME];
    }
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sessionStorage.setItem("brajbot:msgs", JSON.stringify(messages));
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const restart = () => {
    if (loading) return;
    setMessages([WELCOME]);
    setInput("");
    sessionStorage.removeItem("brajbot:msgs");
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);

    if (!user) {
      setMessages([
        ...next,
        { role: "assistant", content: "Kripya pehle Login/Register kijiye 🙏" },
      ]);
      setLoading(false);
      return;
    }

    try {
      const conversationHistory = messages
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));
      const { data, error } = await supabase.functions.invoke("natwar-chat", {
        body: { message: content, conversationHistory },
      });
      const reply = !error && data?.reply ? String(data.reply) : FALLBACK;
      const suggestions = Array.isArray(data?.suggestions)
        ? (data.suggestions as unknown[]).filter((s): s is string => typeof s === "string").slice(0, 3)
        : [];
      setMessages([...next, { role: "assistant", content: reply, suggestions }]);
    } catch {
      setMessages([...next, { role: "assistant", content: FALLBACK }]);
    } finally {
      setLoading(false);
    }
  };

  const lastAssistantIdx = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return i;
    }
    return -1;
  })();
  const lastSuggestions =
    !loading && lastAssistantIdx >= 0 ? messages[lastAssistantIdx].suggestions ?? [] : [];
  const showInitialQuickReplies = messages.length <= 1 && lastSuggestions.length === 0 && !loading;

  return (
    <>
      {/* Floating button */}
      <div className="fixed bottom-5 right-5 z-50 group">
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-card border border-[#126158]/40 text-primary px-3 py-1.5 text-xs font-body opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
          {tr("Natwar — Yatra Guide 🙏")}
        </span>
        <button
          aria-label={tr("Open BrajBot chat")}
          onClick={() => setOpen((v) => !v)}
          className="relative h-14 w-14 rounded-full flex items-center justify-center text-white text-2xl shadow-xl transition-transform hover:scale-105"
          style={{ backgroundColor: "#12534b", border: "2px solid #fff9eb" }}
        >
          <MessageCircle size={26} aria-hidden="true" />
        </button>
      </div>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed z-50 flex flex-col overflow-hidden shadow-2xl
              inset-0 sm:inset-auto sm:bottom-24 sm:right-5
              sm:w-[360px] sm:h-[480px] sm:rounded-2xl
              border border-[#126158]"
            style={{ backgroundColor: "#fffdf7" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#126158]/40">
              <div>
                <h3 className="font-display text-primary text-lg leading-none">{tr("🦚 Natwar")}</h3>
                <p className="text-[11px] text-muted-foreground mt-1 font-body">{tr("Aapka Braj Yatra Guide")}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={restart}
                  disabled={loading}
                  aria-label={tr("Restart chat")}
                  title="Restart chat"
                  className="text-muted-foreground hover:text-primary transition-colors p-1 disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  aria-label={tr("Close chat")}
                  className="text-muted-foreground hover:text-primary transition-colors p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-xl px-3 py-2 text-sm font-body whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#126158] text-white rounded-br-sm"
                        : "bg-background text-foreground border border-[#126158]/20 rounded-bl-sm"
                    }`}
                  >
                    {m.role==="user"?m.content:tr(m.content)}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-background border border-[#126158]/20 rounded-xl rounded-bl-sm px-3 py-2 flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {showInitialQuickReplies && (
                <div className="pt-2 grid grid-cols-2 gap-2">
                  {INITIAL_QUICK_REPLIES.map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="text-xs font-body text-left rounded-lg border border-[#126158]/30 hover:border-[#126158] hover:bg-[#126158]/10 px-2 py-2 transition-colors text-foreground"
                    >
                      {tr(q)}
                    </button>
                  ))}
                </div>
              )}

              {!showInitialQuickReplies && lastSuggestions.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {lastSuggestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="text-xs font-body rounded-full border border-[#126158]/30 hover:border-[#126158] hover:bg-[#126158]/10 px-3 py-1.5 transition-colors text-foreground"
                    >
                      {tr(q)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 p-3 border-t border-[#126158]/40"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={tr("Apna sawaal poochein... 🙏")}
                className="flex-1 bg-background border border-[#126158]/30 focus:border-[#126158] outline-none rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground font-body"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label={tr("Send")}
                className="h-10 w-10 flex items-center justify-center rounded-lg text-white disabled:opacity-50 transition-opacity"
                style={{ backgroundColor: "#126158" }}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {/* Quick reply chips below input */}
            <div className="flex flex-wrap gap-2 px-3 pb-3 border-t border-[#126158]/20 pt-2">
              {INITIAL_QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    if (q === "Yatra Plan 🗺️") {
                      navigate("/yatra-plan");
                      setOpen(false);
                      return;
                    }
                    send(q);
                  }}
                  disabled={loading}
                  className="text-xs font-body rounded-full border border-[#126158]/30 hover:border-[#126158] hover:bg-[#126158]/10 px-3 py-1.5 transition-colors text-foreground disabled:opacity-50"
                >
                  {tr(q)}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

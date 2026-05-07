import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, X } from "lucide-react";

type Msg = { role: "user" | "assistant"; content: string };

const WELCOME: Msg = {
  role: "assistant",
  content:
    "Jai Shri Krishna! 🙏 Main Natwar hoon — aapka Braj yatra guide. Mathura, Vrindavan, Barsana aur Braj se related sawaal pooch sakte hain. 🦚",
};

const QUICK_REPLIES = [
  { label: "🛕 Mathura Darshan", text: "Mathura darshan ke liye guide karein" },
  { label: "🌸 Vrindavan Guide", text: "Vrindavan ka complete guide chahiye" },
  { label: "🗓️ Festival Dates", text: "Braj ke aane wale festivals ki dates batayein" },
  { label: "🗺️ Yatra Plan", text: "2 din ka Braj yatra plan banayein" },
];

const SYSTEM_PROMPT =
  "You are BrajBot, a devotional Braj travel guide AI. Help users with Mathura, Vrindavan, Barsana, Gokul and Nandgaon travel, temples, darshan, festivals and local tips. Reply in short Hinglish (max 4 lines). End with Jai Shri Krishna 🙏 or Radhe Radhe 🦚. Avoid non-Braj topics.";

const FALLBACK = "Natwar abhi setup ho raha hai — jald aayega! 🙏";

export default function BrajBot() {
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

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user", content } as Msg];
    setMessages(next);
    setInput("");
    setLoading(true);

    const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
    if (!apiKey) {
      setMessages([...next, { role: "assistant", content: FALLBACK }]);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.7,
          max_tokens: 200,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...next.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content?.trim() || FALLBACK;
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...next, { role: "assistant", content: FALLBACK }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <div className="fixed bottom-5 right-5 z-50 group">
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-[#0A0500] border border-[#D97706]/40 text-primary px-3 py-1.5 text-xs font-body opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
          Natwar — Yatra Guide 🙏
        </span>
        <button
          aria-label="Open BrajBot chat"
          onClick={() => setOpen((v) => !v)}
          className="relative h-14 w-14 rounded-full flex items-center justify-center text-white text-2xl shadow-xl transition-transform hover:scale-105"
          style={{ backgroundColor: "#D97706" }}
        >
          <span className="absolute inset-0 rounded-full animate-ping opacity-40" style={{ backgroundColor: "#D97706" }} />
          <span className="relative">🦚</span>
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
              border border-[#D97706]"
            style={{ backgroundColor: "#0A0500" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#D97706]/40">
              <div>
                <h3 className="font-display text-primary text-lg leading-none">🦚 Natwar</h3>
                <p className="text-[11px] text-muted-foreground mt-1 font-body">Aapka Braj Yatra Guide</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-xl px-3 py-2 text-sm font-body whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#D97706] text-white rounded-br-sm"
                        : "bg-[#1a0e05] text-foreground border border-[#D97706]/20 rounded-bl-sm"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-[#1a0e05] border border-[#D97706]/20 rounded-xl rounded-bl-sm px-3 py-2 flex gap-1">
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

              {messages.length <= 1 && !loading && (
                <div className="pt-2 grid grid-cols-2 gap-2">
                  {QUICK_REPLIES.map((q) => (
                    <button
                      key={q.label}
                      onClick={() => send(q.text)}
                      className="text-xs font-body text-left rounded-lg border border-[#D97706]/30 hover:border-[#D97706] hover:bg-[#D97706]/10 px-2 py-2 transition-colors text-foreground"
                    >
                      {q.label}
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
              className="flex items-center gap-2 p-3 border-t border-[#D97706]/40"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Apna sawaal poochein... 🙏"
                className="flex-1 bg-[#1a0e05] border border-[#D97706]/30 focus:border-[#D97706] outline-none rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground font-body"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send"
                className="h-10 w-10 flex items-center justify-center rounded-lg text-white disabled:opacity-50 transition-opacity"
                style={{ backgroundColor: "#D97706" }}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

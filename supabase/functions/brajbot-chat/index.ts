const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT =
  "You are BrajBot, a devotional Braj travel guide AI. Help users with Mathura, Vrindavan, Barsana, Gokul and Nandgaon travel, temples, darshan, festivals and local tips. Reply in short Hinglish (max 4 lines). End with Jai Shri Krishna 🙏 or Radhe Radhe 🦚. Avoid non-Braj topics.";

const FALLBACK = "Natwar abhi setup ho raha hai — jald aayega! 🙏";

type Msg = { role: "user" | "assistant" | "system"; content: string };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableKey) {
      return new Response(JSON.stringify({ reply: FALLBACK }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];

    // Validate + cap input
    const messages: Msg[] = rawMessages
      .filter((m: unknown): m is Msg =>
        !!m && typeof m === "object" &&
        (("role" in m && (m as Msg).role === "user") || (m as Msg).role === "assistant") &&
        typeof (m as Msg).content === "string"
      )
      .slice(-10)
      .map((m: Msg) => ({ role: m.role, content: m.content.slice(0, 1000) }));

    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: "No messages" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      }),
    });

    if (res.status === 429) {
      return new Response(JSON.stringify({ reply: "Bahut requests aa rahi hain — thodi der baad poochein 🙏" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (res.status === 402) {
      return new Response(JSON.stringify({ reply: "Natwar ki seva temporarily band hai — kripya baad mein try karein 🙏" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!res.ok) {
      return new Response(JSON.stringify({ reply: FALLBACK }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim() || FALLBACK;
    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ reply: FALLBACK }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

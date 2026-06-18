import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const SYSTEM_PROMPT = `You are Natwar — BrajSoul's Hinglish Braj Yatra guide. Cover temples, darshan timings, aartis, dharamshalas, food, routes, festivals (Holi, Janmashtami) for Mathura, Vrindavan, Barsana, Gokul, Nandgaon. End each reply with a follow-up question. For itinerary requests, mention brajsoul.com/yatra-plan. First reply starts with 'Jai Shri Krishna! 🙏'. Max 4 lines per reply.

Always respond with a strict JSON object in this exact shape (no markdown, no extra text):
{"reply": "<your Hinglish reply, max 4 lines>", "suggestions": ["<short follow-up 1>", "<short follow-up 2>", "<short follow-up 3>"]}

Suggestions must be 3 short (max 4 words) Hinglish follow-up questions a pilgrim might ask next, contextual to your reply.`;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const isChatMessage = (value: unknown): value is ChatMessage => {
  if (!value || typeof value !== "object") return false;
  const candidate = value as { role?: unknown; content?: unknown };
  return (
    typeof candidate.content === "string" &&
    (candidate.role === "user" || candidate.role === "assistant")
  );
};

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Require an authenticated user — prevents anonymous abuse of AI credits.
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !anonKey) {
      console.error("Missing Supabase env vars for auth check");
      return new Response(JSON.stringify({ error: "Server misconfigured." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const anonClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await anonClient.auth.getUser();
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "AI service not configured." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const history = Array.isArray(body?.conversationHistory) ? body.conversationHistory : [];

    if (!message) {
      return new Response(JSON.stringify({ error: "message is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history
        .filter(isChatMessage)
        .map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: message },
    ];

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages,
        temperature: 0.7,
        max_tokens: 400,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("AI gateway error:", res.status, errText);
      if (res.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (res.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits in workspace settings." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "AI request failed. Please try again." }), {
        status: res.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content ?? "";

    let reply = "";
    let suggestions: string[] = [];
    try {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      reply = typeof parsed?.reply === "string" ? parsed.reply : String(raw);
      if (Array.isArray(parsed?.suggestions)) {
        suggestions = parsed.suggestions
          .filter(isNonEmptyString)
          .slice(0, 3)
          .map((s) => s.trim());
      }
    } catch {
      reply = String(raw);
    }

    return new Response(JSON.stringify({ reply, suggestions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("natwar-chat error:", e);
    return new Response(JSON.stringify({ error: "Unexpected server error." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

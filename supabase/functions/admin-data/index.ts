import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify the user with the anon client
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await anonClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Use service role to check admin role (bypasses RLS)
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const { data: roleRow } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action");
    const tab = url.searchParams.get("tab") || "overview";

    // Handle admin check action
    if (action === "check") {
      return new Response(JSON.stringify({ isAdmin: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let data: Record<string, unknown> = {};

    if (tab === "overview") {
      const [profiles, yatra, newsletter] = await Promise.all([
        adminClient.from("profiles").select("*", { count: "exact", head: true }),
        adminClient.from("yatra_submissions").select("*", { count: "exact", head: true }),
        adminClient.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
      ]);
      if (newsletter.error || newsletter.count === null) throw new Error("Newsletter count unavailable");
      data = {
        totalUsers: profiles.count ?? 0,
        totalYatra: yatra.count ?? 0,
        totalNewsletter: newsletter.count,
      };
    } else if (tab === "users") {
      const { data: rows } = await adminClient
        .from("profiles")
        .select("user_id, full_name, created_at")
        .order("created_at", { ascending: false });
      data = { users: rows ?? [] };
    } else if (tab === "yatra") {
      const { data: rows } = await adminClient
        .from("yatra_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      data = { submissions: rows ?? [] };
    } else if (tab === "newsletter") {
      const { data: subscribers, count, error } = await adminClient
        .from("newsletter_subscribers")
        .select("id,email,created_at", { count: "exact" })
        .order("created_at", { ascending: false });
      if (error || count === null || !subscribers) throw new Error("Subscribers unavailable");
      data = { total: count, subscribers };
    }

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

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

    const reply = (value: unknown, status = 200) => new Response(JSON.stringify(value), {
      status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
    if (action === "rename") {
      if (req.method !== "POST") return reply({error:"POST required"}, 405);
      const input = await req.json().catch(() => null);
      const name = typeof input?.name === "string" ? input.name.trim() : "";
      if (!name || name.length > 100 || typeof input?.userId !== "string" ||
          !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(input.userId)) {
        return reply({error:"Invalid profile"},400);
      }
      const {error} = await adminClient.from("profiles").update({full_name:name})
        .eq("user_id",input.userId).select("user_id").single();
      if (error) throw error;
      return reply({updated:true});
    }
    if (action) return reply({error:"Unknown action"},400);
    const page = Number(url.searchParams.get("page") ?? "1");
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) return reply({error:"Invalid page"},400);
    const size = 200;
    const offset = (page - 1) * size;
    let data: Record<string, unknown> = {};

    if (tab === "overview") {
      const [profiles, yatra, newsletter] = await Promise.all([
        adminClient.from("profiles").select("*", { count: "exact", head: true }),
        adminClient.from("yatra_submissions").select("*", { count: "exact", head: true }),
        adminClient.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
      ]);
      if (profiles.error || yatra.error || profiles.count === null || yatra.count === null || newsletter.error || newsletter.count === null) throw new Error("Newsletter count unavailable");
      data = {
        totalUsers: profiles.count ?? 0,
        totalYatra: yatra.count ?? 0,
        totalNewsletter: newsletter.count,
      };
    } else if (tab === "users") {
      const {data: accounts,error} = await adminClient.auth.admin.listUsers({page,perPage:size});
      if (error) throw error;
      const ids = accounts.users.map(account=>account.id);
      const {data: profiles,error: profileError} = ids.length
        ? await adminClient.from("profiles").select("user_id,full_name").in("user_id",ids)
        : {data:[],error:null};
      if (profileError || !profiles) throw new Error("Profile query failed");
      const names = new Map(profiles.map(p=>[p.user_id,p.full_name]));
      data = {more:ids.length === size, users:accounts.users.map(account=>({
        user_id:account.id, full_name:names.get(account.id) ?? null, email:account.email ?? null,
        confirmed:Boolean(account.email_confirmed_at), last_sign_in_at:account.last_sign_in_at ?? null,
        created_at:account.created_at,
      }))};
    } else if (tab === "yatra") {
      const { data: rows,error } = await adminClient.from("yatra_submissions")
        .select("id,user_id,origin_city,duration,interests,budget,created_at")
        .order("created_at",{ascending:false}).order("id").range(offset,offset+size-1);
      if (error || !rows) throw new Error("Plans unavailable");
      data = { submissions:rows, more:rows.length === size };
    } else if (tab === "newsletter") {
      const { data: subscribers, count, error } = await adminClient
        .from("newsletter_subscribers")
        .select("id,email,created_at", { count: "exact" })
        .order("created_at", { ascending: false });
      if (error || count === null || !subscribers) throw new Error("Subscribers unavailable");
      data = { total: count, subscribers };
    }

    return reply(data);
  } catch (e) {
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

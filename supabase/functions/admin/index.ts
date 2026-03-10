import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Not authenticated" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Verify user
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await anonClient.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check admin role
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(
        JSON.stringify({ error: "Access denied. Admin role required." }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { action, ...params } = await req.json();

    switch (action) {
      case "get_users": {
        const { data: profiles, error } = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        // Get roles for all users
        const { data: roles } = await supabase
          .from("user_roles")
          .select("user_id, role");

        const usersWithRoles = (profiles || []).map((p: any) => ({
          ...p,
          roles: (roles || []).filter((r: any) => r.user_id === p.user_id).map((r: any) => r.role),
        }));

        return new Response(
          JSON.stringify({ users: usersWithRoles }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "update_balance": {
        const { user_id, amount, operation } = params;
        if (!user_id || amount === undefined) {
          return new Response(
            JSON.stringify({ error: "user_id and amount required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("balance")
          .eq("user_id", user_id)
          .single();

        let newBalance: number;
        if (operation === "set") {
          newBalance = Number(amount);
        } else if (operation === "subtract") {
          newBalance = Math.max(0, Number(profile?.balance || 0) - Number(amount));
        } else {
          newBalance = Number(profile?.balance || 0) + Number(amount);
        }

        const { error } = await supabase
          .from("profiles")
          .update({ balance: newBalance })
          .eq("user_id", user_id);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, newBalance }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "reset_all_balances": {
        const { error } = await supabase
          .from("profiles")
          .update({ balance: 0 })
          .neq("balance", 0);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, message: "All balances reset to 0" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_promo_codes": {
        const { data, error } = await supabase
          .from("promo_codes")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        return new Response(
          JSON.stringify({ promo_codes: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "create_promo_code": {
        const { code, value, max_uses, expires_at } = params;
        if (!code || !value) {
          return new Response(
            JSON.stringify({ error: "code and value required" }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        const { data, error } = await supabase
          .from("promo_codes")
          .insert({
            code: code.toUpperCase().trim(),
            value: Number(value),
            max_uses: max_uses || 1,
            expires_at: expires_at || null,
            active: true,
          })
          .select()
          .single();

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true, promo_code: data }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "toggle_promo_code": {
        const { promo_id, active } = params;
        const { error } = await supabase
          .from("promo_codes")
          .update({ active })
          .eq("id", promo_id);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "delete_promo_code": {
        const { promo_id } = params;
        // Delete redemptions first
        await supabase.from("promo_redemptions").delete().eq("promo_code_id", promo_id);
        const { error } = await supabase.from("promo_codes").delete().eq("id", promo_id);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "set_role": {
        const { target_user_id, role } = params;
        const { error } = await supabase
          .from("user_roles")
          .upsert({ user_id: target_user_id, role }, { onConflict: "user_id,role" });

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "remove_role": {
        const { target_user_id, role } = params;
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", target_user_id)
          .eq("role", role);

        if (error) throw error;

        return new Response(
          JSON.stringify({ success: true }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      case "get_stats": {
        const { data: profiles } = await supabase.from("profiles").select("balance");
        const { data: promos } = await supabase.from("promo_codes").select("id, active");
        const { data: redemptions } = await supabase.from("promo_redemptions").select("id");

        const totalUsers = profiles?.length || 0;
        const totalBalance = (profiles || []).reduce((sum: number, p: any) => sum + Number(p.balance), 0);
        const activePromos = (promos || []).filter((p: any) => p.active).length;
        const totalRedemptions = redemptions?.length || 0;

        return new Response(
          JSON.stringify({ totalUsers, totalBalance, activePromos, totalRedemptions }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ error: `Unknown action: ${action}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

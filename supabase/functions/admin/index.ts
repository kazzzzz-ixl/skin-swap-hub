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

    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await anonClient.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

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

    const json = (data: any) =>
      new Response(JSON.stringify(data), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const err = (msg: string, status = 400) =>
      new Response(JSON.stringify({ error: msg }), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { action, ...params } = await req.json();

    switch (action) {
      // ─── Users ───
      case "get_users": {
        const { data: profiles, error } = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;

        const { data: roles } = await supabase.from("user_roles").select("user_id, role");

        const usersWithRoles = (profiles || []).map((p: any) => ({
          ...p,
          roles: (roles || []).filter((r: any) => r.user_id === p.user_id).map((r: any) => r.role),
        }));

        return json({ users: usersWithRoles });
      }

      case "update_balance": {
        const { user_id, amount, operation } = params;
        if (!user_id || amount === undefined) return err("user_id and amount required");

        const { data: profile } = await supabase
          .from("profiles")
          .select("balance")
          .eq("user_id", user_id)
          .single();

        let newBalance: number;
        if (operation === "set") newBalance = Number(amount);
        else if (operation === "subtract") newBalance = Math.max(0, Number(profile?.balance || 0) - Number(amount));
        else newBalance = Number(profile?.balance || 0) + Number(amount);

        const { error } = await supabase.from("profiles").update({ balance: newBalance }).eq("user_id", user_id);
        if (error) throw error;
        return json({ success: true, newBalance });
      }

      case "reset_all_balances": {
        const { error } = await supabase.from("profiles").update({ balance: 0 }).neq("balance", 0);
        if (error) throw error;
        return json({ success: true, message: "All balances reset to 0" });
      }

      // ─── Bans ───
      case "ban_user": {
        const { user_id: targetId, duration_hours, reason } = params;
        if (!targetId) return err("user_id required");

        const bannedUntil = duration_hours
          ? new Date(Date.now() + Number(duration_hours) * 3600000).toISOString()
          : "9999-12-31T23:59:59Z"; // permanent

        const { error } = await supabase
          .from("profiles")
          .update({ banned_until: bannedUntil, ban_reason: reason || null })
          .eq("user_id", targetId);
        if (error) throw error;
        return json({ success: true, banned_until: bannedUntil });
      }

      case "unban_user": {
        const { user_id: targetId } = params;
        if (!targetId) return err("user_id required");
        const { error } = await supabase
          .from("profiles")
          .update({ banned_until: null, ban_reason: null })
          .eq("user_id", targetId);
        if (error) throw error;
        return json({ success: true });
      }

      // ─── Promo Codes ───
      case "get_promo_codes": {
        const { data, error } = await supabase
          .from("promo_codes")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return json({ promo_codes: data });
      }

      case "create_promo_code": {
        const { code, value, max_uses, expires_at, type } = params;
        if (!code || !value) return err("code and value required");

        const { data, error } = await supabase
          .from("promo_codes")
          .insert({
            code: code.toUpperCase().trim(),
            value: Number(value),
            type: type || "flat",
            max_uses: max_uses || 1,
            expires_at: expires_at || null,
            active: true,
          })
          .select()
          .single();
        if (error) throw error;
        return json({ success: true, promo_code: data });
      }

      case "toggle_promo_code": {
        const { promo_id, active } = params;
        const { error } = await supabase.from("promo_codes").update({ active }).eq("id", promo_id);
        if (error) throw error;
        return json({ success: true });
      }

      case "delete_promo_code": {
        const { promo_id } = params;
        await supabase.from("promo_redemptions").delete().eq("promo_code_id", promo_id);
        const { error } = await supabase.from("promo_codes").delete().eq("id", promo_id);
        if (error) throw error;
        return json({ success: true });
      }

      // ─── Roles ───
      case "set_role": {
        const { target_user_id, role } = params;
        const { error } = await supabase
          .from("user_roles")
          .upsert({ user_id: target_user_id, role }, { onConflict: "user_id,role" });
        if (error) throw error;
        return json({ success: true });
      }

      case "remove_role": {
        const { target_user_id, role } = params;
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", target_user_id)
          .eq("role", role);
        if (error) throw error;
        return json({ success: true });
      }

      // ─── Site Settings ───
      case "get_site_settings": {
        const { data, error } = await supabase.from("site_settings").select("*");
        if (error) throw error;
        const settings: Record<string, string> = {};
        (data || []).forEach((s: any) => { settings[s.key] = s.value; });
        return json({ settings });
      }

      case "update_site_setting": {
        const { key, value } = params;
        if (!key || value === undefined) return err("key and value required");
        const { error } = await supabase
          .from("site_settings")
          .upsert({ key, value: String(value), updated_at: new Date().toISOString() }, { onConflict: "key" });
        if (error) throw error;
        return json({ success: true });
      }

      // ─── Stats ───
      case "get_stats": {
        const { data: profiles } = await supabase.from("profiles").select("balance, banned_until");
        const { data: promos } = await supabase.from("promo_codes").select("id, active");
        const { data: redemptions } = await supabase.from("promo_redemptions").select("id");

        const totalUsers = profiles?.length || 0;
        const totalBalance = (profiles || []).reduce((sum: number, p: any) => sum + Number(p.balance), 0);
        const activePromos = (promos || []).filter((p: any) => p.active).length;
        const totalRedemptions = redemptions?.length || 0;
        const bannedUsers = (profiles || []).filter((p: any) => {
          if (!p.banned_until) return false;
          return new Date(p.banned_until) > new Date();
        }).length;

        return json({ totalUsers, totalBalance, activePromos, totalRedemptions, bannedUsers });
      }

      default:
        return err(`Unknown action: ${action}`);
    }
  } catch (e) {
    return new Response(
      JSON.stringify({ error: (e as Error).message || "Server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

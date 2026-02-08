import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const STEAM_OPENID_URL = "https://steamcommunity.com/openid/login";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const isCallback = url.searchParams.get("openid.mode") === "id_res";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey =
      Deno.env.get("SUPABASE_ANON_KEY") ||
      Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;

    if (!isCallback) {
      // ── Step 1: Redirect to Steam OpenID ──
      const redirectUrl = url.searchParams.get("redirect_url");
      if (!redirectUrl) {
        return new Response(
          JSON.stringify({ error: "Missing redirect_url" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const returnTo = `${supabaseUrl}/functions/v1/steam-auth?redirect_url=${encodeURIComponent(redirectUrl)}`;

      const steamParams = new URLSearchParams({
        "openid.ns": "http://specs.openid.net/auth/2.0",
        "openid.mode": "checkid_setup",
        "openid.return_to": returnTo,
        "openid.realm": supabaseUrl,
        "openid.identity":
          "http://specs.openid.net/auth/2.0/identifier_select",
        "openid.claimed_id":
          "http://specs.openid.net/auth/2.0/identifier_select",
      });

      return new Response(null, {
        status: 302,
        headers: {
          Location: `${STEAM_OPENID_URL}?${steamParams.toString()}`,
        },
      });
    }

    // ── Step 2: Handle Steam callback ──
    const redirectUrl = url.searchParams.get("redirect_url");
    if (!redirectUrl) {
      return new Response("Missing redirect_url in callback", { status: 400 });
    }

    // Verify OpenID response with Steam
    const verifyParams = new URLSearchParams();
    for (const [key, value] of url.searchParams.entries()) {
      if (key.startsWith("openid.")) {
        verifyParams.set(key, value);
      }
    }
    verifyParams.set("openid.mode", "check_authentication");

    const verifyResponse = await fetch(STEAM_OPENID_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: verifyParams.toString(),
    });

    const verifyText = await verifyResponse.text();

    if (!verifyText.includes("is_valid:true")) {
      console.error("Steam verification failed:", verifyText);
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${redirectUrl}/auth/callback?error=steam_verification_failed`,
        },
      });
    }

    // Extract Steam ID from claimed_id
    const claimedId = url.searchParams.get("openid.claimed_id") || "";
    const steamIdMatch = claimedId.match(/\/openid\/id\/(\d+)$/);
    const steamId = steamIdMatch?.[1];

    if (!steamId) {
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${redirectUrl}/auth/callback?error=invalid_steam_id`,
        },
      });
    }

    // Get Steam player info
    const steamApiKey = Deno.env.get("STEAM_API_KEY");
    if (!steamApiKey) {
      console.error("STEAM_API_KEY not configured");
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${redirectUrl}/auth/callback?error=server_config`,
        },
      });
    }

    const playerResponse = await fetch(
      `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${steamApiKey}&steamids=${steamId}`
    );
    const playerData = await playerResponse.json();
    const player = playerData?.response?.players?.[0];

    const displayName = player?.personaname || "Steam User";
    const avatarUrl = player?.avatarfull || "";

    // ── Create or find Supabase user ──
    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const email = `steam_${steamId}@skinvault.local`;

    // Generate deterministic password from Steam ID + service key
    const encoder = new TextEncoder();
    const hashData = encoder.encode(`steam_${steamId}_${supabaseServiceKey}`);
    const hashBuffer = await crypto.subtle.digest("SHA-256", hashData);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const password = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    // Check if profile already exists
    const { data: existingProfile } = await adminClient
      .from("profiles")
      .select("user_id")
      .eq("steam_id", steamId)
      .maybeSingle();

    if (!existingProfile) {
      // Create new auth user
      const { data: newUser, error: createError } =
        await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            steam_id: steamId,
            display_name: displayName,
            avatar_url: avatarUrl,
          },
        });

      if (createError) {
        console.error("Error creating user:", createError);
        return new Response(null, {
          status: 302,
          headers: {
            Location: `${redirectUrl}/auth/callback?error=user_creation_failed`,
          },
        });
      }

      // Create profile row
      const { error: profileError } = await adminClient
        .from("profiles")
        .insert({
          user_id: newUser.user.id,
          steam_id: steamId,
          display_name: displayName,
          avatar_url: avatarUrl,
          balance: 0,
        });

      if (profileError) {
        console.error("Error creating profile:", profileError);
      }
    } else {
      // Update existing profile with latest Steam info
      await adminClient
        .from("profiles")
        .update({
          display_name: displayName,
          avatar_url: avatarUrl,
        })
        .eq("steam_id", steamId);
    }

    // Sign in to get session tokens
    const authClient = createClient(supabaseUrl, supabaseAnonKey);
    const { data: signInData, error: signInError } =
      await authClient.auth.signInWithPassword({ email, password });

    if (signInError || !signInData.session) {
      console.error("Error signing in:", signInError);
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${redirectUrl}/auth/callback?error=sign_in_failed`,
        },
      });
    }

    // Redirect to frontend with tokens in URL hash
    const callbackUrl = `${redirectUrl}/auth/callback#access_token=${signInData.session.access_token}&refresh_token=${signInData.session.refresh_token}`;

    return new Response(null, {
      status: 302,
      headers: { Location: callbackUrl },
    });
  } catch (err) {
    console.error("Steam auth error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

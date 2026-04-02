import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const STEAM_OPENID_URL = "https://steamcommunity.com/openid/login";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function buildRedirectError(redirectUrl: string, error: string) {
  return new Response(null, {
    status: 302,
    headers: { Location: `${redirectUrl}/auth/callback?error=${error}` },
  });
}

async function generateDeterministicPassword(steamId: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const hashData = encoder.encode(`steam_${steamId}_${secret}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", hashData);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function verifySteamLogin(url: URL): Promise<boolean> {
  const verifyParams = new URLSearchParams();
  for (const [key, value] of url.searchParams.entries()) {
    if (key.startsWith("openid.")) {
      verifyParams.set(key, value);
    }
  }
  verifyParams.set("openid.mode", "check_authentication");

  const res = await fetch(STEAM_OPENID_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: verifyParams.toString(),
  });
  const text = await res.text();
  return text.includes("is_valid:true");
}

async function fetchSteamPlayer(apiKey: string, steamId: string) {
  try {
    const res = await fetch(
      `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${apiKey}&steamids=${steamId}`
    );
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      console.error("Steam API returned non-JSON response, status:", res.status);
      return null;
    }
    const data = await res.json();
    return data?.response?.players?.[0] ?? null;
  } catch (err) {
    console.error("Failed to fetch Steam player data:", err);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const isCallback = url.searchParams.get("openid.mode") === "id_res";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!isCallback) {
      // ── Step 1: Redirect to Steam OpenID ──
      const redirectUrl = url.searchParams.get("redirect_url");
      if (!redirectUrl) {
        return new Response(JSON.stringify({ error: "Missing redirect_url" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const returnTo = `${supabaseUrl}/functions/v1/steam-auth?redirect_url=${encodeURIComponent(redirectUrl)}`;
      const steamParams = new URLSearchParams({
        "openid.ns": "http://specs.openid.net/auth/2.0",
        "openid.mode": "checkid_setup",
        "openid.return_to": returnTo,
        "openid.realm": supabaseUrl,
        "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
        "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
      });

      return new Response(null, {
        status: 302,
        headers: { Location: `${STEAM_OPENID_URL}?${steamParams.toString()}` },
      });
    }

    // ── Step 2: Handle Steam callback ──
    const redirectUrl = url.searchParams.get("redirect_url");
    if (!redirectUrl) {
      return new Response("Missing redirect_url in callback", { status: 400 });
    }

    // Verify with Steam
    const valid = await verifySteamLogin(url);
    if (!valid) {
      console.error("Steam verification failed");
      return buildRedirectError(redirectUrl, "steam_verification_failed");
    }

    // Extract Steam ID
    const claimedId = url.searchParams.get("openid.claimed_id") || "";
    const steamIdMatch = claimedId.match(/\/openid\/id\/(\d+)$/);
    const steamId = steamIdMatch?.[1];
    if (!steamId) {
      return buildRedirectError(redirectUrl, "invalid_steam_id");
    }

    // Get Steam player info
    const steamApiKey = Deno.env.get("STEAM_API_KEY");
    if (!steamApiKey) {
      console.error("STEAM_API_KEY not configured");
      return buildRedirectError(redirectUrl, "server_config");
    }

    let player = null;
    try {
      player = await fetchSteamPlayer(steamApiKey, steamId);
    } catch (e) {
      console.error("Steam player fetch failed, continuing with defaults:", e);
    }
    const displayName = player?.personaname || `Steam User ${steamId.slice(-4)}`;
    const avatarUrl = player?.avatarfull || "";

    // ── Create or find Supabase user ──
    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const email = `steam_${steamId}@skinvault.local`;
    const password = await generateDeterministicPassword(steamId, supabaseServiceKey);

    // Check if auth user already exists by listing users with this email
    const { data: existingUsers } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1,
    });

    // Find user by email using admin API
    let userId: string | null = null;

    // Try to get user by email directly
    const { data: userList } = await adminClient.auth.admin.listUsers();
    const existingUser = userList?.users?.find((u) => u.email === email);

    if (existingUser) {
      userId = existingUser.id;

      // Update the password to ensure it matches (fixes "incorrect login")
      const { error: updateError } = await adminClient.auth.admin.updateUserById(userId, {
        password,
        email_confirm: true,
        user_metadata: {
          steam_id: steamId,
          display_name: displayName,
          avatar_url: avatarUrl,
        },
      });

      if (updateError) {
        console.error("Error updating user:", updateError);
      }

      // Update profile
      const { data: existingProfile } = await adminClient
        .from("profiles")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (existingProfile) {
        await adminClient
          .from("profiles")
          .update({ display_name: displayName, avatar_url: avatarUrl })
          .eq("user_id", userId);
      } else {
        await adminClient.from("profiles").insert({
          user_id: userId,
          steam_id: steamId,
          display_name: displayName,
          avatar_url: avatarUrl,
          balance: 0,
        });
      }
    } else {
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

      if (createError || !newUser?.user) {
        console.error("Error creating user:", createError);
        return buildRedirectError(redirectUrl, "user_creation_failed");
      }

      userId = newUser.user.id;

      // Create profile
      const { error: profileError } = await adminClient.from("profiles").insert({
        user_id: userId,
        steam_id: steamId,
        display_name: displayName,
        avatar_url: avatarUrl,
        balance: 0,
      });

      if (profileError) {
        console.error("Error creating profile:", profileError);
      }
    }

    // Sign in with password to get session tokens
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
    const authClient = createClient(supabaseUrl, anonKey);
    const { data: signInData, error: signInError } =
      await authClient.auth.signInWithPassword({ email, password });

    if (signInError || !signInData.session) {
      console.error("Sign in failed:", signInError?.message);
      return buildRedirectError(redirectUrl, "sign_in_failed");
    }

    // Redirect with tokens
    const callbackUrl = `${redirectUrl}/auth/callback#access_token=${signInData.session.access_token}&refresh_token=${signInData.session.refresh_token}`;
    return new Response(null, { status: 302, headers: { Location: callbackUrl } });
  } catch (err) {
    console.error("Steam auth error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

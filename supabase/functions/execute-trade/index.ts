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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const steamApiKey = Deno.env.get("STEAM_API_KEY");

    if (!steamApiKey) {
      return new Response(
        JSON.stringify({ error: "server_config", message: "Steam API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Authenticate the user from the Authorization header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "unauthorized", message: "Not authenticated" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "unauthorized", message: "Invalid session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user profile
    const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: profile } = await adminClient
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (!profile) {
      return new Response(
        JSON.stringify({ error: "no_profile", message: "Profile not found" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!profile.trade_url) {
      return new Response(
        JSON.stringify({ error: "no_trade_url", message: "Please set your Trade URL before trading. Go to your profile settings to set it." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const body = await req.json();
    const { userItems, siteItems, userTotal, siteTotal } = body;

    if (!userItems?.length && !siteItems?.length) {
      return new Response(
        JSON.stringify({ error: "no_items", message: "No items selected for trade" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Calculate balance difference
    const difference = (siteTotal || 0) - (userTotal || 0);

    // If user needs to pay from balance, check they have enough
    if (difference > 0 && profile.balance < difference) {
      return new Response(
        JSON.stringify({
          error: "insufficient_balance",
          message: `Insufficient balance. You need $${difference.toFixed(2)} but only have $${profile.balance.toFixed(2)}.`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse trade URL to get partner ID and token
    const tradeUrlMatch = profile.trade_url.match(
      /partner=(\d+)&token=([a-zA-Z0-9_-]+)/
    );
    if (!tradeUrlMatch) {
      return new Response(
        JSON.stringify({ error: "invalid_trade_url", message: "Your Trade URL is invalid. Please update it in your settings." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const partnerId = tradeUrlMatch[1];
    const tradeToken = tradeUrlMatch[2];

    // Build the trade offer via Steam Web API
    // Note: Steam's SendTradeOffer API requires specific asset IDs
    const tradeOfferParams = new URLSearchParams();
    tradeOfferParams.set("key", steamApiKey);
    tradeOfferParams.set("partner", partnerId);

    // Build the JSON offer structure
    const jsonTradeOffer: any = {
      newversion: true,
      version: 4,
      me: {
        assets: (siteItems || []).map((item: any) => ({
          appid: 730,
          contextid: "2",
          amount: 1,
          assetid: item.assetId || item.id,
        })),
        currency: [],
        ready: false,
      },
      them: {
        assets: (userItems || []).map((item: any) => ({
          appid: 730,
          contextid: "2",
          amount: 1,
          assetid: item.assetId || item.id,
        })),
        currency: [],
        ready: false,
      },
    };

    tradeOfferParams.set("json_tradeoffer", JSON.stringify(jsonTradeOffer));
    tradeOfferParams.set("trade_offer_access_token", tradeToken);
    tradeOfferParams.set(
      "tradeoffermessage",
      `SkinVault Trade — You ${difference > 0 ? `pay $${difference.toFixed(2)}` : difference < 0 ? `receive $${Math.abs(difference).toFixed(2)} credit` : "even swap"}`
    );

    // Send trade offer
    const tradeResponse = await fetch(
      "https://api.steampowered.com/IEconService/SendTradeOffer/v1/",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: tradeOfferParams.toString(),
      }
    );

    const tradeResult = await tradeResponse.json();
    console.log("Steam trade API response:", JSON.stringify(tradeResult));

    if (!tradeResult?.response?.tradeofferid) {
      const steamError = tradeResult?.response?.message || tradeResult?.description || "Steam rejected the trade offer";
      console.error("Trade offer failed:", steamError);
      return new Response(
        JSON.stringify({
          error: "trade_failed",
          message: `Trade offer could not be sent: ${steamError}`,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const tradeOfferId = tradeResult.response.tradeofferid;

    // Update user balance
    if (difference > 0) {
      // User pays difference
      await adminClient
        .from("profiles")
        .update({ balance: profile.balance - difference })
        .eq("user_id", user.id);
    } else if (difference < 0) {
      // User receives credit
      await adminClient
        .from("profiles")
        .update({ balance: profile.balance + Math.abs(difference) })
        .eq("user_id", user.id);
    }

    return new Response(
      JSON.stringify({
        success: true,
        tradeOfferId,
        message: `Trade offer #${tradeOfferId} sent! Check your Steam for the offer.`,
        balanceChange: difference !== 0 ? -difference : 0,
        newBalance: profile.balance - difference,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Execute trade error:", err);
    return new Response(
      JSON.stringify({ error: "internal_error", message: "An unexpected error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

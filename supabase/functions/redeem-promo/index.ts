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
        JSON.stringify({ error: "unauthorized", message: "Not authenticated" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await anonClient.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "unauthorized", message: "Invalid session" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { code, deposit_amount } = await req.json();
    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "invalid_code", message: "Please enter a promo code" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const trimmedCode = code.trim().toUpperCase();

    // Look up promo code
    const { data: promo, error: promoError } = await supabase
      .from("promo_codes")
      .select("*")
      .eq("code", trimmedCode)
      .eq("active", true)
      .maybeSingle();

    if (promoError || !promo) {
      return new Response(
        JSON.stringify({ error: "invalid_code", message: "Wrong promo code. Please check and try again." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check expiry
    if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ error: "expired", message: "This promo code has expired" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check max uses
    if (promo.current_uses >= promo.max_uses) {
      return new Response(
        JSON.stringify({ error: "max_uses", message: "This promo code has been fully redeemed" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if user already redeemed
    const { data: existing } = await supabase
      .from("promo_redemptions")
      .select("id")
      .eq("user_id", user.id)
      .eq("promo_code_id", promo.id)
      .maybeSingle();

    if (existing) {
      return new Response(
        JSON.stringify({ error: "already_redeemed", message: "You have already redeemed this code" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Calculate credit amount based on type
    let creditAmount: number;
    const promoType = promo.type || "flat";

    if (promoType === "percentage") {
      // Percentage bonus: user must provide deposit_amount
      const depositAmt = Number(deposit_amount);
      if (!depositAmt || depositAmt <= 0) {
        return new Response(
          JSON.stringify({ error: "invalid_amount", message: "Please enter a deposit amount to apply this bonus code" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (depositAmt > 10000) {
        return new Response(
          JSON.stringify({ error: "invalid_amount", message: "Maximum deposit amount is $10,000" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const bonusPercent = Number(promo.value);
      const bonus = depositAmt * (bonusPercent / 100);
      creditAmount = depositAmt + bonus;
    } else {
      // Flat: just add the value
      creditAmount = Number(promo.value);
    }

    // Credit balance
    const { data: profile } = await supabase
      .from("profiles")
      .select("balance")
      .eq("user_id", user.id)
      .single();

    const currentBalance = Number(profile?.balance || 0);
    const newBalance = currentBalance + creditAmount;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ balance: newBalance })
      .eq("user_id", user.id);

    if (updateError) {
      return new Response(
        JSON.stringify({ error: "update_failed", message: "Failed to credit balance" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Record redemption
    await supabase.from("promo_redemptions").insert({
      user_id: user.id,
      promo_code_id: promo.id,
    });

    // Increment usage count
    await supabase
      .from("promo_codes")
      .update({ current_uses: promo.current_uses + 1 })
      .eq("id", promo.id);

    // Build response message
    let message: string;
    if (promoType === "percentage") {
      const depositAmt = Number(deposit_amount);
      const bonus = depositAmt * (Number(promo.value) / 100);
      message = `$${depositAmt.toFixed(2)} + ${Number(promo.value)}% bonus ($${bonus.toFixed(2)}) = $${creditAmount.toFixed(2)} added to your balance!`;
    } else {
      message = `$${creditAmount.toFixed(2)} has been added to your balance!`;
    }

    return new Response(
      JSON.stringify({
        success: true,
        value: creditAmount,
        type: promoType,
        newBalance,
        message,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "server_error", message: "Something went wrong" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

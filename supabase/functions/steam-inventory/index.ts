const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const STEAM_CDN = "https://community.akamai.steamstatic.com/economy/image/";

const RARITY_MAP: Record<string, string> = {
  Rarity_Common_Weapon: "consumer",
  Rarity_Common: "consumer",
  Rarity_Uncommon_Weapon: "industrial",
  Rarity_Uncommon: "industrial",
  Rarity_Rare_Weapon: "milspec",
  Rarity_Rare: "milspec",
  Rarity_Mythical_Weapon: "restricted",
  Rarity_Mythical: "restricted",
  Rarity_Legendary_Weapon: "classified",
  Rarity_Legendary: "classified",
  Rarity_Ancient_Weapon: "covert",
  Rarity_Ancient: "covert",
  Rarity_Contraband: "contraband",
};

const WEAR_MAP: Record<string, string> = {
  "Factory New": "FN",
  "Minimal Wear": "MW",
  "Field-Tested": "FT",
  "Well-Worn": "WW",
  "Battle-Scarred": "BS",
};

const CATEGORY_MAP: Record<string, string> = {
  CSGO_Type_Rifle: "rifles",
  CSGO_Type_SniperRifle: "rifles",
  CSGO_Type_Pistol: "pistols",
  CSGO_Type_SMG: "smgs",
  CSGO_Type_Shotgun: "heavy",
  CSGO_Type_Machinegun: "heavy",
  CSGO_Type_Knife: "knives",
  Type_Hands: "gloves",
};

function generateApproxFloat(wear: string): number {
  const ranges: Record<string, [number, number]> = {
    FN: [0.0, 0.07],
    MW: [0.07, 0.15],
    FT: [0.15, 0.38],
    WW: [0.38, 0.45],
    BS: [0.45, 1.0],
  };
  const [min, max] = ranges[wear] || [0, 1];
  return parseFloat((Math.random() * (max - min) + min).toFixed(6));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { steam_id } = await req.json();

    if (!steam_id) {
      return new Response(
        JSON.stringify({ error: "missing_steam_id", message: "Missing steam_id parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const STEAM_API_KEY = Deno.env.get("STEAM_API_KEY");
    if (!STEAM_API_KEY) {
      console.error("STEAM_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "config_error", message: "Steam API key not configured on server." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Fetching CS2 inventory for Steam ID: ${steam_id}`);

    // Use steamcommunity.com inventory endpoint (works without partner API key)
    // Try multiple approaches for reliability
    const inventoryUrl = `https://steamcommunity.com/inventory/${steam_id}/730/2?l=english&count=5000`;
    let inventoryResponse;

    try {
      inventoryResponse = await fetch(inventoryUrl, {
        headers: {
          "Accept": "application/json",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });
    } catch (fetchErr) {
      console.error("steamcommunity.com failed, trying API fallback:", fetchErr);
      // Fallback to IEconService (works if user has partner key)
      const fallbackUrl = `https://api.steampowered.com/IEconService/GetInventoryItemsWithDescriptions/v1/?key=${STEAM_API_KEY}&steamid=${steam_id}&appid=730&contextid=2&count=5000&get_descriptions=1`;
      try {
        inventoryResponse = await fetch(fallbackUrl);
      } catch (fetchErr2) {
        console.error("Both endpoints failed:", fetchErr2);
        return new Response(
          JSON.stringify({ error: "steam_unavailable", message: "Could not reach Steam servers. Please try again later." }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    if (!inventoryResponse.ok) {
      const errText = await inventoryResponse.text();
      console.error(`Steam API error ${inventoryResponse.status}:`, errText);

      if (inventoryResponse.status === 403) {
        return new Response(
          JSON.stringify({
            error: "private_profile",
            message: "Your Steam inventory is private. Please make your Steam profile and game details public so we can display your inventory.",
            items: [],
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "steam_error", message: "Failed to fetch inventory from Steam." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let inventoryData: any;
    try {
      const raw = await inventoryResponse.json();
      console.log("Raw response keys:", JSON.stringify(Object.keys(raw)));
      // steamcommunity.com puts assets/descriptions at top level
      // IEconService puts them under .response
      if (raw.response) {
        inventoryData = raw.response;
      } else {
        inventoryData = raw;
      }
    } catch {
      console.log("Could not parse inventory JSON — likely private profile");
      return new Response(
        JSON.stringify({ error: "private_profile", message: "Your Steam inventory appears to be private. Please make your profile and inventory visibility public.", items: [] }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // steamcommunity.com returns {success: false} for private profiles
    if (inventoryData.success === false) {
      return new Response(
        JSON.stringify({ error: "private_profile", message: "Your Steam inventory is private. Please set your inventory to Public in Steam Privacy Settings.", items: [] }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!inventoryData.assets && !inventoryData.descriptions) {
      return new Response(
        JSON.stringify({ items: [], total: 0, pricesMatched: 0, message: "Your CS2 inventory is empty." }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const assets: any[] = inventoryData.assets || [];
    const descriptions: any[] = inventoryData.descriptions || [];

    // Build description lookup by classid_instanceid
    const descMap = new Map<string, any>();
    for (const desc of descriptions) {
      descMap.set(`${desc.classid}_${desc.instanceid}`, desc);
    }

    // Parse items
    const items: any[] = [];
    const marketNames = new Set<string>();

    for (const asset of assets) {
      const desc = descMap.get(`${asset.classid}_${asset.instanceid}`);
      if (!desc) continue;

      const typeTag = desc.tags?.find((t: any) => t.category === "Type");
      const exteriorTag = desc.tags?.find((t: any) => t.category === "Exterior");
      const rarityTag = desc.tags?.find((t: any) => t.category === "Rarity");
      const qualityTag = desc.tags?.find((t: any) => t.category === "Quality");

      // Only include weapon skins — items that have an exterior tag or are knives/gloves
      const category = typeTag ? CATEGORY_MAP[typeTag.internal_name] : undefined;
      if (!exteriorTag && !category) continue;
      if (!exteriorTag && category !== "knives" && category !== "gloves") continue;

      const rarity = rarityTag ? RARITY_MAP[rarityTag.internal_name] || "milspec" : "milspec";
      const wearShort = exteriorTag ? WEAR_MAP[exteriorTag.localized_tag_name] || "FT" : undefined;
      const itemCategory = category || "rifles";
      const isStatTrak =
        qualityTag?.internal_name === "strange" || (desc.name || "").includes("StatTrak™");

      // Parse weapon and skin name
      const cleanName = (desc.name || "")
        .replace("★ StatTrak™ ", "")
        .replace("StatTrak™ ", "")
        .replace("★ ", "");
      const nameParts = cleanName.split(" | ");
      const weapon = nameParts[0] || "";
      const skinName = nameParts[1]?.replace(/ \(.*\)$/, "") || "";

      const imageUrl = `${STEAM_CDN}${desc.icon_url_large || desc.icon_url}`;

      if (desc.market_hash_name) {
        marketNames.add(desc.market_hash_name);
      }

      items.push({
        id: asset.assetid,
        name: desc.name,
        weapon,
        skinName,
        wear: wearShort || "FT",
        rarity,
        statTrak: isStatTrak,
        float: wearShort ? generateApproxFloat(wearShort) : undefined,
        tradable: desc.tradable === 1,
        tradeLockDays: desc.tradable === 1 ? 0 : 7,
        image: imageUrl,
        marketHashName: desc.market_hash_name || "",
        category: itemCategory,
        price: 0,
      });
    }

    console.log(`Parsed ${items.length} skin items from ${assets.length} total assets`);

    // Fetch bulk prices from csgotrader (free, updated daily, all CS2 prices in one file)
    let priceData: Record<string, any> = {};
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const priceRes = await fetch("https://prices.csgotrader.app/latest/prices_v6.json", {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (priceRes.ok) {
        priceData = await priceRes.json();
        console.log(`Loaded price data with ${Object.keys(priceData).length} entries`);
      } else {
        console.log(`Price API returned status ${priceRes.status}`);
      }
    } catch (e) {
      console.log("Bulk price fetch failed or timed out, continuing without prices:", e);
    }

    // Apply prices to items
    let pricesMatched = 0;
    for (const item of items) {
      const pd = priceData[item.marketHashName];
      if (pd) {
        const steamPrice =
          pd.steam?.last_24h || pd.steam?.last_7d || pd.steam?.last_30d || pd.steam?.last_90d;
        const buffPrice = pd.buff163?.starting_at?.price;
        const price = steamPrice || buffPrice || 0;
        if (price > 0) {
          item.price = price;
          pricesMatched++;
        }
      }
    }

    console.log(`Matched prices for ${pricesMatched}/${items.length} items`);

    // Sort by price descending
    items.sort((a: any, b: any) => b.price - a.price);

    return new Response(
      JSON.stringify({ items, total: items.length, pricesMatched }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Inventory error:", err);
    return new Response(
      JSON.stringify({ error: "internal", message: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

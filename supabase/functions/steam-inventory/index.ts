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

// Fallback price estimates by rarity when Steam Market API fails
const FALLBACK_PRICES: Record<string, [number, number]> = {
  consumer: [0.03, 0.50],
  industrial: [0.10, 2.00],
  milspec: [0.50, 8.00],
  restricted: [3.00, 40.00],
  classified: [10.00, 150.00],
  covert: [30.00, 500.00],
  contraband: [200.00, 2000.00],
};

function estimatePrice(rarity: string, isStatTrak: boolean, wear: string): number {
  const range = FALLBACK_PRICES[rarity] || [0.50, 5.00];
  // Deterministic-ish price based on rarity
  const mid = (range[0] + range[1]) / 2;
  let price = mid;
  
  // Wear multiplier
  const wearMultipliers: Record<string, number> = { FN: 1.5, MW: 1.2, FT: 1.0, WW: 0.8, BS: 0.6 };
  price *= wearMultipliers[wear] || 1.0;
  
  // StatTrak premium
  if (isStatTrak) price *= 1.4;
  
  return parseFloat(price.toFixed(2));
}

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

function parseStickers(desc: any): Array<{ name: string; image: string }> {
  const stickers: Array<{ name: string; image: string }> = [];
  
  // Method 1: Parse from descriptions array
  if (desc.descriptions) {
    for (const d of desc.descriptions) {
      if (d.value && d.value.includes("sticker_info")) {
        // Parse sticker images from HTML
        const imgRegex = /src="([^"]+)"/g;
        const nameRegex = /Sticker: ([^<]+)/g;
        let imgMatch;
        const images: string[] = [];
        while ((imgMatch = imgRegex.exec(d.value)) !== null) {
          images.push(imgMatch[1]);
        }
        let nameMatch;
        const names: string[] = [];
        while ((nameMatch = nameRegex.exec(d.value)) !== null) {
          names.push(nameMatch[1].trim());
        }
        // If no named stickers found, try generic parsing
        if (names.length === 0 && images.length > 0) {
          // Try to extract names from alt or title attributes
          const altRegex = /(?:alt|title)="([^"]+)"/g;
          let altMatch;
          while ((altMatch = altRegex.exec(d.value)) !== null) {
            names.push(altMatch[1].trim());
          }
        }
        for (let i = 0; i < images.length; i++) {
          stickers.push({
            name: names[i] || `Sticker ${i + 1}`,
            image: images[i],
          });
        }
      }
    }
  }
  
  // Method 2: Check sticker_info from market descriptions
  if (stickers.length === 0 && desc.descriptions) {
    for (const d of desc.descriptions) {
      if (d.value && (d.value.includes("<img") || d.value.includes("Sticker"))) {
        const stickerImgRegex = /<img[^>]+src="([^"]+)"[^>]*>/g;
        let match;
        while ((match = stickerImgRegex.exec(d.value)) !== null) {
          const imgUrl = match[1];
          if (imgUrl.includes("sticker") || imgUrl.includes("econ")) {
            stickers.push({ name: "Sticker", image: imgUrl });
          }
        }
      }
    }
  }
  
  return stickers;
}

function parseInventoryItems(assets: any[], descriptions: any[]) {
  const descMap = new Map<string, any>();
  for (const desc of descriptions) {
    descMap.set(`${desc.classid}_${desc.instanceid}`, desc);
  }

  const items: any[] = [];

  for (const asset of assets) {
    const desc = descMap.get(`${asset.classid}_${asset.instanceid}`);
    if (!desc) continue;

    const typeTag = desc.tags?.find((t: any) => t.category === "Type");
    const exteriorTag = desc.tags?.find((t: any) => t.category === "Exterior");
    const rarityTag = desc.tags?.find((t: any) => t.category === "Rarity");
    const qualityTag = desc.tags?.find((t: any) => t.category === "Quality");

    const category = typeTag ? CATEGORY_MAP[typeTag.internal_name] : undefined;
    if (!exteriorTag && !category) continue;
    if (!exteriorTag && category !== "knives" && category !== "gloves") continue;

    const rarity = rarityTag ? RARITY_MAP[rarityTag.internal_name] || "milspec" : "milspec";
    const wearShort = exteriorTag ? WEAR_MAP[exteriorTag.localized_tag_name] || "FT" : undefined;
    const itemCategory = category || "rifles";
    const isStatTrak =
      qualityTag?.internal_name === "strange" || (desc.name || "").includes("StatTrak™");

    const cleanName = (desc.name || "")
      .replace("★ StatTrak™ ", "")
      .replace("StatTrak™ ", "")
      .replace("★ ", "");
    const nameParts = cleanName.split(" | ");
    const weapon = nameParts[0] || "";
    const skinName = nameParts[1]?.replace(/ \(.*\)$/, "") || "";

    const imageUrl = `${STEAM_CDN}${desc.icon_url_large || desc.icon_url}`;
    
    // Parse stickers
    const stickers = parseStickers(desc);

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
      stickers,
    });
  }

  return items;
}

async function enrichPrices(items: any[]) {
  if (items.length === 0) return items;

  // Use Steam Community Market API for individual price lookups
  // Process in small batches with delays to avoid rate limiting
  const batchSize = 5;
  let matched = 0;

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    
    await Promise.all(batch.map(async (item) => {
      try {
        const encodedName = encodeURIComponent(item.marketHashName);
        const url = `https://steamcommunity.com/market/priceoverview/?appid=730&currency=1&market_hash_name=${encodedName}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Accept": "application/json",
          },
        });
        clearTimeout(timeout);
        
        if (res.ok) {
          const text = await res.text();
          if (!text.startsWith("<")) {
            const data = JSON.parse(text);
            if (data.success) {
              const priceStr = data.lowest_price || data.median_price || "";
              const price = parseFloat(priceStr.replace(/[^0-9.]/g, ""));
              if (price > 0) {
                item.price = price;
                matched++;
              }
            }
          }
        }
      } catch (e) {
        // Skip failed items silently
      }
    }));

    // Rate limit delay between batches
    if (i + batchSize < items.length) {
      await new Promise(r => setTimeout(r, 1500));
    }
  }

  console.log(`Matched prices for ${matched}/${items.length} items via Steam Market`);
  
  // Fill in fallback prices for items that didn't get market prices
  for (const item of items) {
    if (item.price === 0 || !item.price) {
      item.price = estimatePrice(item.rarity, item.statTrak, item.wear);
    }
  }
  
  return items;
}

async function fetchInventoryFromSteam(steamId: string, apiKey: string) {
  console.log(`Fetching inventory for: ${steamId}`);

  // Approach 1: Try steamcommunity.com with different URL formats
  const urls = [
    `https://steamcommunity.com/inventory/${steamId}/730/2?l=english&count=75`,
    `https://steamcommunity.com/profiles/${steamId}/inventory/json/730/2?l=english`,
  ];
  
  for (const url of urls) {
    try {
      console.log(`Trying: ${url}`);
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,application/json,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
          "Cache-Control": "no-cache",
          "Pragma": "no-cache",
        },
        redirect: "follow",
      });

      console.log(`Response status: ${res.status}, content-type: ${res.headers.get("content-type")}`);

      if (res.status === 403) {
        return { items: [], isPrivate: true, error: null };
      }

      if (res.ok) {
        const text = await res.text();
        console.log(`Response body preview: ${text.substring(0, 200)}`);
        
        let data: any;
        try {
          data = JSON.parse(text);
        } catch {
          console.log("Not JSON, skipping this URL");
          continue;
        }

        if (data.success === false) {
          return { items: [], isPrivate: true, error: null };
        }

        // Old format uses rgInventory/rgDescriptions, new format uses assets/descriptions
        const assets = data.assets || [];
        const descriptions = data.descriptions || [];
        
        if (assets.length === 0 && descriptions.length === 0) {
          // Try old format
          if (data.rgInventory && data.rgDescriptions) {
            console.log("Found old-format inventory data");
            const oldAssets = Object.values(data.rgInventory) as any[];
            const oldDescs = Object.values(data.rgDescriptions) as any[];
            if (oldAssets.length > 0) {
              const items = parseInventoryItems(oldAssets, oldDescs);
              return { items, isPrivate: false, error: null };
            }
          }
          continue;
        }

        console.log(`Got ${assets.length} assets, ${descriptions.length} descriptions`);
        const items = parseInventoryItems(assets, descriptions);
        return { items, isPrivate: false, error: null };
      }

      const errBody = await res.text();
      console.log(`Error body: ${errBody.substring(0, 200)}`);
    } catch (err) {
      console.log(`URL failed: ${err}`);
    }
  }

  // Approach 2: Steam Web API (IEconService - needs publisher key)
  const apiUrl = `https://api.steampowered.com/IEconService/GetInventoryItemsWithDescriptions/v1/?key=${apiKey}&steamid=${steamId}&appid=730&contextid=2&count=5000&get_descriptions=1`;
  
  try {
    const res = await fetch(apiUrl);
    console.log(`IEconService responded with status: ${res.status}`);
    if (!res.ok) {
      const errText = await res.text();
      console.error(`IEconService error body: ${errText}`);
      return { items: [], isPrivate: false, error: `Steam API returned ${res.status}` };
    }

    const data = await res.json();
    const response = data.response || {};
    console.log(`IEconService response keys: ${JSON.stringify(Object.keys(response))}, total_inventory_count: ${response.total_inventory_count}`);

    if (!response.assets && !response.descriptions) {
      if (Object.keys(response).length === 0 || response.total_inventory_count === undefined) {
        return { items: [], isPrivate: true, error: null };
      }
      return { items: [], isPrivate: false, error: null };
    }

    const items = parseInventoryItems(response.assets || [], response.descriptions || []);
    return { items, isPrivate: false, error: null };
  } catch (err) {
    console.error("Both Steam endpoints failed:", err);
    return { items: [], isPrivate: false, error: "Could not reach Steam servers" };
  }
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
      return new Response(
        JSON.stringify({ error: "config_error", message: "Steam API key not configured." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { items, isPrivate, error } = await fetchInventoryFromSteam(steam_id, STEAM_API_KEY);

    if (error) {
      return new Response(
        JSON.stringify({ error: "steam_error", message: error }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (isPrivate) {
      return new Response(
        JSON.stringify({
          error: "private_profile",
          message: "Your Steam inventory is private. Please set your inventory visibility to Public in Steam Privacy Settings.",
          items: [],
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Enrich with prices
    const enrichedItems = await enrichPrices(items);
    enrichedItems.sort((a: any, b: any) => b.price - a.price);

    return new Response(
      JSON.stringify({ items: enrichedItems, total: enrichedItems.length }),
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

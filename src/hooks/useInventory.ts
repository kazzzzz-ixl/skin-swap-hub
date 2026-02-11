import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./useAuth";
import type { Skin } from "@/data/mockSkins";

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

interface UseInventoryReturn {
  items: Skin[];
  loading: boolean;
  error: string | null;
  isPrivate: boolean;
  refetch: () => void;
}

async function fetchSteamInventory(steamId: string): Promise<{ items: any[]; isPrivate: boolean }> {
  // Fetch directly from steamcommunity.com (browser requests are not blocked)
  const url = `https://steamcommunity.com/inventory/${steamId}/730/2?l=english&count=5000`;
  const res = await fetch(url);

  if (res.status === 403 || res.status === 401) {
    return { items: [], isPrivate: true };
  }

  if (!res.ok) {
    throw new Error(`Steam returned status ${res.status}`);
  }

  let data: any;
  try {
    data = await res.json();
  } catch {
    return { items: [], isPrivate: true };
  }

  if (data.success === false || (!data.assets && !data.descriptions)) {
    // Could be private or empty
    if (data.success === false) return { items: [], isPrivate: true };
    return { items: [], isPrivate: false };
  }

  const assets: any[] = data.assets || [];
  const descriptions: any[] = data.descriptions || [];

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
    const isStatTrak = qualityTag?.internal_name === "strange" || (desc.name || "").includes("StatTrak™");

    const cleanName = (desc.name || "")
      .replace("★ StatTrak™ ", "")
      .replace("StatTrak™ ", "")
      .replace("★ ", "");
    const nameParts = cleanName.split(" | ");
    const weapon = nameParts[0] || "";
    const skinName = nameParts[1]?.replace(/ \(.*\)$/, "") || "";

    const imageUrl = `${STEAM_CDN}${desc.icon_url_large || desc.icon_url}`;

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

  return { items, isPrivate: false };
}

async function enrichPrices(items: any[]): Promise<any[]> {
  if (items.length === 0) return items;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const priceRes = await fetch("https://prices.csgotrader.app/latest/prices_v6.json", {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!priceRes.ok) return items;

    const priceData = await priceRes.json();

    for (const item of items) {
      const pd = priceData[item.marketHashName];
      if (pd) {
        const steamPrice = pd.steam?.last_24h || pd.steam?.last_7d || pd.steam?.last_30d || pd.steam?.last_90d;
        const buffPrice = pd.buff163?.starting_at?.price;
        const price = steamPrice || buffPrice || 0;
        if (price > 0) item.price = price;
      }
    }
  } catch (e) {
    console.log("Price enrichment failed, continuing without prices:", e);
  }

  return items;
}

export const useInventory = (): UseInventoryReturn => {
  const { profile } = useAuth();
  const [items, setItems] = useState<Skin[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);

  const fetchInventory = useCallback(async () => {
    if (!profile?.steam_id) return;

    setLoading(true);
    setError(null);
    setIsPrivate(false);

    try {
      const { items: rawItems, isPrivate: priv } = await fetchSteamInventory(profile.steam_id);

      if (priv) {
        setIsPrivate(true);
        setItems([]);
        return;
      }

      const enriched = await enrichPrices(rawItems);

      // Sort by price descending
      enriched.sort((a, b) => b.price - a.price);

      const skins: Skin[] = enriched.map((item) => ({
        id: item.id,
        name: item.name,
        weapon: item.weapon,
        skinName: item.skinName,
        wear: item.wear,
        price: item.price || 0,
        rarity: item.rarity || "milspec",
        statTrak: item.statTrak,
        float: item.float,
        tradeLockDays: item.tradeLockDays || 0,
        image: item.image,
        category: item.category,
        marketHashName: item.marketHashName,
        tradable: item.tradable,
      }));

      setItems(skins);
    } catch (err: any) {
      console.error("Inventory fetch error:", err);
      setError(err.message || "Failed to load inventory. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [profile?.steam_id]);

  useEffect(() => {
    if (profile?.steam_id) {
      fetchInventory();
    } else {
      setItems([]);
      setError(null);
      setIsPrivate(false);
    }
  }, [profile?.steam_id, fetchInventory]);

  return { items, loading, error, isPrivate, refetch: fetchInventory };
};

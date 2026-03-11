import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Skin } from "@/data/mockSkins";

// Well-known public CS2 inventory for site demo
// This is a placeholder Steam ID with a large public inventory
const SITE_STEAM_ID = "76561198084749846";

interface UseSiteInventoryReturn {
  items: Skin[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

let cachedItems: Skin[] | null = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const useSiteInventory = (): UseSiteInventoryReturn => {
  const [items, setItems] = useState<Skin[]>(cachedItems || []);
  const [loading, setLoading] = useState(!cachedItems);
  const [error, setError] = useState<string | null>(null);

  const fetchInventory = useCallback(async () => {
    // Use cache if fresh
    if (cachedItems && Date.now() - cacheTimestamp < CACHE_DURATION) {
      setItems(cachedItems);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("steam-inventory", {
        body: { steam_id: SITE_STEAM_ID },
      });

      if (fnError) {
        throw new Error(fnError.message || "Failed to fetch site inventory");
      }

      if (data?.error) {
        throw new Error(data.message || "Could not load site inventory");
      }

      const fetchedItems: Skin[] = (data?.items || []).map((item: any) => ({
        id: `site-${item.id}`,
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
        tradable: item.tradable !== false,
        stickers: item.stickers || [],
      }));

      // Sort by price descending
      fetchedItems.sort((a, b) => b.price - a.price);

      cachedItems = fetchedItems;
      cacheTimestamp = Date.now();
      setItems(fetchedItems);
    } catch (err: any) {
      console.error("Site inventory fetch error:", err);
      setError(err.message || "Failed to load site inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  return { items, loading, error, refetch: fetchInventory };
};

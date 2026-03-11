import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { Skin } from "@/data/mockSkins";

interface UseInventoryReturn {
  items: Skin[];
  loading: boolean;
  error: string | null;
  isPrivate: boolean;
  refetch: () => void;
}

async function fetchInventoryViaEdgeFunction(steamId: string): Promise<{
  items: Skin[];
  isPrivate: boolean;
  error: string | null;
}> {
  const { data, error } = await supabase.functions.invoke("steam-inventory", {
    body: { steam_id: steamId },
  });

  if (error) {
    return { items: [], isPrivate: false, error: error.message || "Failed to fetch inventory" };
  }

  if (data?.error === "private_profile") {
    return { items: [], isPrivate: true, error: null };
  }

  if (data?.error) {
    return { items: [], isPrivate: false, error: data.message || "Steam error" };
  }

  const items: Skin[] = (data?.items || []).map((item: any) => ({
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
    stickers: item.stickers || [],
  }));

  return { items, isPrivate: false, error: null };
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
      const result = await fetchInventoryViaEdgeFunction(profile.steam_id);

      if (result.error) {
        setError(result.error);
        setItems([]);
      } else if (result.isPrivate) {
        setIsPrivate(true);
        setItems([]);
      } else {
        setItems(result.items);
      }
    } catch (err: any) {
      console.error("Inventory fetch error:", err);
      setError(err.message || "Failed to load inventory");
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

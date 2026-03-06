import { useState, useMemo, useCallback } from "react";
import Navbar from "@/components/layout/Navbar";
import InventoryPanel from "@/components/trade/InventoryPanel";
import TradeSummary from "@/components/trade/TradeSummary";
import BalanceCard from "@/components/trade/BalanceCard";
import { useAuth } from "@/hooks/useAuth";
import { useInventory } from "@/hooks/useInventory";
import { useSiteInventory } from "@/hooks/useSiteInventory";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Trade = () => {
  const { user, profile, signInWithSteam, refreshProfile } = useAuth();
  const {
    items: userItems,
    loading: inventoryLoading,
    error: inventoryError,
    isPrivate,
    refetch,
  } = useInventory();
  const {
    items: siteItems,
    loading: siteLoading,
    error: siteError,
    refetch: refetchSite,
  } = useSiteInventory();

  const [selectedUserSkins, setSelectedUserSkins] = useState<string[]>([]);
  const [selectedSiteSkins, setSelectedSiteSkins] = useState<string[]>([]);
  const [tradeLoading, setTradeLoading] = useState(false);
  const [useBalance, setUseBalance] = useState(false);

  const toggleUserSkin = (id: string) => {
    setSelectedUserSkins((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const toggleSiteSkin = (id: string) => {
    setSelectedSiteSkins((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const userTotal = useMemo(
    () =>
      selectedUserSkins.reduce((sum, id) => {
        const skin = userItems.find((s) => s.id === id);
        return sum + (skin?.price || 0);
      }, 0),
    [selectedUserSkins, userItems]
  );

  const balanceAmount = profile?.balance ?? 0;

  const siteTotal = useMemo(
    () => {
      const itemsTotal = selectedSiteSkins.reduce((sum, id) => {
        const skin = siteItems.find((s) => s.id === id);
        return sum + (skin?.price || 0);
      }, 0);
      return itemsTotal;
    },
    [selectedSiteSkins, siteItems]
  );

  // When balance card is selected, it adds to userTotal (what user offers)
  const effectiveUserTotal = userTotal + (useBalance ? balanceAmount : 0);

  const executeTrade = useCallback(async () => {
    if (!user) {
      signInWithSteam();
      return;
    }

    setTradeLoading(true);
    try {
      const selectedUserItems = selectedUserSkins.map((id) => {
        const skin = userItems.find((s) => s.id === id);
        return { id, assetId: id, name: skin?.name, price: skin?.price || 0 };
      });

      const selectedSiteItems = selectedSiteSkins.map((id) => {
        const skin = siteItems.find((s) => s.id === id);
        return { id, assetId: id, name: skin?.name, price: skin?.price || 0 };
      });

      const { data, error } = await supabase.functions.invoke("execute-trade", {
        body: {
          userItems: selectedUserItems,
          siteItems: selectedSiteItems,
          userTotal,
          siteTotal,
        },
      });

      if (error) {
        // Try to parse the error body for structured errors
        const errorData = data || {};
        if (errorData.error === "no_trade_url") {
          toast.error("Trade URL Required", {
            description: errorData.message,
            action: {
              label: "Set Trade URL",
              onClick: () => window.open("/trade-url-guide", "_blank"),
            },
          });
          return;
        } else if (errorData.error === "insufficient_balance") {
          toast.error("Insufficient Balance", { description: errorData.message });
          return;
        } else if (errorData.error) {
          toast.error("Trade Failed", { description: errorData.message });
          return;
        }
        throw new Error(error.message || "Trade request failed");
      }

      if (data?.error) {
        // Handle specific errors
        if (data.error === "no_trade_url") {
          toast.error("Trade URL Required", {
            description: data.message,
            action: {
              label: "Set Trade URL",
              onClick: () => window.open("/trade-url-guide", "_blank"),
            },
          });
        } else if (data.error === "insufficient_balance") {
          toast.error("Insufficient Balance", { description: data.message });
        } else {
          toast.error("Trade Failed", { description: data.message });
        }
        return;
      }

      if (data?.success) {
        toast.success("Trade Offer Sent! 🎉", {
          description: data.message,
          duration: 8000,
        });

        // Clear selections
        setSelectedUserSkins([]);
        setSelectedSiteSkins([]);

        // Refresh profile to update balance
        await refreshProfile();
      }
    } catch (err: any) {
      console.error("Trade execution error:", err);
      toast.error("Trade Failed", {
        description: err.message || "Something went wrong. Please try again.",
      });
    } finally {
      setTradeLoading(false);
    }
  }, [user, selectedUserSkins, selectedSiteSkins, userItems, userTotal, siteTotal, signInWithSteam, refreshProfile]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
          {/* Left panel - Your Inventory */}
          <div className="flex-1 border-r border-border/50 flex flex-col min-w-0">
             <InventoryPanel
               title="Your Inventory"
               subtitle="Select items you want to trade away"
               skins={userItems}
               selectedSkins={selectedUserSkins}
               onToggleSkin={toggleUserSkin}
               totalValue={effectiveUserTotal}
               side="left"
               loading={inventoryLoading}
               error={inventoryError}
               isPrivate={isPrivate}
               onRefresh={refetch}
               requiresAuth={!user}
               onSignIn={signInWithSteam}
               extraCard={
                 user && balanceAmount > 0 ? (
                   <BalanceCard
                     balance={balanceAmount}
                     selected={useBalance}
                     onClick={() => setUseBalance(!useBalance)}
                   />
                 ) : undefined
               }
             />
          </div>

          {/* Center - Trade Summary */}
          <div className="w-full lg:w-[280px] border-b lg:border-b-0 lg:border-x border-border/50 bg-gradient-to-b from-card/80 to-background flex flex-col items-center justify-start overflow-y-auto">
             <TradeSummary
               userTotal={effectiveUserTotal}
               siteTotal={siteTotal}
               userSelectedCount={selectedUserSkins.length + (useBalance ? 1 : 0)}
               siteSelectedCount={selectedSiteSkins.length}
              onExecuteTrade={executeTrade}
              tradeLoading={tradeLoading}
              requiresAuth={!user}
              onSignIn={signInWithSteam}
              balance={user ? (profile?.balance ?? 0) : undefined}
            />
          </div>

          {/* Right panel - Our Inventory */}
          <div className="flex-1 flex flex-col min-w-0">
            <InventoryPanel
              title="Our Inventory"
              subtitle="Select items you want to receive"
              skins={siteItems}
              selectedSkins={selectedSiteSkins}
              onToggleSkin={toggleSiteSkin}
              totalValue={siteTotal}
              side="right"
              loading={siteLoading}
              error={siteError}
              onRefresh={refetchSite}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Trade;

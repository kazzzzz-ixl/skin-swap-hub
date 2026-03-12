import { useState, useMemo, useCallback, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import InventoryPanel from "@/components/trade/InventoryPanel";
import TradeSummary from "@/components/trade/TradeSummary";
import TradeFilters, { type TradeFilterState } from "@/components/trade/TradeFilters";
import BalanceCard from "@/components/trade/BalanceCard";
import TradeModal from "@/components/trade/TradeModal";
import OnboardingModal from "@/components/trade/OnboardingModal";
import { useAuth } from "@/hooks/useAuth";
import { useInventory } from "@/hooks/useInventory";
import { useSiteInventory } from "@/hooks/useSiteInventory";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Trade = () => {
  const { user, profile, signInWithSteam, refreshProfile } = useAuth();
  const { items: userItems, loading: inventoryLoading, error: inventoryError, isPrivate, refetch } = useInventory();
  const { items: siteItems, loading: siteLoading, error: siteError, refetch: refetchSite } = useSiteInventory();

  const [selectedUserSkins, setSelectedUserSkins] = useState<string[]>([]);
  const [selectedSiteSkins, setSelectedSiteSkins] = useState<string[]>([]);
  const [tradeLoading, setTradeLoading] = useState(false);
  const [useBalance, setUseBalance] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStatus, setModalStatus] = useState<"processing" | "success" | "idle">("idle");
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Shared filters
  const maxPrice = useMemo(() => Math.max(...[...userItems, ...siteItems].map((s) => s.price), 100), [userItems, siteItems]);
  const [filters, setFilters] = useState<TradeFilterState>({
    categoryFilter: "all",
    wearFilter: "all",
    rarityFilter: "all",
    sortBy: "price-desc",
    priceRange: [0, 10000],
  });

  // Update price range max when items load
  useEffect(() => {
    setFilters((f) => ({
      ...f,
      priceRange: [f.priceRange[0], Math.max(f.priceRange[1], Math.ceil(maxPrice))],
    }));
  }, [maxPrice]);

  // Onboarding
  useEffect(() => {
    if (user && profile && !profile.trade_url) {
      const dismissed = localStorage.getItem(`onboarding_dismissed_${user.id}`);
      if (!dismissed) setShowOnboarding(true);
    }
  }, [user, profile]);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    if (user) localStorage.setItem(`onboarding_dismissed_${user.id}`, "true");
    refreshProfile();
  };

  const handleOnboardingSkip = () => {
    setShowOnboarding(false);
    if (user) localStorage.setItem(`onboarding_dismissed_${user.id}`, "true");
  };

  const toggleUserSkin = (id: string) => setSelectedUserSkins((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  const toggleSiteSkin = (id: string) => setSelectedSiteSkins((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);

  const userTotal = useMemo(() => selectedUserSkins.reduce((sum, id) => { const s = userItems.find((x) => x.id === id); return sum + (s?.price || 0); }, 0), [selectedUserSkins, userItems]);
  const balanceAmount = profile?.balance ?? 0;
  const siteTotal = useMemo(() => selectedSiteSkins.reduce((sum, id) => { const s = siteItems.find((x) => x.id === id); return sum + (s?.price || 0); }, 0), [selectedSiteSkins, siteItems]);
  const effectiveUserTotal = userTotal + (useBalance ? balanceAmount : 0);

  const modalUserItems = useMemo(() => selectedUserSkins.map((id) => { const s = userItems.find((x) => x.id === id); return { id, name: s?.name, price: s?.price || 0, image: s?.image }; }), [selectedUserSkins, userItems]);
  const modalSiteItems = useMemo(() => selectedSiteSkins.map((id) => { const s = siteItems.find((x) => x.id === id); return { id, name: s?.name, price: s?.price || 0, image: s?.image }; }), [selectedSiteSkins, siteItems]);

  const executeTrade = useCallback(async () => {
    if (!user) { signInWithSteam(); return; }
    if (selectedUserSkins.length === 0 && selectedSiteSkins.length === 0) { toast.error("No items selected"); return; }

    setTradeLoading(true);
    setModalOpen(true);
    setModalStatus("processing");

    try {
      const selectedUserItems = selectedUserSkins.map((id) => { const s = userItems.find((x) => x.id === id); return { id, assetId: id, name: s?.name, price: s?.price || 0 }; });
      const selectedSiteItems = selectedSiteSkins.map((id) => { const s = siteItems.find((x) => x.id === id); return { id, assetId: id, name: s?.name, price: s?.price || 0 }; });

      const { data, error } = await supabase.functions.invoke("execute-trade", {
        body: { userItems: selectedUserItems, siteItems: selectedSiteItems, userTotal, siteTotal },
      });

      let errorData: any = data;
      if (error && !errorData) {
        try {
          const ctx = (error as any).context;
          if (ctx?.json) errorData = await ctx.json();
          else if (ctx?.text) { const text = await ctx.text(); try { errorData = JSON.parse(text); } catch {} }
        } catch {}
      }

      if (error || errorData?.error) {
        setModalOpen(false);
        setModalStatus("idle");
        const errCode = errorData?.error;
        const errMsg = errorData?.message || error?.message || "Trade request failed";

        if (errCode === "no_trade_url") {
          toast.error("Trade URL Required", { description: "Set your Trade URL in Settings before trading.", action: { label: "Go to Settings", onClick: () => window.location.assign("/settings") } });
        } else if (errCode === "insufficient_balance") {
          toast.error("Insufficient Balance", { description: errMsg });
        } else {
          toast.error("Trade Failed", { description: errMsg });
        }
        return;
      }

      if (data?.success) {
        setModalStatus("success");
        await refreshProfile();
        setTimeout(() => { setSelectedUserSkins([]); setSelectedSiteSkins([]); setUseBalance(false); }, 1000);
      }
    } catch (err: any) {
      console.error("Trade execution error:", err);
      setModalOpen(false);
      setModalStatus("idle");
      toast.error("Trade Failed", { description: err.message || "Something went wrong." });
    } finally {
      setTradeLoading(false);
    }
  }, [user, selectedUserSkins, selectedSiteSkins, userItems, siteItems, userTotal, siteTotal, signInWithSteam, refreshProfile]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
          {/* Left panel */}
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
              filters={filters}
              extraCard={
                user && balanceAmount > 0 ? (
                  <BalanceCard balance={balanceAmount} selected={useBalance} onClick={() => setUseBalance(!useBalance)} />
                ) : undefined
              }
            />
          </div>

          {/* Center - Trade Summary + Filters */}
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

            {/* Shared Filters */}
            <div className="w-full px-4 pb-4">
              <TradeFilters filters={filters} onFiltersChange={setFilters} maxPrice={maxPrice} />
            </div>
          </div>

          {/* Right panel */}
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
              filters={filters}
            />
          </div>
        </div>
      </main>

      <TradeModal open={modalOpen} status={modalStatus} userItems={modalUserItems} siteItems={modalSiteItems} onClose={() => { setModalOpen(false); setModalStatus("idle"); }} />
      {user && showOnboarding && <OnboardingModal open={showOnboarding} userId={user.id} onComplete={handleOnboardingComplete} onSkip={handleOnboardingSkip} />}
    </div>
  );
};

export default Trade;

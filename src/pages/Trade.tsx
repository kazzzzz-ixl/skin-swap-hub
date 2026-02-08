import { useState, useMemo } from "react";
import Navbar from "@/components/layout/Navbar";
import InventoryPanel from "@/components/trade/InventoryPanel";
import TradeSummary from "@/components/trade/TradeSummary";
import { siteInventory } from "@/data/mockSkins";
import { useAuth } from "@/hooks/useAuth";
import { useInventory } from "@/hooks/useInventory";

const Trade = () => {
  const { user, signInWithSteam } = useAuth();
  const {
    items: userItems,
    loading: inventoryLoading,
    error: inventoryError,
    isPrivate,
    refetch,
  } = useInventory();

  const [selectedUserSkins, setSelectedUserSkins] = useState<string[]>([]);
  const [selectedSiteSkins, setSelectedSiteSkins] = useState<string[]>([]);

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

  const siteTotal = useMemo(
    () =>
      selectedSiteSkins.reduce((sum, id) => {
        const skin = siteInventory.find((s) => s.id === id);
        return sum + (skin?.price || 0);
      }, 0),
    [selectedSiteSkins]
  );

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
              totalValue={userTotal}
              side="left"
              loading={inventoryLoading}
              error={inventoryError}
              isPrivate={isPrivate}
              onRefresh={refetch}
              requiresAuth={!user}
              onSignIn={signInWithSteam}
            />
          </div>

          {/* Center - Trade Summary */}
          <div className="w-full lg:w-[280px] border-b lg:border-b-0 lg:border-x border-border/50 bg-gradient-to-b from-card/80 to-background flex flex-col items-center justify-start overflow-y-auto">
            <TradeSummary
              userTotal={userTotal}
              siteTotal={siteTotal}
              userSelectedCount={selectedUserSkins.length}
              siteSelectedCount={selectedSiteSkins.length}
            />
          </div>

          {/* Right panel - Our Inventory */}
          <div className="flex-1 flex flex-col min-w-0">
            <InventoryPanel
              title="Our Inventory"
              subtitle="Select items you want to receive"
              skins={siteInventory}
              selectedSkins={selectedSiteSkins}
              onToggleSkin={toggleSiteSkin}
              totalValue={siteTotal}
              side="right"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Trade;

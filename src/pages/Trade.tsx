import { useState, useMemo } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import InventoryPanel from "@/components/trade/InventoryPanel";
import TradeSummary from "@/components/trade/TradeSummary";
import { userInventory, siteInventory } from "@/data/mockSkins";

const Trade = () => {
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
        const skin = userInventory.find((s) => s.id === id);
        return sum + (skin?.price || 0);
      }, 0),
    [selectedUserSkins]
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
          {/* Left panel - Your Offer */}
          <div className="flex-1 border-r border-border flex flex-col min-w-0">
            <InventoryPanel
              title="You Offer"
              subtitle="Add items you want to trade with us"
              skins={userInventory}
              selectedSkins={selectedUserSkins}
              onToggleSkin={toggleUserSkin}
              totalValue={userTotal}
              side="left"
            />
          </div>

          {/* Center - Trade Summary */}
          <div className="w-full lg:w-[260px] border-b lg:border-b-0 lg:border-r border-border bg-card/50 flex flex-col items-center justify-start overflow-y-auto">
            <TradeSummary
              userTotal={userTotal}
              siteTotal={siteTotal}
              userSelectedCount={selectedUserSkins.length}
              siteSelectedCount={selectedSiteSkins.length}
            />
          </div>

          {/* Right panel - You Receive */}
          <div className="flex-1 flex flex-col min-w-0">
            <InventoryPanel
              title="You Receive"
              subtitle="Add items you want to receive from us"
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

import { useState, useMemo, ReactNode } from "react";
import { Search, RefreshCw, Loader2, AlertTriangle, ShieldAlert, LogIn } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import SkinCard from "./SkinCard";
import type { Skin } from "@/data/mockSkins";
import { cn } from "@/lib/utils";
import type { TradeFilterState } from "./TradeFilters";

interface InventoryPanelProps {
  title: string;
  subtitle: string;
  skins: Skin[];
  selectedSkins: string[];
  onToggleSkin: (skinId: string) => void;
  totalValue: number;
  side: "left" | "right";
  loading?: boolean;
  error?: string | null;
  isPrivate?: boolean;
  onRefresh?: () => void;
  requiresAuth?: boolean;
  onSignIn?: () => void;
  extraCard?: ReactNode;
  filters?: TradeFilterState;
}

const InventoryPanel = ({
  title,
  subtitle,
  skins,
  selectedSkins,
  onToggleSkin,
  totalValue,
  side,
  loading,
  error,
  isPrivate,
  onRefresh,
  requiresAuth,
  onSignIn,
  extraCard,
  filters,
}: InventoryPanelProps) => {
  const [search, setSearch] = useState("");

  const filteredSkins = useMemo(() => {
    let result = skins.filter((skin) => {
      const matchesSearch = skin.name.toLowerCase().includes(search.toLowerCase());
      if (!filters) return matchesSearch;
      const matchesCategory = filters.categoryFilter === "all" || skin.category === filters.categoryFilter;
      const matchesWear = filters.wearFilter === "all" || skin.wear === filters.wearFilter;
      const matchesRarity = filters.rarityFilter === "all" || skin.rarity === filters.rarityFilter;
      const matchesPrice = skin.price >= filters.priceRange[0] && skin.price <= filters.priceRange[1];
      return matchesSearch && matchesCategory && matchesWear && matchesRarity && matchesPrice;
    });

    const sortBy = filters?.sortBy || "price-desc";
    result.sort((a, b) => {
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "price-asc") return a.price - b.price;
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [skins, search, filters]);

  const selectedCount = selectedSkins.length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/90 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className={cn("w-2 h-2 rounded-full", side === "left" ? "bg-neon-cyan" : "bg-neon-pink")} />
          <span className="text-sm font-display font-bold text-foreground uppercase tracking-wider">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Total:</span>
          <span className={cn("text-sm font-bold font-display", side === "left" ? "text-neon-cyan" : "text-neon-pink")}>
            ${totalValue.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Subtitle */}
      <div className="text-center py-1.5 border-b border-border/30 bg-secondary/20">
        <p className="text-[11px] text-muted-foreground">{subtitle}</p>
      </div>

      {/* Private profile warning */}
      {isPrivate && (
        <div className="mx-3 mt-3 p-3 rounded-lg bg-neon-orange/10 border border-neon-orange/30 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-neon-orange shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-neon-orange">Inventory is Private</p>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Please make your Steam profile and game details <strong className="text-foreground">public</strong>, then refresh.
            </p>
            {onRefresh && (
              <Button variant="ghost" size="sm" className="text-xs text-neon-orange hover:bg-neon-orange/10 h-7 mt-1 gap-1.5" onClick={onRefresh}>
                <RefreshCw className="h-3 w-3" /> Refresh
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Auth required */}
      {requiresAuth && !loading && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <LogIn className="h-7 w-7 text-primary" />
          </div>
          <h3 className="text-base font-display font-bold text-foreground mb-2">Sign In to View Your Inventory</h3>
          <p className="text-xs text-muted-foreground mb-5 max-w-[240px] leading-relaxed">
            Connect your Steam account to load your CS2 skins and start trading.
          </p>
          {onSignIn && (
            <Button onClick={onSignIn} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              <LogIn className="h-4 w-4" /> Sign in with Steam
            </Button>
          )}
        </div>
      )}

      {/* Content */}
      {!requiresAuth && (
        <>
          {/* Search bar only */}
          <div className="px-3 py-2 border-b border-border/30 bg-card/40">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search skins..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8 text-xs bg-secondary/50 border-border/50 focus:border-primary/50"
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                className={cn("h-8 w-8 shrink-0 hover:text-primary", loading && "animate-spin")}
                title="Refresh"
                onClick={onRefresh}
                disabled={loading}
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Skin grid */}
          <div className="flex-1 overflow-y-auto p-3">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                <p className="text-sm font-medium">Loading inventory...</p>
                <p className="text-xs opacity-60 mt-1">Fetching skins &amp; prices from Steam</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                <AlertTriangle className="h-10 w-10 text-destructive mb-3" />
                <p className="text-sm font-medium text-foreground mb-1">Failed to Load</p>
                <p className="text-xs text-muted-foreground mb-4 max-w-[240px]">{error}</p>
                {onRefresh && (
                  <Button variant="outline" size="sm" onClick={onRefresh} className="gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5" /> Retry
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2.5">
                  {extraCard}
                  {filteredSkins.map((skin) => (
                    <SkinCard
                      key={skin.id}
                      skin={skin}
                      selected={selectedSkins.includes(skin.id)}
                      onClick={() => onToggleSkin(skin.id)}
                      showTradeLock={side === "right"}
                    />
                  ))}
                </div>

                {filteredSkins.length === 0 && !isPrivate && (
                  <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <Search className="h-10 w-10 mb-3 opacity-30" />
                    <p className="text-sm font-medium">No items found</p>
                    <p className="text-xs opacity-60 mt-1">Try adjusting your filters</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom bar */}
          <div className="px-4 py-2.5 border-t border-border bg-card/90 backdrop-blur-sm flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{selectedCount}</span> selected · {filteredSkins.length} items
            </span>
            <div className="flex items-center gap-2">
              {selectedCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-destructive/80 hover:text-destructive h-7"
                  onClick={() => {
                    selectedSkins.forEach((id) => {
                      if (skins.find((s) => s.id === id)) onToggleSkin(id);
                    });
                  }}
                >
                  Clear
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-primary h-7 hover:bg-primary/10"
                onClick={() => {
                  filteredSkins.forEach((s) => {
                    if (!selectedSkins.includes(s.id)) onToggleSkin(s.id);
                  });
                }}
              >
                Select All
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default InventoryPanel;

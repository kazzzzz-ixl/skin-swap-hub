import { useState, useMemo, ReactNode } from "react";
import { Search, RefreshCw, Loader2, AlertTriangle, ShieldAlert, LogIn } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import SkinCard from "./SkinCard";
import type { Skin } from "@/data/mockSkins";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import SkinCard from "./SkinCard";
import type { Skin, SkinWear, SkinRarity } from "@/data/mockSkins";
import { cn } from "@/lib/utils";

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
  /** Pre-filtered skins from shared filters — if provided, skip internal filtering */
  filteredSkins?: Skin[];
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
}: InventoryPanelProps) => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"price-desc" | "price-asc" | "name">("price-desc");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [wearFilter, setWearFilter] = useState<string>("all");
  const [rarityFilter, setRarityFilter] = useState<string>("all");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const maxPrice = useMemo(() => Math.max(...skins.map((s) => s.price), 100), [skins]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice]);

  const filteredSkins = useMemo(() => {
    let result = skins.filter((skin) => {
      const matchesSearch = skin.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || skin.category === categoryFilter;
      const matchesWear = wearFilter === "all" || skin.wear === wearFilter;
      const matchesRarity = rarityFilter === "all" || skin.rarity === rarityFilter;
      const matchesPrice = skin.price >= priceRange[0] && skin.price <= priceRange[1];
      return matchesSearch && matchesCategory && matchesWear && matchesRarity && matchesPrice;
    });

    result.sort((a, b) => {
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "price-asc") return a.price - b.price;
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [skins, search, sortBy, categoryFilter, wearFilter, rarityFilter, priceRange]);

  const selectedCount = selectedSkins.length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/90 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              side === "left" ? "bg-neon-cyan" : "bg-neon-pink"
            )}
          />
          <span className="text-sm font-display font-bold text-foreground uppercase tracking-wider">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Total:</span>
          <span className={cn(
            "text-sm font-bold font-display",
            side === "left" ? "text-neon-cyan" : "text-neon-pink"
          )}>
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
              We need access to your inventory to display your skins. Please make your Steam profile and game details <strong className="text-foreground">public</strong> in your Steam Privacy Settings, then refresh.
            </p>
            {onRefresh && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-neon-orange hover:bg-neon-orange/10 h-7 mt-1 gap-1.5"
                onClick={onRefresh}
              >
                <RefreshCw className="h-3 w-3" />
                Refresh Inventory
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Auth required prompt */}
      {requiresAuth && !loading && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <LogIn className="h-7 w-7 text-primary" />
          </div>
          <h3 className="text-base font-display font-bold text-foreground mb-2">
            Sign In to View Your Inventory
          </h3>
          <p className="text-xs text-muted-foreground mb-5 max-w-[240px] leading-relaxed">
            Connect your Steam account to load your CS2 skins and start trading.
          </p>
          {onSignIn && (
            <Button
              onClick={onSignIn}
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
            >
              <LogIn className="h-4 w-4" />
              Sign in with Steam
            </Button>
          )}
        </div>
      )}

      {/* Show content only when not requiring auth */}
      {!requiresAuth && (
        <>
          {/* Search + Quick filters */}
          <div className="px-3 py-2 border-b border-border/30 space-y-2 bg-card/40">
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
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-8 w-8 shrink-0 transition-colors",
                  showAdvancedFilters ? "text-primary bg-primary/10" : "hover:text-primary"
                )}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                title="Filters"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Main filter row */}
            <div className="flex items-center gap-1.5">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 flex-1 min-w-0">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="rifles">Rifles</SelectItem>
                  <SelectItem value="pistols">Pistols</SelectItem>
                  <SelectItem value="smgs">SMGs</SelectItem>
                  <SelectItem value="heavy">Heavy</SelectItem>
                  <SelectItem value="knives">Knives</SelectItem>
                  <SelectItem value="gloves">Gloves</SelectItem>
                </SelectContent>
              </Select>

              <Select value={wearFilter} onValueChange={setWearFilter}>
                <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 flex-1 min-w-0">
                  <SelectValue placeholder="Wear" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Wear</SelectItem>
                  <SelectItem value="FN">Factory New</SelectItem>
                  <SelectItem value="MW">Minimal Wear</SelectItem>
                  <SelectItem value="FT">Field-Tested</SelectItem>
                  <SelectItem value="WW">Well-Worn</SelectItem>
                  <SelectItem value="BS">Battle-Scarred</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 w-[90px]">
                  <ArrowUpDown className="h-3 w-3 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price-desc">Price ↓</SelectItem>
                  <SelectItem value="price-asc">Price ↑</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Advanced filters (collapsible) */}
            {showAdvancedFilters && (
              <div className="space-y-2 pt-1 border-t border-border/20">
                {/* Rarity filter */}
                <div className="flex items-center gap-1.5">
                  <Select value={rarityFilter} onValueChange={setRarityFilter}>
                    <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 flex-1">
                      <SelectValue placeholder="Rarity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Rarities</SelectItem>
                      <SelectItem value="consumer">Consumer</SelectItem>
                      <SelectItem value="industrial">Industrial</SelectItem>
                      <SelectItem value="milspec">Mil-Spec</SelectItem>
                      <SelectItem value="restricted">Restricted</SelectItem>
                      <SelectItem value="classified">Classified</SelectItem>
                      <SelectItem value="covert">Covert</SelectItem>
                      <SelectItem value="contraband">Contraband</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price range slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground font-medium">Price Range</span>
                    <span className="text-[10px] text-muted-foreground">
                      ${priceRange[0].toFixed(0)} - ${priceRange[1].toFixed(0)}
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={Math.ceil(maxPrice)}
                    step={1}
                    value={priceRange}
                    onValueChange={(v) => setPriceRange(v as [number, number])}
                    className="py-1"
                  />
                </div>
              </div>
            )}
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
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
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

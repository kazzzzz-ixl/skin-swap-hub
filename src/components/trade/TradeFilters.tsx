import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface TradeFilterState {
  categoryFilter: string;
  wearFilter: string;
  rarityFilter: string;
  sortBy: "price-desc" | "price-asc" | "name";
  priceRange: [number, number];
}

interface TradeFiltersProps {
  filters: TradeFilterState;
  onFiltersChange: (filters: TradeFilterState) => void;
  maxPrice: number;
}

const TradeFilters = ({ filters, onFiltersChange, maxPrice }: TradeFiltersProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const update = (partial: Partial<TradeFilterState>) => {
    onFiltersChange({ ...filters, ...partial });
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
          <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
            Filters
          </span>
        </div>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={cn(
            "text-[10px] font-medium transition-colors",
            showAdvanced ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {showAdvanced ? "Less" : "More"}
        </button>
      </div>

      {/* Category */}
      <Select value={filters.categoryFilter} onValueChange={(v) => update({ categoryFilter: v })}>
        <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 w-full">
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

      {/* Wear */}
      <Select value={filters.wearFilter} onValueChange={(v) => update({ wearFilter: v })}>
        <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 w-full">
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

      {/* Sort */}
      <Select value={filters.sortBy} onValueChange={(v) => update({ sortBy: v as TradeFilterState["sortBy"] })}>
        <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 w-full">
          <ArrowUpDown className="h-3 w-3 mr-1" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="price-desc">Price: High → Low</SelectItem>
          <SelectItem value="price-asc">Price: Low → High</SelectItem>
          <SelectItem value="name">Name A-Z</SelectItem>
        </SelectContent>
      </Select>

      {/* Advanced */}
      {showAdvanced && (
        <>
          {/* Rarity */}
          <Select value={filters.rarityFilter} onValueChange={(v) => update({ rarityFilter: v })}>
            <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border/50 w-full">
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

          {/* Price range */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground font-medium">Price</span>
              <span className="text-[10px] text-muted-foreground">
                ${filters.priceRange[0]} - ${filters.priceRange[1]}
              </span>
            </div>
            <Slider
              min={0}
              max={Math.ceil(maxPrice)}
              step={1}
              value={filters.priceRange}
              onValueChange={(v) => update({ priceRange: v as [number, number] })}
              className="py-1"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default TradeFilters;

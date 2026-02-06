import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, ArrowUpDown, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SkinCard from "./SkinCard";
import type { Skin, SkinWear } from "@/data/mockSkins";

interface InventoryPanelProps {
  title: string;
  subtitle: string;
  skins: Skin[];
  selectedSkins: string[];
  onToggleSkin: (skinId: string) => void;
  totalValue: number;
  side: "left" | "right";
}

const InventoryPanel = ({
  title,
  subtitle,
  skins,
  selectedSkins,
  onToggleSkin,
  totalValue,
  side,
}: InventoryPanelProps) => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"price-desc" | "price-asc" | "name">("price-desc");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [wearFilter, setWearFilter] = useState<string>("all");

  const filteredSkins = useMemo(() => {
    let result = skins.filter((skin) => {
      const matchesSearch = skin.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || skin.category === categoryFilter;
      const matchesWear = wearFilter === "all" || skin.wear === wearFilter;
      return matchesSearch && matchesCategory && matchesWear;
    });

    result.sort((a, b) => {
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "price-asc") return a.price - b.price;
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [skins, search, sortBy, categoryFilter, wearFilter]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/80">
        <div className="flex items-center gap-2">
          <span className="text-sm font-display font-semibold text-foreground">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-primary">
            ${totalValue.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Subtitle */}
      <div className="text-center py-2 border-b border-border/50">
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>

      {/* Filters bar */}
      <div className="px-3 py-2 border-b border-border/50 space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search inventory..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 text-xs bg-secondary/50 border-border"
            />
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" title="Refresh">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border flex-1">
              <SlidersHorizontal className="h-3 w-3 mr-1" />
              <SelectValue placeholder="Category" />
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
            <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border flex-1">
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
            <SelectTrigger className="h-7 text-[11px] bg-secondary/50 border-border w-24">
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
      </div>

      {/* Skin grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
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

        {filteredSkins.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Search className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm">No items found</p>
          </div>
        )}
      </div>

      {/* Bottom bar with total & select all */}
      <div className="px-4 py-2 border-t border-border bg-card/80 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {selectedSkins.length} selected · {filteredSkins.length} items
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-primary h-7"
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
  );
};

export default InventoryPanel;

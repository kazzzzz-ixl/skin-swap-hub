import { useState, useMemo } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Search, SlidersHorizontal, ArrowUpDown, ShoppingBag, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import SkinCard from "@/components/trade/SkinCard";
import { useSiteInventory } from "@/hooks/useSiteInventory";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

const Marketplace = () => {
  const { items: siteInventory, loading: siteLoading, error: siteError } = useSiteInventory();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"price-desc" | "price-asc" | "name">("price-desc");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [wearFilter, setWearFilter] = useState<string>("all");
  const [rarityFilter, setRarityFilter] = useState<string>("all");

  const filteredSkins = useMemo(() => {
    let result = siteInventory.filter((skin) => {
      const matchesSearch = skin.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || skin.category === categoryFilter;
      const matchesWear = wearFilter === "all" || skin.wear === wearFilter;
      const matchesRarity = rarityFilter === "all" || skin.rarity === rarityFilter;
      return matchesSearch && matchesCategory && matchesWear && matchesRarity;
    });

    result.sort((a, b) => {
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "price-asc") return a.price - b.price;
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [siteInventory, search, sortBy, categoryFilter, wearFilter, rarityFilter]);

  const totalValue = filteredSkins.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
                <ShoppingBag className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Marketplace</span>
              </div>
              <h1 className="text-4xl font-display font-bold text-foreground mb-2">
                Browse Our Inventory
              </h1>
              <p className="text-muted-foreground">
                {filteredSkins.length} items available · Total value: ${totalValue.toFixed(2)}
              </p>
            </div>
            <Link to="/trade">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                Go to Trade
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 mb-6 p-4 bg-card border border-border rounded-lg">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search skins..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-secondary/50 border-border"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[140px] bg-secondary/50 border-border">
                <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" />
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
              <SelectTrigger className="w-[140px] bg-secondary/50 border-border">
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

            <Select value={rarityFilter} onValueChange={setRarityFilter}>
              <SelectTrigger className="w-[140px] bg-secondary/50 border-border">
                <SelectValue placeholder="Rarity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Rarity</SelectItem>
                <SelectItem value="consumer">Consumer</SelectItem>
                <SelectItem value="industrial">Industrial</SelectItem>
                <SelectItem value="milspec">Mil-Spec</SelectItem>
                <SelectItem value="restricted">Restricted</SelectItem>
                <SelectItem value="classified">Classified</SelectItem>
                <SelectItem value="covert">Covert</SelectItem>
                <SelectItem value="contraband">Contraband</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-[130px] bg-secondary/50 border-border">
                <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price-desc">Price: High</SelectItem>
                <SelectItem value="price-asc">Price: Low</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {siteLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <p className="text-lg font-medium">Loading inventory...</p>
              <p className="text-sm">Fetching skins & prices from Steam</p>
            </div>
          ) : siteError ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Search className="h-12 w-12 mb-4 opacity-40" />
              <p className="text-lg font-medium">Failed to load inventory</p>
              <p className="text-sm">{siteError}</p>
            </div>
          ) : (
            <>
              {/* Skin grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                {filteredSkins.map((skin) => (
                  <SkinCard key={skin.id} skin={skin} showTradeLock />
                ))}
              </div>

              {filteredSkins.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                  <Search className="h-12 w-12 mb-4 opacity-40" />
                  <p className="text-lg font-medium">No skins match your filters</p>
                  <p className="text-sm">Try adjusting your search or filter criteria</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Marketplace;

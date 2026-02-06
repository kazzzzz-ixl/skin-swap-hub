import { motion } from "framer-motion";
import { Lock, Star } from "lucide-react";
import type { Skin } from "@/data/mockSkins";
import { cn } from "@/lib/utils";

interface SkinCardProps {
  skin: Skin;
  selected?: boolean;
  onClick?: () => void;
  showTradeLock?: boolean;
}

const rarityBorderColors: Record<string, string> = {
  consumer: "border-rarity-consumer/50",
  industrial: "border-rarity-industrial/50",
  milspec: "border-rarity-milspec/50",
  restricted: "border-rarity-restricted/50",
  classified: "border-rarity-classified/50",
  covert: "border-rarity-covert/50",
  contraband: "border-rarity-contraband/50",
};

const rarityBottomColors: Record<string, string> = {
  consumer: "bg-rarity-consumer",
  industrial: "bg-rarity-industrial",
  milspec: "bg-rarity-milspec",
  restricted: "bg-rarity-restricted",
  classified: "bg-rarity-classified",
  covert: "bg-rarity-covert",
  contraband: "bg-rarity-contraband",
};

const SkinCard = ({ skin, selected, onClick, showTradeLock }: SkinCardProps) => {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "relative cursor-pointer rounded-lg border bg-card overflow-hidden transition-all group",
        rarityBorderColors[skin.rarity],
        selected
          ? "ring-2 ring-primary border-primary shadow-[0_0_15px_hsl(var(--primary)/0.3)]"
          : "hover:border-muted-foreground/30"
      )}
    >
      {/* Rarity strip at bottom */}
      <div className={cn("absolute bottom-0 left-0 right-0 h-0.5", rarityBottomColors[skin.rarity])} />

      {/* StatTrak badge */}
      {skin.statTrak && (
        <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-neon-orange/20 border border-neon-orange/40 rounded text-[9px] font-bold text-neon-orange">
          ST™
        </div>
      )}

      {/* Trade lock badge */}
      {showTradeLock && skin.tradeLockDays && skin.tradeLockDays > 0 && (
        <div className="absolute top-1 right-1 flex items-center gap-0.5 px-1 py-0.5 bg-muted/80 rounded text-[9px] text-muted-foreground">
          <Lock className="h-2.5 w-2.5" />
          {skin.tradeLockDays}d
        </div>
      )}

      {/* Skin image placeholder */}
      <div className="h-20 flex items-center justify-center p-2 bg-secondary/30">
        <div className="text-2xl opacity-50 group-hover:opacity-80 transition-opacity">
          {skin.category === "knives" ? "🔪" : skin.category === "gloves" ? "🧤" : "🔫"}
        </div>
      </div>

      {/* Info */}
      <div className="p-2 space-y-0.5">
        <p className="text-[11px] text-muted-foreground truncate leading-tight">{skin.name}</p>
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-foreground">${skin.price.toFixed(2)}</span>
          <span className="text-[10px] text-muted-foreground font-medium">{skin.wear}</span>
        </div>
      </div>

      {/* Selected checkmark */}
      {selected && (
        <div className="absolute top-1 right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
          <Star className="h-3 w-3 text-primary-foreground" />
        </div>
      )}
    </motion.div>
  );
};

export default SkinCard;

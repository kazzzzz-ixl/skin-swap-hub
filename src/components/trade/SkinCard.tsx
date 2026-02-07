import { motion } from "framer-motion";
import { Lock, Check } from "lucide-react";
import type { Skin } from "@/data/mockSkins";
import { cn } from "@/lib/utils";

interface SkinCardProps {
  skin: Skin;
  selected?: boolean;
  onClick?: () => void;
  showTradeLock?: boolean;
}

const rarityGlowStyles: Record<string, string> = {
  consumer: "shadow-[0_0_8px_hsl(var(--rarity-consumer)/0.3)] hover:shadow-[0_0_16px_hsl(var(--rarity-consumer)/0.5)]",
  industrial: "shadow-[0_0_8px_hsl(var(--rarity-industrial)/0.3)] hover:shadow-[0_0_16px_hsl(var(--rarity-industrial)/0.5)]",
  milspec: "shadow-[0_0_8px_hsl(var(--rarity-milspec)/0.3)] hover:shadow-[0_0_16px_hsl(var(--rarity-milspec)/0.5)]",
  restricted: "shadow-[0_0_8px_hsl(var(--rarity-restricted)/0.3)] hover:shadow-[0_0_16px_hsl(var(--rarity-restricted)/0.5)]",
  classified: "shadow-[0_0_8px_hsl(var(--rarity-classified)/0.3)] hover:shadow-[0_0_16px_hsl(var(--rarity-classified)/0.5)]",
  covert: "shadow-[0_0_8px_hsl(var(--rarity-covert)/0.3)] hover:shadow-[0_0_16px_hsl(var(--rarity-covert)/0.5)]",
  contraband: "shadow-[0_0_8px_hsl(var(--rarity-contraband)/0.3)] hover:shadow-[0_0_16px_hsl(var(--rarity-contraband)/0.5)]",
};

const rarityBorderColors: Record<string, string> = {
  consumer: "border-rarity-consumer/40",
  industrial: "border-rarity-industrial/40",
  milspec: "border-rarity-milspec/40",
  restricted: "border-rarity-restricted/40",
  classified: "border-rarity-classified/40",
  covert: "border-rarity-covert/40",
  contraband: "border-rarity-contraband/40",
};

const rarityStripColors: Record<string, string> = {
  consumer: "bg-rarity-consumer",
  industrial: "bg-rarity-industrial",
  milspec: "bg-rarity-milspec",
  restricted: "bg-rarity-restricted",
  classified: "bg-rarity-classified",
  covert: "bg-rarity-covert",
  contraband: "bg-rarity-contraband",
};

const rarityBgGradients: Record<string, string> = {
  consumer: "from-rarity-consumer/5 to-transparent",
  industrial: "from-rarity-industrial/5 to-transparent",
  milspec: "from-rarity-milspec/5 to-transparent",
  restricted: "from-rarity-restricted/8 to-transparent",
  classified: "from-rarity-classified/8 to-transparent",
  covert: "from-rarity-covert/10 to-transparent",
  contraband: "from-rarity-contraband/10 to-transparent",
};

const SkinCard = ({ skin, selected, onClick, showTradeLock }: SkinCardProps) => {
  return (
    <motion.div
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={cn(
        "relative cursor-pointer rounded-xl border-2 bg-card overflow-hidden transition-all duration-200 group",
        rarityBorderColors[skin.rarity],
        rarityGlowStyles[skin.rarity],
        selected
          ? "ring-2 ring-primary border-primary shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
          : "hover:border-opacity-80"
      )}
    >
      {/* Rarity gradient background */}
      <div className={cn("absolute inset-0 bg-gradient-to-t pointer-events-none", rarityBgGradients[skin.rarity])} />

      {/* Rarity strip at bottom */}
      <div className={cn("absolute bottom-0 left-0 right-0 h-[3px]", rarityStripColors[skin.rarity])} />

      {/* StatTrak badge */}
      {skin.statTrak && (
        <div className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 bg-neon-orange/20 border border-neon-orange/50 rounded-md text-[9px] font-bold text-neon-orange tracking-wider">
          ST™
        </div>
      )}

      {/* Trade lock badge */}
      {showTradeLock && skin.tradeLockDays && skin.tradeLockDays > 0 && (
        <div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-0.5 px-1.5 py-0.5 bg-muted/90 backdrop-blur-sm rounded-md text-[9px] text-muted-foreground font-medium">
          <Lock className="h-2.5 w-2.5" />
          {skin.tradeLockDays}d
        </div>
      )}

      {/* Selected checkmark */}
      {selected && (
        <div className="absolute top-1.5 right-1.5 z-10 w-5 h-5 bg-primary rounded-full flex items-center justify-center shadow-lg">
          <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />
        </div>
      )}

      {/* Skin image area */}
      <div className="h-[72px] flex items-center justify-center p-2 relative">
        <div className="text-3xl opacity-40 group-hover:opacity-70 transition-all duration-300 group-hover:scale-110">
          {skin.category === "knives" ? "🔪" : skin.category === "gloves" ? "🧤" : "🔫"}
        </div>
      </div>

      {/* Info section */}
      <div className="px-2 pb-2.5 pt-1 space-y-1 relative">
        {/* Weapon type */}
        <p className="text-[10px] text-muted-foreground truncate leading-tight font-medium uppercase tracking-wide">
          {skin.weapon}
        </p>
        {/* Skin name */}
        <p className="text-[11px] text-foreground truncate leading-tight font-semibold">
          {skin.skinName}
        </p>
        {/* Price & wear row */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-sm font-bold text-foreground">${skin.price.toFixed(2)}</span>
          <span className="text-[9px] text-muted-foreground font-semibold bg-secondary/60 px-1.5 py-0.5 rounded">
            {skin.wear}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default SkinCard;

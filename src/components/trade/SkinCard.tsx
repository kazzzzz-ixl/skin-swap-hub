import { motion } from "framer-motion";
import { Lock, Check } from "lucide-react";
import type { Skin } from "@/data/mockSkins";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  const stickers = (skin as any).stickers as Array<{ name: string; image: string }> | undefined;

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
        <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 bg-neon-orange/20 border border-neon-orange/50 rounded-md text-[10px] font-bold text-neon-orange tracking-wider">
          ST™
        </div>
      )}

      {/* Trade lock badge */}
      {showTradeLock && skin.tradeLockDays && skin.tradeLockDays > 0 && (
        <div className="absolute top-2 right-2 z-10 flex items-center gap-0.5 px-1.5 py-0.5 bg-muted/90 backdrop-blur-sm rounded-md text-[10px] text-muted-foreground font-medium">
          <Lock className="h-3 w-3" />
          {skin.tradeLockDays}d
        </div>
      )}

      {/* Selected checkmark */}
      {selected && (
        <div className="absolute top-2 right-2 z-10 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
          <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
        </div>
      )}

      {/* Skin image area */}
      <div className="h-[110px] flex items-center justify-center p-3 relative">
        {skin.image ? (
          <img
            src={skin.image}
            alt={skin.name}
            className="h-full w-full object-contain drop-shadow-lg group-hover:scale-110 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="text-4xl opacity-40 group-hover:opacity-70 transition-all duration-300 group-hover:scale-110">
            {skin.category === "knives" ? "🔪" : skin.category === "gloves" ? "🧤" : "🔫"}
          </div>
        )}
      </div>

      {/* Stickers row */}
      {stickers && stickers.length > 0 && (
        <div className="flex items-center justify-center gap-0.5 px-2 -mt-1 mb-0.5">
          <TooltipProvider delayDuration={200}>
            {stickers.map((sticker, i) => (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <img
                    src={sticker.image}
                    alt={sticker.name}
                    className="h-5 w-5 object-contain drop-shadow-sm hover:scale-125 transition-transform"
                    loading="lazy"
                  />
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs max-w-[200px]">
                  {sticker.name}
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </div>
      )}

      {/* Info section */}
      <div className="px-2.5 pb-3 pt-1.5 space-y-1 relative">
        {/* Weapon type */}
        <p className="text-[11px] text-muted-foreground truncate leading-tight font-medium uppercase tracking-wide">
          {skin.weapon}
        </p>
        {/* Skin name */}
        <p className="text-xs text-foreground truncate leading-tight font-semibold">
          {skin.skinName}
        </p>
        {/* Float value */}
        {skin.float !== undefined && skin.float > 0 && (
          <div className="flex items-center gap-1">
            <span className="text-[9px] text-muted-foreground">Float:</span>
            <span className="text-[9px] font-mono text-foreground/70">{skin.float.toFixed(4)}</span>
          </div>
        )}
        {/* Price & wear row */}
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-sm font-bold text-foreground">
            {skin.price > 0 ? `$${skin.price.toFixed(2)}` : "N/A"}
          </span>
          <span className="text-[10px] text-muted-foreground font-semibold bg-secondary/60 px-1.5 py-0.5 rounded">
            {skin.wear}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default SkinCard;

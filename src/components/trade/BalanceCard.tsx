import { motion } from "framer-motion";
import { Wallet, Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface BalanceCardProps {
  balance: number;
  selected: boolean;
  onClick: () => void;
}

const BalanceCard = ({ balance, selected, onClick }: BalanceCardProps) => {
  if (balance <= 0) return null;

  return (
    <motion.div
      whileHover={{ scale: 1.04, y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={cn(
        "relative cursor-pointer rounded-xl border-2 bg-card overflow-hidden transition-all duration-200 group",
        selected
          ? "border-primary ring-2 ring-primary shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
          : "border-primary/30 hover:border-primary/60 shadow-[0_0_8px_hsl(var(--primary)/0.2)] hover:shadow-[0_0_16px_hsl(var(--primary)/0.4)]"
      )}
    >
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent pointer-events-none" />

      {/* Bottom strip */}
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-primary" />

      {/* Selected checkmark */}
      {selected && (
        <div className="absolute top-2 right-2 z-10 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
          <Check className="h-3.5 w-3.5 text-primary-foreground" strokeWidth={3} />
        </div>
      )}

      {/* Add icon when not selected */}
      {!selected && (
        <div className="absolute top-2 right-2 z-10 w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center group-hover:bg-primary/40 transition-colors">
          <Plus className="h-3.5 w-3.5 text-primary" strokeWidth={2.5} />
        </div>
      )}

      {/* Icon area */}
      <div className="h-[110px] flex items-center justify-center p-3 relative">
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300",
          selected 
            ? "bg-primary/30 shadow-[0_0_30px_hsl(var(--primary)/0.5)]" 
            : "bg-primary/15 group-hover:bg-primary/25"
        )}>
          <Wallet className={cn(
            "h-8 w-8 transition-colors",
            selected ? "text-primary" : "text-primary/70 group-hover:text-primary"
          )} />
        </div>
      </div>

      {/* Info section */}
      <div className="px-2.5 pb-3 pt-1.5 space-y-1 relative">
        <p className="text-[11px] text-muted-foreground truncate leading-tight font-medium uppercase tracking-wide">
          SITE BALANCE
        </p>
        <p className="text-xs text-foreground truncate leading-tight font-semibold">
          Use Balance
        </p>
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-sm font-bold text-primary">
            ${balance.toFixed(2)}
          </span>
          <span className="text-[10px] text-primary/70 font-semibold bg-primary/10 px-1.5 py-0.5 rounded">
            CREDIT
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default BalanceCard;

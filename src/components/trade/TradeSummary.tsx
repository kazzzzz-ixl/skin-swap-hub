import { useState } from "react";
import { ArrowLeftRight, AlertCircle, CheckCircle2, Wallet, TrendingUp, TrendingDown, Equal, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface TradeSummaryProps {
  userTotal: number;
  siteTotal: number;
  userSelectedCount: number;
  siteSelectedCount: number;
  onExecuteTrade?: () => Promise<void>;
  tradeLoading?: boolean;
  requiresAuth?: boolean;
  onSignIn?: () => void;
  balance?: number;
}

const TradeSummary = ({
  userTotal,
  siteTotal,
  userSelectedCount,
  siteSelectedCount,
  onExecuteTrade,
  tradeLoading,
  requiresAuth,
  onSignIn,
  balance,
}: TradeSummaryProps) => {
  const difference = siteTotal - userTotal;
  const isBalanced = Math.abs(difference) < 0.01;
  const userPays = difference > 0;
  const canTrade = userSelectedCount > 0 && siteSelectedCount > 0 && !tradeLoading;
  const totalItems = userSelectedCount + siteSelectedCount;

  const handleTrade = async () => {
    if (requiresAuth && onSignIn) {
      onSignIn();
      return;
    }
    if (onExecuteTrade) {
      await onExecuteTrade();
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 py-6 px-4 w-full">
      {/* Trade icon */}
      <div className={cn(
        "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300",
        canTrade
          ? "bg-primary/20 text-primary shadow-[0_0_20px_hsl(var(--primary)/0.3)]"
          : "bg-muted/30 text-muted-foreground"
      )}>
        {tradeLoading ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <ArrowLeftRight className="h-6 w-6" />
        )}
      </div>

      {/* Trade button */}
      <Button
        disabled={!canTrade}
        onClick={handleTrade}
        className={cn(
          "w-full max-w-[200px] h-12 text-base font-display font-bold tracking-wider uppercase transition-all duration-300",
          canTrade
            ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_hsl(var(--primary)/0.3)] hover:shadow-[0_0_30px_hsl(var(--primary)/0.5)]"
            : "bg-muted text-muted-foreground"
        )}
      >
        {tradeLoading ? "Sending..." : "Trade Now"}
      </Button>

      {/* Summary card */}
      <div className="w-full max-w-[220px] space-y-3 bg-secondary/20 rounded-xl p-4 border border-border/30">
        {/* You offer */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">You Offer</span>
            <span className="text-[10px] text-muted-foreground">{userSelectedCount} items</span>
          </div>
          <p className="text-lg font-bold text-neon-cyan font-display">${userTotal.toFixed(2)}</p>
        </div>

        <div className="h-px bg-border/40" />

        {/* You receive */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">You Receive</span>
            <span className="text-[10px] text-muted-foreground">{siteSelectedCount} items</span>
          </div>
          <p className="text-lg font-bold text-neon-pink font-display">${siteTotal.toFixed(2)}</p>
        </div>

        <div className="h-px bg-border/40" />

        {/* Difference */}
        <div className="space-y-1">
          <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">Difference</span>
          <div className="flex items-center gap-2">
            {canTrade || tradeLoading ? (
              <>
                {isBalanced ? (
                  <Equal className="h-4 w-4 text-success" />
                ) : userPays ? (
                  <TrendingDown className="h-4 w-4 text-neon-orange" />
                ) : (
                  <TrendingUp className="h-4 w-4 text-success" />
                )}
                <p className={cn(
                  "text-lg font-bold font-display",
                  isBalanced ? "text-success" : userPays ? "text-neon-orange" : "text-success"
                )}>
                  {isBalanced ? "$0.00" : userPays ? `-$${difference.toFixed(2)}` : `+$${Math.abs(difference).toFixed(2)}`}
                </p>
              </>
            ) : (
              <p className="text-lg font-bold text-muted-foreground font-display">—</p>
            )}
          </div>
        </div>
      </div>

      {/* Status messages */}
      <AnimatePresence mode="wait">
        {(canTrade || tradeLoading) && !isBalanced && (
          <motion.div
            key="trade-info"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="w-full max-w-[220px]"
          >
            {userPays ? (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-neon-orange/10 border border-neon-orange/20">
                <Wallet className="h-4 w-4 text-neon-orange mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-neon-orange font-semibold">
                    Pay ${difference.toFixed(2)} from balance
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                    Deducted from your site balance
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
                <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-success font-semibold">
                    +${Math.abs(difference).toFixed(2)} site credit
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                    Added to your balance
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {(canTrade || tradeLoading) && isBalanced && (
          <motion.div
            key="balanced"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="w-full max-w-[220px]"
          >
            <div className="flex items-start gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
              <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
              <p className="text-xs text-success font-semibold">Perfectly balanced trade!</p>
            </div>
          </motion.div>
        )}

        {!canTrade && !tradeLoading && (
          <motion.div
            key="no-items"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="w-full max-w-[220px]"
          >
            <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-lg bg-muted/10 border border-border/20">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>Select items from both sides to start trading</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Item count */}
      {totalItems > 0 && (
        <p className="text-[11px] text-muted-foreground">
          {totalItems} item{totalItems > 1 ? "s" : ""} in trade
        </p>
      )}

      {/* Balance card */}
      {balance !== undefined && (
        <div className="w-full max-w-[220px] bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl p-4 border border-primary/20 space-y-2">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-primary" />
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">Site Balance</span>
          </div>
          <p className="text-2xl font-bold text-foreground font-display">${balance.toFixed(2)}</p>
          {difference > 0 && canTrade && (
            <p className={cn(
              "text-[10px] leading-relaxed",
              balance >= difference ? "text-success" : "text-destructive"
            )}>
              {balance >= difference 
                ? `✓ Enough to cover $${difference.toFixed(2)} difference`
                : `✗ Need $${(difference - balance).toFixed(2)} more`
              }
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default TradeSummary;

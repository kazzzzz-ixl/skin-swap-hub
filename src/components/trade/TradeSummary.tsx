import { ArrowLeftRight, AlertCircle, CheckCircle2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TradeSummaryProps {
  userTotal: number;
  siteTotal: number;
  userSelectedCount: number;
  siteSelectedCount: number;
}

const TradeSummary = ({ userTotal, siteTotal, userSelectedCount, siteSelectedCount }: TradeSummaryProps) => {
  const difference = siteTotal - userTotal;
  const isBalanced = Math.abs(difference) < 0.01;
  const userPays = difference > 0;
  const userReceivesCredit = difference < 0;

  const canTrade = userSelectedCount > 0 && siteSelectedCount > 0;

  return (
    <div className="flex flex-col items-center gap-4 py-6 px-4">
      {/* Trade button */}
      <Button
        disabled={!canTrade}
        className={cn(
          "w-full max-w-[200px] h-12 text-base font-display font-bold tracking-wide",
          canTrade
            ? "bg-primary hover:bg-primary/90 text-primary-foreground neon-glow-cyan"
            : "bg-muted text-muted-foreground"
        )}
      >
        <ArrowLeftRight className="h-5 w-5 mr-2" />
        Trade Items
      </Button>

      {/* Summary */}
      <div className="space-y-3 w-full max-w-[220px]">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">You offer:</span>
          <span className="font-semibold text-foreground">${userTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">You receive:</span>
          <span className="font-semibold text-foreground">${siteTotal.toFixed(2)}</span>
        </div>

        <div className="h-px bg-border" />

        {canTrade && !isBalanced && (
          <div className="space-y-2">
            {userPays ? (
              <div className="flex items-start gap-2 p-2 rounded-md bg-neon-orange/10 border border-neon-orange/20">
                <Wallet className="h-4 w-4 text-neon-orange mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-neon-orange font-medium">
                    Pay ${difference.toFixed(2)} from balance
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Difference will be deducted from your site balance
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2 p-2 rounded-md bg-success/10 border border-success/20">
                <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-success font-medium">
                    +${Math.abs(difference).toFixed(2)} site credit
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Excess value added to your balance
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {!canTrade && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Select items from both sides to trade</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeSummary;

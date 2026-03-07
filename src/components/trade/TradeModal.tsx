import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TradeItem {
  id: string;
  name?: string;
  price: number;
  image?: string;
}

interface TradeModalProps {
  open: boolean;
  status: "processing" | "success" | "idle";
  userItems: TradeItem[];
  siteItems: TradeItem[];
  onClose: () => void;
}

const TradeModal = ({ open, status, userItems, siteItems, onClose }: TradeModalProps) => {
  // Auto-close after success animation
  useEffect(() => {
    if (status === "success") {
      const timer = setTimeout(() => onClose(), 4000);
      return () => clearTimeout(timer);
    }
  }, [status, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md"
          onClick={status === "success" ? onClose : undefined}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25 }}
            className="relative w-full max-w-lg mx-4 rounded-2xl border border-border/50 bg-card p-6 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Success gradient overlay that fades away */}
            <AnimatePresence>
              {status === "success" && (
                <motion.div
                  initial={{ opacity: 0.8 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 2.5, ease: "easeOut" }}
                  className="absolute inset-0 bg-gradient-to-br from-primary/30 via-accent/20 to-transparent pointer-events-none z-10"
                />
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="text-center mb-6">
              {status === "processing" ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="w-14 h-14 mx-auto mb-3 rounded-full bg-primary/20 flex items-center justify-center"
                  >
                    <Loader2 className="h-7 w-7 text-primary" />
                  </motion.div>
                  <h2 className="font-display text-xl font-bold text-foreground">Processing Trade...</h2>
                  <p className="text-sm text-muted-foreground mt-1">Sending trade offer via Steam</p>
                </>
              ) : (
                <>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 12, delay: 0.1 }}
                    className="w-14 h-14 mx-auto mb-3 rounded-full bg-primary/20 flex items-center justify-center shadow-[0_0_30px_hsl(var(--primary)/0.4)]"
                  >
                    <CheckCircle2 className="h-7 w-7 text-primary" />
                  </motion.div>
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="font-display text-xl font-bold text-foreground"
                  >
                    Trade Successful! 🎉
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-sm text-muted-foreground mt-1"
                  >
                    Check your Steam for the trade offer
                  </motion.p>
                </>
              )}
            </div>

            {/* Items display */}
            <div className="flex items-start gap-3">
              {/* User items */}
              <div className="flex-1 space-y-2">
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium text-center">You Send</p>
                <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                  {userItems.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={cn(
                        "flex items-center gap-2 p-2 rounded-lg border border-border/30 bg-secondary/20",
                        status === "success" && "border-primary/20"
                      )}
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-8 h-8 object-contain" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs">🔫</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-foreground truncate">{item.name || "Unknown Item"}</p>
                        <p className="text-[10px] text-muted-foreground">${item.price.toFixed(2)}</p>
                      </div>
                    </motion.div>
                  ))}
                  {userItems.length === 0 && (
                    <p className="text-[11px] text-muted-foreground text-center py-4">No items</p>
                  )}
                </div>
              </div>

              {/* Arrow */}
              <div className="shrink-0 pt-8">
                <motion.div
                  animate={status === "processing" ? { x: [0, 5, 0] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5 text-primary" />
                </motion.div>
              </div>

              {/* Site items */}
              <div className="flex-1 space-y-2">
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium text-center">You Receive</p>
                <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                  {siteItems.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={cn(
                        "flex items-center gap-2 p-2 rounded-lg border border-border/30 bg-secondary/20",
                        status === "success" && "border-primary/20"
                      )}
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-8 h-8 object-contain" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs">🔫</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-foreground truncate">{item.name || "Unknown Item"}</p>
                        <p className="text-[10px] text-muted-foreground">${item.price.toFixed(2)}</p>
                      </div>
                    </motion.div>
                  ))}
                  {siteItems.length === 0 && (
                    <p className="text-[11px] text-muted-foreground text-center py-4">No items</p>
                  )}
                </div>
              </div>
            </div>

            {/* Close button on success */}
            {status === "success" && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                onClick={onClose}
                className="mt-5 w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-display font-bold uppercase tracking-wider text-sm hover:bg-primary/90 transition-colors"
              >
                Close
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TradeModal;
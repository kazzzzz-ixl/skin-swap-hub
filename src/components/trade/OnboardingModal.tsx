import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Link as LinkIcon, Loader2, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface OnboardingModalProps {
  open: boolean;
  userId: string;
  onComplete: () => void;
  onSkip: () => void;
}

const OnboardingModal = ({ open, userId, onComplete, onSkip }: OnboardingModalProps) => {
  const [email, setEmail] = useState("");
  const [tradeUrl, setTradeUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!email && !tradeUrl) {
      onSkip();
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (tradeUrl && !tradeUrl.includes("steamcommunity.com/tradeoffer")) {
      toast.error("Please enter a valid Steam Trade URL");
      return;
    }

    setSaving(true);
    try {
      // Update trade URL in profile
      if (tradeUrl) {
        const { error } = await supabase
          .from("profiles")
          .update({ trade_url: tradeUrl })
          .eq("user_id", userId);
        if (error) throw error;
      }

      // Update email in auth if provided
      if (email) {
        const { error } = await supabase.auth.updateUser({ email });
        if (error) throw error;
      }

      toast.success("Setup complete! Welcome to Swappy 🎉");
      onComplete();
    } catch (err: any) {
      toast.error("Failed to save", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25 }}
            className="relative w-full max-w-md mx-4 rounded-2xl border border-border/50 bg-card p-6 shadow-2xl"
          >
            {/* Skip button */}
            <button
              onClick={onSkip}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-primary">S</span>
              </div>
              <h2 className="font-display text-xl font-bold text-foreground">
                Welcome to Swappy! 👋
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Set up your account to start trading
              </p>
            </div>

            {/* Form */}
            <div className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  For trade notifications and account recovery
                </p>
              </div>

              {/* Trade URL */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                  <LinkIcon className="h-4 w-4 text-primary" />
                  Steam Trade URL
                </label>
                <Input
                  placeholder="https://steamcommunity.com/tradeoffer/new/?partner=..."
                  value={tradeUrl}
                  onChange={(e) => setTradeUrl(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground">
                  Required to send and receive trade offers.{" "}
                  <a
                    href="https://steamcommunity.com/my/tradeoffers/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Find yours here
                  </a>
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-3">
              <Button
                onClick={handleSubmit}
                disabled={saving}
                className="w-full gap-2"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                {saving ? "Saving..." : "Get Started"}
              </Button>
              <button
                onClick={onSkip}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-1"
              >
                Skip for now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OnboardingModal;
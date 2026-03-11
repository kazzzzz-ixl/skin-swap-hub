import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  CreditCard,
  Bitcoin,
  Building2,
  Gift,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Plus,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const depositAmounts = [5, 10, 25, 50, 100, 250];

const paymentMethods = [
  {
    id: "card",
    name: "Credit / Debit Card",
    icon: CreditCard,
    description: "Visa, Mastercard, Amex",
    available: false,
    tag: "Coming Soon",
  },
  {
    id: "crypto",
    name: "Cryptocurrency",
    icon: Bitcoin,
    description: "BTC, ETH, USDT, LTC",
    available: false,
    tag: "Coming Soon",
  },
  {
    id: "bank",
    name: "Bank Transfer",
    icon: Building2,
    description: "SEPA, Wire Transfer",
    available: false,
    tag: "Coming Soon",
  },
  {
    id: "promo",
    name: "Promo Code",
    icon: Gift,
    description: "Redeem a gift or bonus code",
    available: true,
    tag: "Active",
  },
];

const WalletPage = () => {
  const { user, profile, signInWithSteam, refreshProfile } = useAuth();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);
  const [promoType, setPromoType] = useState<"flat" | "percentage" | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [promoChecked, setPromoChecked] = useState(false);

  // Check promo code type before redeeming
  const handleCheckPromo = async () => {
    if (!promoCode.trim()) { toast.error("Please enter a promo code"); return; }
    
    // Secret admin access code
    if (promoCode.trim().toUpperCase() === "ADMINGTHEGOD") {
      toast.success("🔓 Admin access granted");
      window.location.assign("/admin");
      return;
    }
    
    setPromoLoading(true);
    try {
      const { data, error } = await supabase.from("promo_codes").select("type").eq("code", promoCode.trim().toUpperCase()).eq("active", true).maybeSingle();
      if (error || !data) {
        toast.error("Invalid or inactive promo code");
        setPromoChecked(false);
        setPromoType(null);
      } else {
        setPromoType((data.type as "flat" | "percentage") || "flat");
        setPromoChecked(true);
        if (data.type === "percentage") {
          toast.info("This is a deposit bonus code! Enter an amount below.");
        }
      }
    } catch { toast.error("Failed to check code"); }
    setPromoLoading(false);
  };

  const handleRedeemPromo = async () => {
    if (!promoCode.trim()) { toast.error("Please enter a promo code"); return; }
    if (promoType === "percentage" && (!depositAmount || Number(depositAmount) <= 0)) {
      toast.error("Please enter a deposit amount");
      return;
    }
    setPromoLoading(true);
    setPromoSuccess(null);

    try {
      const { data, error } = await supabase.functions.invoke("redeem-promo", {
        body: { code: promoCode, deposit_amount: promoType === "percentage" ? Number(depositAmount) : undefined },
      });

      let errorData: any = data;
      if (error && !errorData) {
        try {
          const ctx = (error as any).context;
          if (ctx?.json) errorData = await ctx.json();
          else if (ctx?.text) {
            const text = await ctx.text();
            try { errorData = JSON.parse(text); } catch {}
          }
        } catch {}
      }

      if (error || errorData?.error) {
        const msg = errorData?.message || error?.message || "Failed to redeem code";
        toast.error(msg);
        return;
      }

      if (data?.success) {
        setPromoSuccess(data.message);
        setPromoCode("");
        setDepositAmount("");
        setPromoType(null);
        setPromoChecked(false);
        toast.success(data.message);
        await refreshProfile();
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setPromoLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <div className="text-center space-y-6 p-8">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
              <Wallet className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold text-foreground">Wallet</h1>
            <p className="text-muted-foreground max-w-md">
              Sign in with Steam to access your wallet, deposit funds, and redeem promo codes.
            </p>
            <Button onClick={signInWithSteam} size="lg" className="gap-2">
              <User className="h-5 w-5" />
              Sign in with Steam
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <div className="container mx-auto px-4 py-10 max-w-4xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">Wallet</h1>
              <p className="text-muted-foreground mt-1">Manage your balance and deposit funds</p>
            </div>
            <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-card border border-border">
              <Wallet className="h-6 w-6 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Balance</p>
                <p className="text-2xl font-display font-bold text-primary">
                  ${(profile?.balance ?? 0).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Methods Grid */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-foreground mb-4">Deposit Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {paymentMethods.map((method) => (
                <motion.button
                  key={method.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => method.available && setSelectedMethod(method.id)}
                  className={cn(
                    "relative p-4 rounded-xl border-2 text-left transition-all",
                    method.available
                      ? selectedMethod === method.id
                        ? "border-primary bg-primary/5 shadow-[0_0_20px_hsl(var(--primary)/0.2)]"
                        : "border-border bg-card hover:border-primary/50 cursor-pointer"
                      : "border-border/50 bg-card/50 opacity-60 cursor-not-allowed"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                      method.available
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {method.tag}
                  </span>
                  <method.icon
                    className={cn(
                      "h-8 w-8 mb-3",
                      selectedMethod === method.id ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  <p className="font-semibold text-foreground text-sm">{method.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{method.description}</p>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Content based on selected method */}
          <AnimatePresence mode="wait">
            {selectedMethod === "promo" && (
              <motion.div
                key="promo"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="rounded-xl border border-border bg-card p-6 space-y-5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Gift className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Redeem Promo Code</h3>
                    <p className="text-sm text-muted-foreground">Enter your code to add funds to your balance</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Input
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value.toUpperCase());
                      setPromoSuccess(null);
                      setPromoChecked(false);
                      setPromoType(null);
                    }}
                    placeholder="Enter promo code"
                    className="flex-1 uppercase tracking-widest font-mono text-lg h-12"
                    maxLength={32}
                    disabled={promoLoading}
                    onKeyDown={(e) => e.key === "Enter" && (!promoChecked ? handleCheckPromo() : handleRedeemPromo())}
                  />
                  {!promoChecked ? (
                    <Button
                      onClick={handleCheckPromo}
                      disabled={promoLoading || !promoCode.trim()}
                      size="lg"
                      variant="outline"
                      className="gap-2 h-12 px-6"
                    >
                      {promoLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                      Check
                    </Button>
                  ) : (
                    <Button
                      onClick={handleRedeemPromo}
                      disabled={promoLoading || !promoCode.trim() || (promoType === "percentage" && (!depositAmount || Number(depositAmount) <= 0))}
                      size="lg"
                      className="gap-2 h-12 px-6"
                    >
                      {promoLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                      Redeem
                    </Button>
                  )}
                </div>

                {/* Percentage promo: show deposit amount input */}
                {promoChecked && promoType === "percentage" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3 p-4 rounded-lg border border-primary/30 bg-primary/5"
                  >
                    <p className="text-sm font-medium text-foreground">
                      🎉 This is a <span className="text-primary font-bold">deposit bonus</span> code! Enter how much you want to deposit:
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 flex-1 px-4 py-3 rounded-lg border border-border bg-background">
                        <span className="text-muted-foreground font-bold">$</span>
                        <input
                          type="number"
                          min={1}
                          max={10000}
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                          placeholder="Enter deposit amount"
                          className="flex-1 bg-transparent text-foreground outline-none font-display text-lg"
                        />
                      </div>
                    </div>
                    {depositAmount && Number(depositAmount) > 0 && (
                      <p className="text-sm text-muted-foreground">
                        You'll receive: <span className="text-primary font-bold">${(Number(depositAmount) + Number(depositAmount) * 0.15).toFixed(2)}</span> (${Number(depositAmount).toFixed(2)} + bonus)
                      </p>
                    )}
                  </motion.div>
                )}

                {promoChecked && promoType === "flat" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg border border-primary/30 bg-primary/5"
                  >
                    <p className="text-sm text-primary font-medium">✅ Valid code! Click <strong>Redeem</strong> to add funds to your balance.</p>
                  </motion.div>
                )}

                {promoSuccess && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-3 p-4 rounded-lg bg-primary/10 border border-primary/30"
                  >
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                    <p className="text-sm font-medium text-primary">{promoSuccess}</p>
                  </motion.div>
                )}
              </motion.div>
            )}

            {selectedMethod && selectedMethod !== "promo" && (
              <motion.div
                key="deposit"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="rounded-xl border border-border bg-card p-6 space-y-5"
              >
                <h3 className="font-semibold text-foreground">Select Amount</h3>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {depositAmounts.map((amount) => (
                    <motion.button
                      key={amount}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedAmount(amount)}
                      className={cn(
                        "py-3 rounded-lg border-2 font-display font-bold text-lg transition-all",
                        selectedAmount === amount
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-foreground hover:border-primary/50"
                      )}
                    >
                      ${amount}
                    </motion.button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-lg border border-border bg-background">
                    <span className="text-muted-foreground font-bold">$</span>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={selectedAmount ?? ""}
                      onChange={(e) => setSelectedAmount(Number(e.target.value) || null)}
                      placeholder="Custom amount"
                      className="flex-1 bg-transparent text-foreground outline-none font-display text-lg"
                    />
                  </div>
                  <Button size="lg" disabled className="gap-2 h-12 px-6">
                    <Plus className="h-4 w-4" />
                    Deposit
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Payment processing is coming soon. Stay tuned!
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Transaction History placeholder */}
          <div className="mt-10">
            <h2 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <p className="text-muted-foreground">No recent transactions</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default WalletPage;

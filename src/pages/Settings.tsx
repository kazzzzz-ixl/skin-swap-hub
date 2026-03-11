import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  User,
  Link as LinkIcon,
  Wallet,
  Save,
  Loader2,
  ExternalLink,
  Shield,
  LogOut,
  Bell,
  Globe,
  Eye,
  HelpCircle,
} from "lucide-react";

const Settings = () => {
  const { user, profile, loading, signOut, refreshProfile, signInWithSteam } = useAuth();
  const navigate = useNavigate();
  const [tradeUrl, setTradeUrl] = useState("");
  const [saving, setSaving] = useState(false);

  // Local preferences (stored in localStorage)
  const [notifyTrades, setNotifyTrades] = useState(() => localStorage.getItem("pref_notify_trades") !== "false");
  const [notifyPromos, setNotifyPromos] = useState(() => localStorage.getItem("pref_notify_promos") !== "false");
  const [compactCards, setCompactCards] = useState(() => localStorage.getItem("pref_compact_cards") === "true");

  useEffect(() => {
    if (profile?.trade_url) {
      setTradeUrl(profile.trade_url);
    }
  }, [profile]);

  const savePref = (key: string, value: boolean, setter: (v: boolean) => void) => {
    setter(value);
    localStorage.setItem(key, String(value));
    toast.success("Preference saved");
  };

  const handleSaveTradeUrl = async () => {
    if (!user) return;
    if (tradeUrl && !tradeUrl.includes("steamcommunity.com/tradeoffer")) {
      toast.error("Invalid Trade URL", { description: "Please enter a valid Steam trade URL." });
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").update({ trade_url: tradeUrl || null }).eq("user_id", user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success("Trade URL saved!");
    } catch (err: any) {
      toast.error("Failed to save", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center pt-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center pt-16 px-4">
          <Shield className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-display font-bold mb-2">Sign In Required</h2>
          <p className="text-muted-foreground text-sm mb-6">You need to sign in with Steam to access settings.</p>
          <Button onClick={signInWithSteam} className="gap-2">
            <User className="h-4 w-4" />
            Sign in with Steam
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <div className="container mx-auto max-w-2xl px-4 py-10">
          <h1 className="text-2xl font-display font-bold text-foreground mb-8">Account Settings</h1>

          {/* Profile Card */}
          <div className="rounded-xl border border-border bg-card p-6 mb-6">
            <h2 className="text-sm font-display font-bold text-muted-foreground uppercase tracking-wider mb-4">Profile</h2>
            <div className="flex items-center gap-4">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.display_name || "Avatar"} className="h-16 w-16 rounded-xl border-2 border-border" />
              ) : (
                <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center">
                  <User className="h-8 w-8 text-primary" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold text-foreground truncate">{profile.display_name || "Steam User"}</p>
                <p className="text-sm text-muted-foreground">Steam ID: {profile.steam_id}</p>
                <a href={`https://steamcommunity.com/profiles/${profile.steam_id}`} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-1">
                  View Steam Profile <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Balance Card */}
          <div className="rounded-xl border border-border bg-card p-6 mb-6">
            <h2 className="text-sm font-display font-bold text-muted-foreground uppercase tracking-wider mb-4">Balance</h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wallet className="h-8 w-8 text-neon-green" />
                <span className="text-3xl font-display font-bold text-neon-green">${profile.balance.toFixed(2)}</span>
              </div>
              <Link to="/wallet">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Wallet className="h-3.5 w-3.5" /> Deposit
                </Button>
              </Link>
            </div>
          </div>

          {/* Trade URL Card */}
          <div className="rounded-xl border border-border bg-card p-6 mb-6">
            <h2 className="text-sm font-display font-bold text-muted-foreground uppercase tracking-wider mb-2">Trade URL</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Your Steam Trade URL is required to send and receive trade offers.{" "}
              <a href="https://steamcommunity.com/my/tradeoffers/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Find your Trade URL here</a>
            </p>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="https://steamcommunity.com/tradeoffer/new/?partner=..." value={tradeUrl} onChange={(e) => setTradeUrl(e.target.value)} className="pl-9" />
              </div>
              <Button onClick={handleSaveTradeUrl} disabled={saving} className="gap-2 shrink-0">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save
              </Button>
            </div>
          </div>

          {/* Preferences Card */}
          <div className="rounded-xl border border-border bg-card p-6 mb-6">
            <h2 className="text-sm font-display font-bold text-muted-foreground uppercase tracking-wider mb-4">Preferences</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Trade Notifications</p>
                    <p className="text-xs text-muted-foreground">Get notified when trades complete</p>
                  </div>
                </div>
                <Switch checked={notifyTrades} onCheckedChange={(v) => savePref("pref_notify_trades", v, setNotifyTrades)} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Promo Alerts</p>
                    <p className="text-xs text-muted-foreground">Receive alerts about new promo codes</p>
                  </div>
                </div>
                <Switch checked={notifyPromos} onCheckedChange={(v) => savePref("pref_notify_promos", v, setNotifyPromos)} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Compact Skin Cards</p>
                    <p className="text-xs text-muted-foreground">Show smaller skin cards in inventory</p>
                  </div>
                </div>
                <Switch checked={compactCards} onCheckedChange={(v) => savePref("pref_compact_cards", v, setCompactCards)} />
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="rounded-xl border border-border bg-card p-6 mb-6">
            <h2 className="text-sm font-display font-bold text-muted-foreground uppercase tracking-wider mb-4">Quick Links</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/faq" className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all">
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">FAQ</span>
              </Link>
              <Link to="/trade-url-guide" className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Trade URL Guide</span>
              </Link>
              <Link to="/terms" className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Terms of Service</span>
              </Link>
              <Link to="/privacy" className="flex items-center gap-2 p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all">
                <Eye className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Privacy Policy</span>
              </Link>
            </div>
          </div>

          {/* Sign Out */}
          <div className="rounded-xl border border-destructive/30 bg-card p-6">
            <h2 className="text-sm font-display font-bold text-muted-foreground uppercase tracking-wider mb-2">Session</h2>
            <p className="text-xs text-muted-foreground mb-4">Sign out of your account on this device.</p>
            <Button variant="destructive" onClick={handleSignOut} className="gap-2">
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;

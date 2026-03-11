import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/layout/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Shield,
  Users,
  Wallet,
  Gift,
  BarChart3,
  Plus,
  Trash2,
  Ban,
  CheckCircle2,
  Loader2,
  DollarSign,
  AlertTriangle,
  Crown,
  RefreshCw,
  Search,
  Settings,
  Percent,
  ShieldOff,
  Clock,
  PackageX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AdminUser {
  user_id: string;
  steam_id: string;
  display_name: string | null;
  avatar_url: string | null;
  balance: number;
  trade_url: string | null;
  created_at: string;
  roles: string[];
  banned_until: string | null;
  ban_reason: string | null;
}

interface PromoCode {
  id: string;
  code: string;
  value: number;
  type: "flat" | "percentage";
  max_uses: number;
  current_uses: number;
  active: boolean;
  expires_at: string | null;
  created_at: string;
}

interface Stats {
  totalUsers: number;
  totalBalance: number;
  activePromos: number;
  totalRedemptions: number;
  bannedUsers: number;
}

const adminCall = async (action: string, params: Record<string, any> = {}) => {
  const { data, error } = await supabase.functions.invoke("admin", {
    body: { action, ...params },
  });

  if (error) {
    let errorMsg = "Request failed";
    try {
      const ctx = (error as any).context;
      if (ctx?.json) {
        const json = await ctx.json();
        errorMsg = json?.error || errorMsg;
      } else if (ctx?.text) {
        const text = await ctx.text();
        try { errorMsg = JSON.parse(text)?.error || errorMsg; } catch { errorMsg = text || errorMsg; }
      }
    } catch {}
    throw new Error(errorMsg);
  }
  if (data?.error) throw new Error(data.error);
  return data;
};

const isBanned = (u: AdminUser) => u.banned_until && new Date(u.banned_until) > new Date();
const isPermaBan = (u: AdminUser) => u.banned_until && new Date(u.banned_until).getFullYear() >= 9999;

const AdminPage = () => {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [userSearch, setUserSearch] = useState("");

  // Site settings
  const [depositBonus, setDepositBonus] = useState("15");
  const [skinsEnabled, setSkinsEnabled] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(false);

  // Balance dialog
  const [balanceDialog, setBalanceDialog] = useState<{ user: AdminUser; open: boolean } | null>(null);
  const [balanceAmount, setBalanceAmount] = useState("");
  const [balanceOp, setBalanceOp] = useState<"add" | "subtract" | "set">("add");
  const [balanceLoading, setBalanceLoading] = useState(false);

  // Ban dialog
  const [banDialog, setBanDialog] = useState<{ user: AdminUser; open: boolean } | null>(null);
  const [banType, setBanType] = useState<"perma" | "timed">("perma");
  const [banHours, setBanHours] = useState("");
  const [banReason, setBanReason] = useState("");
  const [banLoading, setBanLoading] = useState(false);

  // Promo dialog
  const [promoDialog, setPromoDialog] = useState(false);
  const [newPromo, setNewPromo] = useState({ code: "", value: "", max_uses: "1", expires_at: "", type: "flat" as "flat" | "percentage" });
  const [promoLoading, setPromoLoading] = useState(false);

  // Reset all dialog
  const [resetDialog, setResetDialog] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetConfirm, setResetConfirm] = useState("");

  // Takedown skins dialog
  const [takedownDialog, setTakedownDialog] = useState(false);
  const [takedownConfirm, setTakedownConfirm] = useState("");
  const [takedownLoading, setTakedownLoading] = useState(false);

  const checkAdmin = useCallback(async () => {
    if (!user) { setIsAdmin(false); setLoading(false); return; }
    try { await adminCall("get_stats"); setIsAdmin(true); } catch { setIsAdmin(false); }
    setLoading(false);
  }, [user]);

  const fetchData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [statsData, usersData, promosData, settingsData] = await Promise.all([
        adminCall("get_stats"),
        adminCall("get_users"),
        adminCall("get_promo_codes"),
        adminCall("get_site_settings"),
      ]);
      setStats(statsData);
      setUsers(usersData.users || []);
      setPromoCodes(promosData.promo_codes || []);
      if (settingsData.settings) {
        setDepositBonus(settingsData.settings.deposit_bonus_percent || "15");
        setSkinsEnabled(settingsData.settings.site_skins_enabled !== "false");
      }
    } catch (e: any) {
      toast.error(e.message);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => { if (!authLoading) checkAdmin(); }, [authLoading, checkAdmin]);
  useEffect(() => { if (isAdmin) fetchData(); }, [isAdmin, fetchData]);

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      (u.display_name || "").toLowerCase().includes(q) ||
      u.steam_id.includes(q) ||
      u.user_id.toLowerCase().includes(q)
    );
  });

  // ─── Handlers ───
  const handleUpdateBalance = async () => {
    if (!balanceDialog || !balanceAmount) return;
    setBalanceLoading(true);
    try {
      await adminCall("update_balance", { user_id: balanceDialog.user.user_id, amount: Number(balanceAmount), operation: balanceOp });
      toast.success("Balance updated");
      setBalanceDialog(null); setBalanceAmount(""); fetchData();
    } catch (e: any) { toast.error(e.message); }
    setBalanceLoading(false);
  };

  const handleBanUser = async () => {
    if (!banDialog) return;
    setBanLoading(true);
    try {
      await adminCall("ban_user", {
        user_id: banDialog.user.user_id,
        duration_hours: banType === "timed" ? Number(banHours) : null,
        reason: banReason || null,
      });
      toast.success(banType === "perma" ? "User permanently banned" : `User banned for ${banHours}h`);
      setBanDialog(null); setBanReason(""); setBanHours(""); fetchData();
    } catch (e: any) { toast.error(e.message); }
    setBanLoading(false);
  };

  const handleUnbanUser = async (u: AdminUser) => {
    try {
      await adminCall("unban_user", { user_id: u.user_id });
      toast.success("User unbanned");
      fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleCreatePromo = async () => {
    if (!newPromo.code || !newPromo.value) return;
    setPromoLoading(true);
    try {
      await adminCall("create_promo_code", {
        code: newPromo.code, value: Number(newPromo.value), type: newPromo.type,
        max_uses: Number(newPromo.max_uses) || 1, expires_at: newPromo.expires_at || null,
      });
      toast.success("Promo code created");
      setPromoDialog(false); setNewPromo({ code: "", value: "", max_uses: "1", expires_at: "", type: "flat" }); fetchData();
    } catch (e: any) { toast.error(e.message); }
    setPromoLoading(false);
  };

  const handleTogglePromo = async (promo: PromoCode) => {
    try {
      await adminCall("toggle_promo_code", { promo_id: promo.id, active: !promo.active });
      toast.success(promo.active ? "Promo disabled" : "Promo enabled"); fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDeletePromo = async (promo: PromoCode) => {
    try {
      await adminCall("delete_promo_code", { promo_id: promo.id });
      toast.success("Promo deleted"); fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleResetAll = async () => {
    if (resetConfirm !== "RESET ALL") return;
    setResetLoading(true);
    try {
      await adminCall("reset_all_balances");
      toast.success("All balances reset to $0.00");
      setResetDialog(false); setResetConfirm(""); fetchData();
    } catch (e: any) { toast.error(e.message); }
    setResetLoading(false);
  };

  const handleToggleRole = async (targetUser: AdminUser, role: string) => {
    try {
      if (targetUser.roles.includes(role)) {
        await adminCall("remove_role", { target_user_id: targetUser.user_id, role });
        toast.success(`Removed ${role} role`);
      } else {
        await adminCall("set_role", { target_user_id: targetUser.user_id, role });
        toast.success(`Added ${role} role`);
      }
      fetchData();
    } catch (e: any) { toast.error(e.message); }
  };

  const handleSaveDepositBonus = async () => {
    setSettingsLoading(true);
    try {
      await adminCall("update_site_setting", { key: "deposit_bonus_percent", value: depositBonus });
      toast.success(`Deposit bonus set to ${depositBonus}%`);
    } catch (e: any) { toast.error(e.message); }
    setSettingsLoading(false);
  };

  const handleTakedownSkins = async () => {
    if (takedownConfirm !== "TAKE DOWN") return;
    setTakedownLoading(true);
    try {
      await adminCall("update_site_setting", { key: "site_skins_enabled", value: "false" });
      toast.success("All site skins taken down");
      setSkinsEnabled(false);
      setTakedownDialog(false); setTakedownConfirm("");
    } catch (e: any) { toast.error(e.message); }
    setTakedownLoading(false);
  };

  const handleEnableSkins = async () => {
    try {
      await adminCall("update_site_setting", { key: "site_skins_enabled", value: "true" });
      toast.success("Site skins re-enabled");
      setSkinsEnabled(true);
    } catch (e: any) { toast.error(e.message); }
  };

  // ─── Loading / Access Denied ───
  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16 flex items-center justify-center">
          <div className="text-center space-y-4 p-8">
            <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
              <Shield className="h-8 w-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-display font-bold text-foreground">Access Denied</h1>
            <p className="text-muted-foreground">You don't have admin privileges.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-foreground">Admin Portal</h1>
                <p className="text-sm text-muted-foreground">Manage users, balances, bans, promos & site settings</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={fetchData} disabled={refreshing} className="gap-2">
              <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              Refresh
            </Button>
          </div>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              {[
                { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-primary" },
                { label: "Total Balance", value: `$${stats.totalBalance.toFixed(2)}`, icon: DollarSign, color: "text-chart-2" },
                { label: "Active Promos", value: stats.activePromos, icon: Gift, color: "text-chart-4" },
                { label: "Redemptions", value: stats.totalRedemptions, icon: BarChart3, color: "text-chart-3" },
                { label: "Banned Users", value: stats.bannedUsers, icon: Ban, color: "text-destructive" },
              ].map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <stat.icon className={cn("h-8 w-8", stat.color)} />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                        <p className="text-xl font-display font-bold text-foreground">{stat.value}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Tabs */}
          <Tabs defaultValue="users" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="users" className="gap-2"><Users className="h-4 w-4" />Users</TabsTrigger>
              <TabsTrigger value="promos" className="gap-2"><Gift className="h-4 w-4" />Promos</TabsTrigger>
              <TabsTrigger value="settings" className="gap-2"><Settings className="h-4 w-4" />Settings</TabsTrigger>
              <TabsTrigger value="danger" className="gap-2"><AlertTriangle className="h-4 w-4" />Danger</TabsTrigger>
            </TabsList>

            {/* ─── Users Tab ─── */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    User Management ({users.length})
                  </CardTitle>
                  <CardDescription>Search, manage balances, roles, and bans</CardDescription>
                  <div className="relative mt-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search by name, Steam ID, or user ID..."
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Steam ID</TableHead>
                          <TableHead>Balance</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Roles</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((u) => (
                          <TableRow key={u.user_id} className={cn(isBanned(u) && "bg-destructive/5")}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {u.avatar_url ? (
                                  <img src={u.avatar_url} alt="" className="h-8 w-8 rounded-lg" />
                                ) : (
                                  <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                                    <Users className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                )}
                                <span className="font-medium text-sm truncate max-w-[150px]">
                                  {u.display_name || "Unknown"}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">{u.steam_id}</TableCell>
                            <TableCell>
                              <span className="font-display font-bold text-primary">${Number(u.balance).toFixed(2)}</span>
                            </TableCell>
                            <TableCell>
                              {isBanned(u) ? (
                                <Badge variant="destructive" className="text-xs gap-1">
                                  <Ban className="h-3 w-3" />
                                  {isPermaBan(u) ? "Perma" : `Until ${new Date(u.banned_until!).toLocaleDateString()}`}
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">Active</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1 flex-wrap">
                                {u.roles.length > 0 ? u.roles.map((r) => (
                                  <Badge key={r} variant={r === "admin" ? "default" : "secondary"} className="text-xs">{r}</Badge>
                                )) : (
                                  <span className="text-xs text-muted-foreground">none</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1 flex-wrap">
                                <Button variant="outline" size="sm" onClick={() => { setBalanceDialog({ user: u, open: true }); setBalanceAmount(""); setBalanceOp("add"); }} className="gap-1 text-xs h-7">
                                  <Wallet className="h-3 w-3" />Balance
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => handleToggleRole(u, "admin")} className={cn("gap-1 text-xs h-7", u.roles.includes("admin") && "border-primary text-primary")}>
                                  <Crown className="h-3 w-3" />{u.roles.includes("admin") ? "Unadmin" : "Admin"}
                                </Button>
                                {isBanned(u) ? (
                                  <Button variant="outline" size="sm" onClick={() => handleUnbanUser(u)} className="gap-1 text-xs h-7 text-chart-2 border-chart-2">
                                    <ShieldOff className="h-3 w-3" />Unban
                                  </Button>
                                ) : (
                                  <Button variant="outline" size="sm" onClick={() => { setBanDialog({ user: u, open: true }); setBanType("perma"); setBanHours(""); setBanReason(""); }} className="gap-1 text-xs h-7 text-destructive border-destructive/30">
                                    <Ban className="h-3 w-3" />Ban
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                        {filteredUsers.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                              {userSearch ? "No users match your search" : "No users found"}
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ─── Promos Tab ─── */}
            <TabsContent value="promos">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2"><Gift className="h-5 w-5" />Promo Codes ({promoCodes.length})</CardTitle>
                    <CardDescription>Create and manage promotional codes</CardDescription>
                  </div>
                  <Dialog open={promoDialog} onOpenChange={setPromoDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="gap-2"><Plus className="h-4 w-4" />Create Code</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create Promo Code</DialogTitle>
                        <DialogDescription>Create a new promotional code for users</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Code</Label>
                          <Input value={newPromo.code} onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })} placeholder="e.g. WELCOME50" className="uppercase font-mono" />
                        </div>
                        <div>
                          <Label>Type</Label>
                          <Select value={newPromo.type} onValueChange={(v: "flat" | "percentage") => setNewPromo({ ...newPromo, type: v })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="flat">Flat ($) — gives fixed amount</SelectItem>
                              <SelectItem value="percentage">Percentage (%) — bonus on deposit</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>{newPromo.type === "percentage" ? "Bonus Percentage (%)" : "Value ($)"}</Label>
                          <Input type="number" value={newPromo.value} onChange={(e) => setNewPromo({ ...newPromo, value: e.target.value })} placeholder={newPromo.type === "percentage" ? "e.g. 15" : "e.g. 5.00"} min="0.01" step={newPromo.type === "percentage" ? "1" : "0.01"} />
                          {newPromo.type === "percentage" && (
                            <p className="text-xs text-muted-foreground mt-1">User deposits $5 → gets $5 + {newPromo.value || "X"}% = ${(5 + 5 * (Number(newPromo.value) || 0) / 100).toFixed(2)}</p>
                          )}
                        </div>
                        <div>
                          <Label>Max Uses</Label>
                          <Input type="number" value={newPromo.max_uses} onChange={(e) => setNewPromo({ ...newPromo, max_uses: e.target.value })} placeholder="1" min="1" />
                        </div>
                        <div>
                          <Label>Expires At (optional)</Label>
                          <Input type="datetime-local" value={newPromo.expires_at} onChange={(e) => setNewPromo({ ...newPromo, expires_at: e.target.value })} />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={handleCreatePromo} disabled={promoLoading || !newPromo.code || !newPromo.value} className="gap-2">
                          {promoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Create
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Code</TableHead>
                          <TableHead>Value</TableHead>
                          <TableHead>Uses</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Expires</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {promoCodes.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="font-mono font-bold tracking-wider">{p.code}</TableCell>
                            <TableCell className="font-display font-bold text-primary">
                              {p.type === "percentage" ? `${Number(p.value)}%` : `$${Number(p.value).toFixed(2)}`}
                              <Badge variant="secondary" className="ml-2 text-[10px]">{p.type === "percentage" ? "Deposit Bonus" : "Flat"}</Badge>
                            </TableCell>
                            <TableCell>{p.current_uses} / {p.max_uses}</TableCell>
                            <TableCell><Badge variant={p.active ? "default" : "secondary"}>{p.active ? "Active" : "Disabled"}</Badge></TableCell>
                            <TableCell className="text-xs text-muted-foreground">{p.expires_at ? new Date(p.expires_at).toLocaleDateString() : "Never"}</TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="outline" size="sm" onClick={() => handleTogglePromo(p)} className="h-7 text-xs gap-1">
                                  {p.active ? <Ban className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}{p.active ? "Disable" : "Enable"}
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => handleDeletePromo(p)} className="h-7 text-xs gap-1 text-destructive hover:text-destructive">
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                        {promoCodes.length === 0 && (
                          <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No promo codes yet</TableCell></TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ─── Settings Tab ─── */}
            <TabsContent value="settings">
              <div className="space-y-6">
                {/* Deposit Bonus */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Percent className="h-5 w-5" />Deposit Bonus</CardTitle>
                    <CardDescription>Add a percentage bonus on every deposit (e.g. deposit $5 → get extra 15% = $5.75 total)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end gap-4">
                      <div className="flex-1 max-w-xs">
                        <Label>Bonus Percentage (%)</Label>
                        <Input type="number" value={depositBonus} onChange={(e) => setDepositBonus(e.target.value)} min="0" max="100" step="1" />
                      </div>
                      <Button onClick={handleSaveDepositBonus} disabled={settingsLoading} className="gap-2">
                        {settingsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                        Save
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Currently: {depositBonus}% bonus on all deposits</p>
                  </CardContent>
                </Card>

                {/* Site Skins Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><PackageX className="h-5 w-5" />Site Skins</CardTitle>
                    <CardDescription>Control whether site skins are available for trading</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                      <div>
                        <p className="font-semibold text-foreground">Status: {skinsEnabled ? "🟢 Enabled" : "🔴 Disabled"}</p>
                        <p className="text-sm text-muted-foreground">{skinsEnabled ? "Users can browse and trade site skins" : "All site skins are hidden from users"}</p>
                      </div>
                      {skinsEnabled ? (
                        <Dialog open={takedownDialog} onOpenChange={setTakedownDialog}>
                          <DialogTrigger asChild>
                            <Button variant="destructive" size="sm" className="gap-2"><PackageX className="h-4 w-4" />Take Down All Skins</Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle className="text-destructive">⚠️ Take Down All Site Skins</DialogTitle>
                              <DialogDescription>This will hide all skins from the site. Users won't be able to trade. Type <strong>TAKE DOWN</strong> to confirm.</DialogDescription>
                            </DialogHeader>
                            <Input value={takedownConfirm} onChange={(e) => setTakedownConfirm(e.target.value.toUpperCase())} placeholder='Type "TAKE DOWN" to confirm' className="font-mono" />
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setTakedownDialog(false)}>Cancel</Button>
                              <Button variant="destructive" onClick={handleTakedownSkins} disabled={takedownConfirm !== "TAKE DOWN" || takedownLoading} className="gap-2">
                                {takedownLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageX className="h-4 w-4" />}Confirm
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      ) : (
                        <Button variant="outline" size="sm" onClick={handleEnableSkins} className="gap-2">
                          <CheckCircle2 className="h-4 w-4" />Re-enable Skins
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* ─── Danger Zone ─── */}
            <TabsContent value="danger">
              <Card className="border-destructive/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-5 w-5" />Danger Zone</CardTitle>
                  <CardDescription>Irreversible actions — use with extreme caution</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/30 bg-destructive/5">
                    <div>
                      <p className="font-semibold text-foreground">Reset All Balances</p>
                      <p className="text-sm text-muted-foreground">Set every user's balance to $0.00</p>
                    </div>
                    <Dialog open={resetDialog} onOpenChange={setResetDialog}>
                      <DialogTrigger asChild>
                        <Button variant="destructive" size="sm">Reset All Balances</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className="text-destructive">⚠️ Reset All Balances</DialogTitle>
                          <DialogDescription>This will set every user's balance to $0.00. Type <strong>RESET ALL</strong> to confirm.</DialogDescription>
                        </DialogHeader>
                        <Input value={resetConfirm} onChange={(e) => setResetConfirm(e.target.value)} placeholder='Type "RESET ALL" to confirm' className="font-mono" />
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setResetDialog(false)}>Cancel</Button>
                          <Button variant="destructive" onClick={handleResetAll} disabled={resetConfirm !== "RESET ALL" || resetLoading} className="gap-2">
                            {resetLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}Confirm Reset
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/30 bg-destructive/5">
                    <div>
                      <p className="font-semibold text-foreground">Disable All Promo Codes</p>
                      <p className="text-sm text-muted-foreground">Deactivate every active promo code</p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={async () => {
                      const activePromos = promoCodes.filter((p) => p.active);
                      for (const p of activePromos) await adminCall("toggle_promo_code", { promo_id: p.id, active: false });
                      toast.success(`Disabled ${activePromos.length} promo codes`); fetchData();
                    }}>Disable All Promos</Button>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/30 bg-destructive/5">
                    <div>
                      <p className="font-semibold text-foreground">Withdraw All Money</p>
                      <p className="text-sm text-muted-foreground">Reset all user balances and disable all promos</p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={async () => {
                      try {
                        await adminCall("reset_all_balances");
                        const activePromos = promoCodes.filter((p) => p.active);
                        for (const p of activePromos) await adminCall("toggle_promo_code", { promo_id: p.id, active: false });
                        toast.success("All money withdrawn and promos disabled"); fetchData();
                      } catch (e: any) { toast.error(e.message); }
                    }}>Withdraw All</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Balance Dialog */}
      <Dialog open={!!balanceDialog?.open} onOpenChange={(open) => !open && setBalanceDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Balance</DialogTitle>
            <DialogDescription>{balanceDialog?.user.display_name || "User"} — Current: ${Number(balanceDialog?.user.balance || 0).toFixed(2)}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Operation</Label>
              <Select value={balanceOp} onValueChange={(v: any) => setBalanceOp(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="add">Add to balance</SelectItem>
                  <SelectItem value="subtract">Subtract from balance</SelectItem>
                  <SelectItem value="set">Set exact balance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Amount ($)</Label>
              <Input type="number" value={balanceAmount} onChange={(e) => setBalanceAmount(e.target.value)} placeholder="0.00" min="0" step="0.01" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBalanceDialog(null)}>Cancel</Button>
            <Button onClick={handleUpdateBalance} disabled={balanceLoading || !balanceAmount} className="gap-2">
              {balanceLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ban Dialog */}
      <Dialog open={!!banDialog?.open} onOpenChange={(open) => !open && setBanDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive"><Ban className="h-5 w-5" />Ban User</DialogTitle>
            <DialogDescription>Ban {banDialog?.user.display_name || "this user"} from the platform</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Ban Type</Label>
              <Select value={banType} onValueChange={(v: any) => setBanType(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="perma">Permanent Ban</SelectItem>
                  <SelectItem value="timed">Timed Ban</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {banType === "timed" && (
              <div>
                <Label>Duration (hours)</Label>
                <Input type="number" value={banHours} onChange={(e) => setBanHours(e.target.value)} placeholder="e.g. 24 for 1 day" min="1" />
                <p className="text-xs text-muted-foreground mt-1">
                  {banHours ? `≈ ${Number(banHours) >= 24 ? `${Math.floor(Number(banHours) / 24)} day(s)` : `${banHours} hour(s)`}` : "Enter hours"}
                </p>
              </div>
            )}
            <div>
              <Label>Reason (optional)</Label>
              <Input value={banReason} onChange={(e) => setBanReason(e.target.value)} placeholder="e.g. Scamming, abuse..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBanDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleBanUser} disabled={banLoading || (banType === "timed" && !banHours)} className="gap-2">
              {banLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
              {banType === "perma" ? "Perma Ban" : "Ban"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPage;

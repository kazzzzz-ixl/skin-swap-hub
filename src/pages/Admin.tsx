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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
}

interface PromoCode {
  id: string;
  code: string;
  value: number;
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
}

const adminCall = async (action: string, params: Record<string, any> = {}) => {
  const { data, error } = await supabase.functions.invoke("admin", {
    body: { action, ...params },
  });

  if (error) {
    // Try to extract error message from response
    let errorMsg = "Request failed";
    try {
      const ctx = (error as any).context;
      if (ctx?.json) {
        const json = await ctx.json();
        errorMsg = json?.error || errorMsg;
      } else if (ctx?.text) {
        const text = await ctx.text();
        try {
          errorMsg = JSON.parse(text)?.error || errorMsg;
        } catch {
          errorMsg = text || errorMsg;
        }
      }
    } catch {}
    throw new Error(errorMsg);
  }

  if (data?.error) throw new Error(data.error);
  return data;
};

const AdminPage = () => {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Balance dialog
  const [balanceDialog, setBalanceDialog] = useState<{ user: AdminUser; open: boolean } | null>(null);
  const [balanceAmount, setBalanceAmount] = useState("");
  const [balanceOp, setBalanceOp] = useState<"add" | "subtract" | "set">("add");
  const [balanceLoading, setBalanceLoading] = useState(false);

  // Promo dialog
  const [promoDialog, setPromoDialog] = useState(false);
  const [newPromo, setNewPromo] = useState({ code: "", value: "", max_uses: "1", expires_at: "" });
  const [promoLoading, setPromoLoading] = useState(false);

  // Reset all dialog
  const [resetDialog, setResetDialog] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetConfirm, setResetConfirm] = useState("");

  const checkAdmin = useCallback(async () => {
    if (!user) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }
    try {
      await adminCall("get_stats");
      setIsAdmin(true);
    } catch {
      setIsAdmin(false);
    }
    setLoading(false);
  }, [user]);

  const fetchData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [statsData, usersData, promosData] = await Promise.all([
        adminCall("get_stats"),
        adminCall("get_users"),
        adminCall("get_promo_codes"),
      ]);
      setStats(statsData);
      setUsers(usersData.users || []);
      setPromoCodes(promosData.promo_codes || []);
    } catch (e: any) {
      toast.error(e.message);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => {
    if (!authLoading) checkAdmin();
  }, [authLoading, checkAdmin]);

  useEffect(() => {
    if (isAdmin) fetchData();
  }, [isAdmin, fetchData]);

  const handleUpdateBalance = async () => {
    if (!balanceDialog || !balanceAmount) return;
    setBalanceLoading(true);
    try {
      await adminCall("update_balance", {
        user_id: balanceDialog.user.user_id,
        amount: Number(balanceAmount),
        operation: balanceOp,
      });
      toast.success("Balance updated");
      setBalanceDialog(null);
      setBalanceAmount("");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    }
    setBalanceLoading(false);
  };

  const handleCreatePromo = async () => {
    if (!newPromo.code || !newPromo.value) return;
    setPromoLoading(true);
    try {
      await adminCall("create_promo_code", {
        code: newPromo.code,
        value: Number(newPromo.value),
        max_uses: Number(newPromo.max_uses) || 1,
        expires_at: newPromo.expires_at || null,
      });
      toast.success("Promo code created");
      setPromoDialog(false);
      setNewPromo({ code: "", value: "", max_uses: "1", expires_at: "" });
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    }
    setPromoLoading(false);
  };

  const handleTogglePromo = async (promo: PromoCode) => {
    try {
      await adminCall("toggle_promo_code", { promo_id: promo.id, active: !promo.active });
      toast.success(promo.active ? "Promo disabled" : "Promo enabled");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleDeletePromo = async (promo: PromoCode) => {
    try {
      await adminCall("delete_promo_code", { promo_id: promo.id });
      toast.success("Promo deleted");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleResetAll = async () => {
    if (resetConfirm !== "RESET ALL") return;
    setResetLoading(true);
    try {
      await adminCall("reset_all_balances");
      toast.success("All balances reset to $0.00");
      setResetDialog(false);
      setResetConfirm("");
      fetchData();
    } catch (e: any) {
      toast.error(e.message);
    }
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
    } catch (e: any) {
      toast.error(e.message);
    }
  };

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
                <p className="text-sm text-muted-foreground">Manage users, balances, and promo codes</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={fetchData} disabled={refreshing} className="gap-2">
              <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              Refresh
            </Button>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-primary" },
                { label: "Total Balance", value: `$${stats.totalBalance.toFixed(2)}`, icon: DollarSign, color: "text-chart-2" },
                { label: "Active Promos", value: stats.activePromos, icon: Gift, color: "text-chart-4" },
                { label: "Redemptions", value: stats.totalRedemptions, icon: BarChart3, color: "text-chart-3" },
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
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="users" className="gap-2"><Users className="h-4 w-4" />Users</TabsTrigger>
              <TabsTrigger value="promos" className="gap-2"><Gift className="h-4 w-4" />Promo Codes</TabsTrigger>
              <TabsTrigger value="danger" className="gap-2"><AlertTriangle className="h-4 w-4" />Danger Zone</TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    User Management ({users.length})
                  </CardTitle>
                  <CardDescription>View and manage all users, balances, and roles</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Steam ID</TableHead>
                          <TableHead>Balance</TableHead>
                          <TableHead>Roles</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((u) => (
                          <TableRow key={u.user_id}>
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
                              <div className="flex gap-1 flex-wrap">
                                {u.roles.length > 0 ? u.roles.map((r) => (
                                  <Badge key={r} variant={r === "admin" ? "default" : "secondary"} className="text-xs">
                                    {r}
                                  </Badge>
                                )) : (
                                  <span className="text-xs text-muted-foreground">none</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setBalanceDialog({ user: u, open: true });
                                    setBalanceAmount("");
                                    setBalanceOp("add");
                                  }}
                                  className="gap-1 text-xs h-7"
                                >
                                  <Wallet className="h-3 w-3" />
                                  Balance
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleToggleRole(u, "admin")}
                                  className={cn("gap-1 text-xs h-7", u.roles.includes("admin") && "border-primary text-primary")}
                                >
                                  <Crown className="h-3 w-3" />
                                  {u.roles.includes("admin") ? "Remove Admin" : "Make Admin"}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                        {users.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                              No users found
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Promo Codes Tab */}
            <TabsContent value="promos">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Gift className="h-5 w-5" />
                      Promo Codes ({promoCodes.length})
                    </CardTitle>
                    <CardDescription>Create and manage promotional codes</CardDescription>
                  </div>
                  <Dialog open={promoDialog} onOpenChange={setPromoDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="gap-2">
                        <Plus className="h-4 w-4" />
                        Create Code
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create Promo Code</DialogTitle>
                        <DialogDescription>Create a new promotional code for users</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Code</Label>
                          <Input
                            value={newPromo.code}
                            onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                            placeholder="e.g. WELCOME50"
                            className="uppercase font-mono"
                          />
                        </div>
                        <div>
                          <Label>Value ($)</Label>
                          <Input
                            type="number"
                            value={newPromo.value}
                            onChange={(e) => setNewPromo({ ...newPromo, value: e.target.value })}
                            placeholder="e.g. 5.00"
                            min="0.01"
                            step="0.01"
                          />
                        </div>
                        <div>
                          <Label>Max Uses</Label>
                          <Input
                            type="number"
                            value={newPromo.max_uses}
                            onChange={(e) => setNewPromo({ ...newPromo, max_uses: e.target.value })}
                            placeholder="1"
                            min="1"
                          />
                        </div>
                        <div>
                          <Label>Expires At (optional)</Label>
                          <Input
                            type="datetime-local"
                            value={newPromo.expires_at}
                            onChange={(e) => setNewPromo({ ...newPromo, expires_at: e.target.value })}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={handleCreatePromo} disabled={promoLoading || !newPromo.code || !newPromo.value} className="gap-2">
                          {promoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                          Create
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
                            <TableCell className="font-display font-bold text-primary">${Number(p.value).toFixed(2)}</TableCell>
                            <TableCell>{p.current_uses} / {p.max_uses}</TableCell>
                            <TableCell>
                              <Badge variant={p.active ? "default" : "secondary"}>
                                {p.active ? "Active" : "Disabled"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {p.expires_at ? new Date(p.expires_at).toLocaleDateString() : "Never"}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleTogglePromo(p)}
                                  className="h-7 text-xs gap-1"
                                >
                                  {p.active ? <Ban className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                                  {p.active ? "Disable" : "Enable"}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeletePromo(p)}
                                  className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                        {promoCodes.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                              No promo codes yet
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Danger Zone Tab */}
            <TabsContent value="danger">
              <Card className="border-destructive/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5" />
                    Danger Zone
                  </CardTitle>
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
                          <DialogDescription>
                            This will set every user's balance to $0.00. This action cannot be undone.
                            Type <strong>RESET ALL</strong> to confirm.
                          </DialogDescription>
                        </DialogHeader>
                        <Input
                          value={resetConfirm}
                          onChange={(e) => setResetConfirm(e.target.value)}
                          placeholder='Type "RESET ALL" to confirm'
                          className="font-mono"
                        />
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setResetDialog(false)}>Cancel</Button>
                          <Button
                            variant="destructive"
                            onClick={handleResetAll}
                            disabled={resetConfirm !== "RESET ALL" || resetLoading}
                            className="gap-2"
                          >
                            {resetLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}
                            Confirm Reset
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
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={async () => {
                        const activePromos = promoCodes.filter((p) => p.active);
                        for (const p of activePromos) {
                          await adminCall("toggle_promo_code", { promo_id: p.id, active: false });
                        }
                        toast.success(`Disabled ${activePromos.length} promo codes`);
                        fetchData();
                      }}
                    >
                      Disable All Promos
                    </Button>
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
            <DialogDescription>
              {balanceDialog?.user.display_name || "User"} — Current: ${Number(balanceDialog?.user.balance || 0).toFixed(2)}
            </DialogDescription>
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
              <Input
                type="number"
                value={balanceAmount}
                onChange={(e) => setBalanceAmount(e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBalanceDialog(null)}>Cancel</Button>
            <Button onClick={handleUpdateBalance} disabled={balanceLoading || !balanceAmount} className="gap-2">
              {balanceLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPage;

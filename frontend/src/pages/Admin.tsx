import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";
import { Users, Map, Mail, BarChart3, Download, Search, Loader2, ShieldAlert } from "lucide-react";

interface OverviewData { totalUsers: number; totalYatra: number; totalNewsletter: number }
interface UserRow { user_id: string; full_name: string | null; created_at: string }
interface YatraRow { id: string; user_id: string; origin_city: string; duration: string; interests: string[]; budget: number; created_at: string }
interface NewsletterRow { id: string; email: string; created_at: string }

const ADMIN_EMAIL = "saksham.mahendra123@gmail.com";

const exportCSV = (rows: unknown[], filename: string) => {
  if (!rows.length) return;
  const typedRows = rows as Record<string, unknown>[];
  const headers = Object.keys(typedRows[0]);
  const csv = [
    headers.join(","),
    ...typedRows.map((r) => headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
};

const normalizeEmail = (email?: string | null) => email?.trim().toLowerCase() ?? "";

const Admin = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const isAdmin = normalizeEmail(user?.email) === ADMIN_EMAIL;

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [yatra, setYatra] = useState<YatraRow[]>([]);
  const [newsletter, setNewsletter] = useState<NewsletterRow[]>([]);
  const [nlTotal, setNlTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (authLoading) return;
    if (!user || !isAdmin) {
      navigate("/", { replace: true });
    }
  }, [user, authLoading, isAdmin, navigate]);

  const loadOverview = async () => {
    const [profilesCountResult, yatraCountResult, newsletterCountResult] = await Promise.all([
      supabase.from("profiles").select("user_id", { count: "exact", head: true }),
      supabase.from("yatra_submissions").select("id", { count: "exact", head: true }),
      supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
    ]);

    const firstError = profilesCountResult.error || yatraCountResult.error || newsletterCountResult.error;
    if (firstError) throw firstError;

    setOverview({
      totalUsers: profilesCountResult.count ?? 0,
      totalYatra: yatraCountResult.count ?? 0,
      totalNewsletter: newsletterCountResult.count ?? 0,
    });
  };

  const loadUsers = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("user_id, full_name, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    setUsers(data ?? []);
  };

  const loadYatra = async () => {
    const { data, error } = await supabase
      .from("yatra_submissions")
      .select("id, user_id, origin_city, duration, interests, budget, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    setYatra(data ?? []);
  };

  const loadNewsletter = async () => {
    const { data, error, count } = await supabase
      .from("newsletter_subscribers")
      .select("id, email, created_at", { count: "exact" })
      .order("created_at", { ascending: false });

    if (error) throw error;
    setNewsletter(data ?? []);
    setNlTotal(count ?? data?.length ?? 0);
  };

  const loadTab = useCallback(async (tab: string) => {
    setLoading(true);
    setError(null);

    try {
      if (tab === "overview") {
        await loadOverview();
      } else if (tab === "users") {
        await loadUsers();
      } else if (tab === "yatra") {
        await loadYatra();
      } else if (tab === "newsletter") {
        await loadNewsletter();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error(`Failed to load ${tab} admin data`, err);
      setError(`Failed to load ${tab} data: ${message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !user || !isAdmin) return;
    void loadTab(activeTab);
  }, [user, authLoading, isAdmin, activeTab, loadTab]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  const filteredUsers = userSearch
    ? users.filter((u) => u.user_id.toLowerCase().includes(userSearch.toLowerCase()) || u.full_name?.toLowerCase().includes(userSearch.toLowerCase()))
    : users;

  const statCards = overview
    ? [
        { label: "कुल उपयोगकर्ता", value: overview.totalUsers, icon: Users },
        { label: "यात्रा सबमिशन", value: overview.totalYatra, icon: Map },
        { label: "न्यूज़लेटर सब्सक्राइबर", value: overview.totalNewsletter, icon: Mail },
      ]
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-24 pb-16 px-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <ShieldAlert className="text-primary" size={28} />
          <div>
            <h1 className="font-display text-3xl md:text-4xl text-primary font-bold">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Signed in as {user.email}</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v)}>
          <TabsList className="bg-card border border-border mb-6">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <BarChart3 size={16} className="mr-1" /> Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Users size={16} className="mr-1" /> Users
            </TabsTrigger>
            <TabsTrigger value="yatra" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Map size={16} className="mr-1" /> Yatra
            </TabsTrigger>
            <TabsTrigger value="newsletter" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Mail size={16} className="mr-1" /> Newsletter
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {loading ? (
              <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary" size={28} /></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {statCards.map((s) => (
                  <Card key={s.label} className="bg-card border-primary/20 shadow-lg shadow-primary/5">
                    <CardContent className="p-8 text-center">
                      <s.icon className="mx-auto mb-3 text-primary" size={36} />
                      <p className="text-4xl font-bold text-primary mb-2">{s.value}</p>
                      <p className="text-muted-foreground text-sm">{s.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="users">
            <div className="flex items-center gap-3 mb-4">
              <Search size={16} className="text-muted-foreground" />
              <Input
                placeholder="Search by name or user ID..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="max-w-sm bg-card border-border"
              />
            </div>
            {loading ? (
              <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary" size={28} /></div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-card">
                      <TableHead>User ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((u) => (
                      <TableRow key={u.user_id}>
                        <TableCell className="font-mono text-xs">{u.user_id}</TableCell>
                        <TableCell>{u.full_name || "—"}</TableCell>
                        <TableCell>{new Date(u.created_at).toLocaleDateString("hi-IN")}</TableCell>
                      </TableRow>
                    ))}
                    {!filteredUsers.length && (
                      <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No users found</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="yatra">
            <div className="flex justify-end mb-4">
              <Button variant="outline" size="sm" onClick={() => exportCSV(yatra, "yatra_submissions.csv")} className="border-primary/30 text-primary hover:bg-primary/10">
                <Download size={14} className="mr-1" /> Export CSV
              </Button>
            </div>
            {loading ? (
              <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary" size={28} /></div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-card">
                      <TableHead>User ID</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Interests</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {yatra.map((y) => (
                      <TableRow key={y.id}>
                        <TableCell className="font-mono text-xs">{y.user_id}</TableCell>
                        <TableCell>{y.origin_city}</TableCell>
                        <TableCell>{y.duration}</TableCell>
                        <TableCell>{y.interests?.join(", ")}</TableCell>
                        <TableCell>₹{y.budget?.toLocaleString("hi-IN")}</TableCell>
                        <TableCell>{new Date(y.created_at).toLocaleDateString("hi-IN")}</TableCell>
                      </TableRow>
                    ))}
                    {!yatra.length && (
                      <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No submissions</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          <TabsContent value="newsletter">
            <div className="flex items-center justify-between mb-4">
              <p className="text-muted-foreground">Total: <span className="text-primary font-bold">{nlTotal}</span></p>
              <Button variant="outline" size="sm" onClick={() => exportCSV(newsletter, "newsletter_subscribers.csv")} className="border-primary/30 text-primary hover:bg-primary/10">
                <Download size={14} className="mr-1" /> Export CSV
              </Button>
            </div>
            {loading ? (
              <div className="flex justify-center py-16"><Loader2 className="animate-spin text-primary" size={28} /></div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-card">
                      <TableHead>Email</TableHead>
                      <TableHead>Subscribed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {newsletter.map((n) => (
                      <TableRow key={n.id}>
                        <TableCell>{n.email}</TableCell>
                        <TableCell>{new Date(n.created_at).toLocaleDateString("hi-IN")}</TableCell>
                      </TableRow>
                    ))}
                    {!newsletter.length && (
                      <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground py-8">No subscribers</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;

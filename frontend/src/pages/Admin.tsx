import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Download,
  Loader2,
  Mail,
  Map,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";

interface OverviewData { totalUsers: number; totalYatra: number; totalNewsletter: number }
interface UserRow { user_id: string; full_name: string | null; created_at: string }
interface YatraRow { id: string; user_id: string; origin_city: string; duration: string; interests: string[]; budget: number; created_at: string }
interface NewsletterRow { id: string; email: string; created_at: string }

const ADMIN_EMAIL = "saksham.mahendra123@gmail.com";
const PAGE_SIZE = 8;

const exportCSV = (rows: unknown[], filename: string) => {
  if (!rows.length) return;
  const typedRows = rows as Record<string, unknown>[];
  const headers = Object.keys(typedRows[0]);
  const csv = [
    headers.join(","),
    ...typedRows.map((r) => headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 300);
};

const normalizeEmail = (email?: string | null) => email?.trim().toLowerCase() ?? "";
const formatDate = (date: string) => new Date(date).toLocaleDateString("hi-IN", { day: "2-digit", month: "short", year: "numeric" });
const formatCompact = (value: number) => new Intl.NumberFormat("en-IN", { notation: "compact" }).format(value);
const formatCurrency = (value: number) => `₹${value.toLocaleString("hi-IN")}`;
const shortenId = (value: string) => `${value.slice(0, 8)}...${value.slice(-4)}`;

const EmptyStateCard = ({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) => (
  <div className="rounded-2xl border border-dashed border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background px-6 py-12 text-center">
    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
      <Icon size={24} />
    </div>
    <h3 className="font-display text-xl text-foreground">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
  </div>
);

const TabLoader = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <Card className="overflow-hidden border-primary/15 bg-card/90 shadow-xl shadow-primary/5">
    <CardContent className="flex min-h-[300px] flex-col items-center justify-center gap-4 px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
        <Loader2 className="animate-spin" size={24} />
      </div>
      <div>
        <p className="font-display text-xl text-foreground">{title}</p>
        <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </CardContent>
  </Card>
);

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
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [yatraSearch, setYatraSearch] = useState("");
  const [newsletterSearch, setNewsletterSearch] = useState("");
  const [visibleUsers, setVisibleUsers] = useState(PAGE_SIZE);
  const [visibleYatra, setVisibleYatra] = useState(PAGE_SIZE);
  const [visibleNewsletter, setVisibleNewsletter] = useState(PAGE_SIZE);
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
      setLastSyncedAt(new Date().toISOString());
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

  useEffect(() => {
    setVisibleUsers(PAGE_SIZE);
  }, [userSearch]);

  useEffect(() => {
    setVisibleYatra(PAGE_SIZE);
  }, [yatraSearch]);

  useEffect(() => {
    setVisibleNewsletter(PAGE_SIZE);
  }, [newsletterSearch]);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    if (!query) return users;
    return users.filter((item) =>
      item.user_id.toLowerCase().includes(query) ||
      item.full_name?.toLowerCase().includes(query),
    );
  }, [users, userSearch]);

  const filteredYatra = useMemo(() => {
    const query = yatraSearch.trim().toLowerCase();
    if (!query) return yatra;
    return yatra.filter((item) =>
      item.user_id.toLowerCase().includes(query) ||
      item.origin_city.toLowerCase().includes(query) ||
      item.duration.toLowerCase().includes(query) ||
      item.interests.join(" ").toLowerCase().includes(query),
    );
  }, [yatra, yatraSearch]);

  const filteredNewsletter = useMemo(() => {
    const query = newsletterSearch.trim().toLowerCase();
    if (!query) return newsletter;
    return newsletter.filter((item) => item.email.toLowerCase().includes(query));
  }, [newsletter, newsletterSearch]);

  const visibleUserRows = filteredUsers.slice(0, visibleUsers);
  const visibleYatraRows = filteredYatra.slice(0, visibleYatra);
  const visibleNewsletterRows = filteredNewsletter.slice(0, visibleNewsletter);

  const tableCounts = {
    users: overview?.totalUsers ?? users.length,
    yatra: overview?.totalYatra ?? yatra.length,
    newsletter: overview?.totalNewsletter ?? nlTotal,
  };

  const statCards = overview
    ? [
        {
          label: "कुल उपयोगकर्ता",
          subtitle: "Community members / सदस्य",
          value: overview.totalUsers,
          accent: "from-amber-500/15 via-orange-500/10 to-primary/5",
          icon: Users,
        },
        {
          label: "यात्रा सबमिशन",
          subtitle: "Active pilgrimage plans",
          value: overview.totalYatra,
          accent: "from-rose-500/15 via-orange-500/10 to-primary/5",
          icon: Map,
        },
        {
          label: "न्यूज़लेटर सब्सक्राइबर",
          subtitle: "Rahasya updates / जुड़ाव",
          value: overview.totalNewsletter,
          accent: "from-yellow-500/15 via-amber-500/10 to-primary/5",
          icon: Mail,
        },
      ]
    : [];

  const adminPillars = [
    {
      title: "Live Supabase Feed",
      description: "डेटा सीधे tables से आ रहा है — fast, transparent, reliable.",
    },
    {
      title: "Secure प्रवेश",
      description: "Only the authorized admin email can open this darbar.",
    },
    {
      title: "CSV Ready",
      description: "Filtered data can be exported instantly for offline review.",
    },
  ];

  const dashboardPulse = [
    {
      label: "Current view",
      value: activeTab === "overview" ? "सारांश / Overview" : activeTab === "users" ? "उपयोगकर्ता / Users" : activeTab === "yatra" ? "यात्रा / Yatra" : "Newsletter",
    },
    {
      label: "Last sync",
      value: lastSyncedAt
        ? new Date(lastSyncedAt).toLocaleTimeString("hi-IN", { hour: "2-digit", minute: "2-digit" })
        : "Pending",
    },
    {
      label: "Newest member",
      value: users[0]?.full_name || (users[0]?.user_id ? shortenId(users[0].user_id) : "Refresh users tab"),
    },
    {
      label: "Latest yatra",
      value: yatra[0]?.origin_city || "कोई submission नहीं",
    },
  ];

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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="relative overflow-hidden px-4 pb-16 pt-24">
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-6xl rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl space-y-8">
          <section className="relative overflow-hidden rounded-[28px] border border-primary/15 bg-card/95 shadow-2xl shadow-primary/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.16),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(251,191,36,0.12),transparent_28%)]" />
            <div className="relative grid gap-8 px-6 py-8 md:px-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-end">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="border-primary/20 bg-primary/10 px-3 py-1 text-primary hover:bg-primary/10">
                    <Sparkles size={14} className="mr-2" /> Admin Seva Panel
                  </Badge>
                  <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
                    <ShieldCheck size={14} className="mr-2" /> Authorized Darshan
                  </Badge>
                </div>

                <div>
                  <div className="mb-3 flex items-center gap-3">
                    <ShieldAlert className="text-primary" size={28} />
                    <p className="text-sm uppercase tracking-[0.28em] text-primary/80">BrajSoul Admin</p>
                  </div>
                  <h1 className="font-display text-3xl font-bold tracking-tight text-primary md:text-5xl">
                    प्रशासन डैशबोर्ड, refined for daily seva
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
                    A cleaner multilingual control room for users, yatra requests, and newsletter insights — still rooted in the same BrajSoul visual language.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 text-sm">
                  <Badge variant="outline" className="border-primary/20 bg-background/60 px-3 py-1 text-foreground">
                    Direct Supabase sync
                  </Badge>
                  <Badge variant="outline" className="border-primary/20 bg-background/60 px-3 py-1 text-foreground">
                    Multilingual UX
                  </Badge>
                  <Badge variant="outline" className="border-primary/20 bg-background/60 px-3 py-1 text-foreground">
                    Export-friendly tables
                  </Badge>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Card className="border-primary/15 bg-background/70 backdrop-blur">
                  <CardContent className="p-5">
                    <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Signed in</p>
                    <p className="mt-2 break-all text-sm font-medium text-foreground">{user.email}</p>
                  </CardContent>
                </Card>
                <Card className="border-primary/15 bg-background/70 backdrop-blur">
                  <CardContent className="p-5">
                    <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Refresh state</p>
                    <p className="mt-2 text-sm font-medium text-foreground">{lastSyncedAt ? "Live & synced" : "Ready to sync"}</p>
                  </CardContent>
                </Card>
                <Card className="border-primary/15 bg-background/70 backdrop-blur sm:col-span-2">
                  <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Current focus</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{activeTab === "overview" ? "Overview" : activeTab === "users" ? "Users" : activeTab === "yatra" ? "Yatra" : "Newsletter"}</p>
                    </div>
                    <Button onClick={() => void loadTab(activeTab)} disabled={loading} className="gap-2 rounded-full px-5">
                      <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                      Refresh / ताज़ा करें
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {error && (
            <div className="flex flex-col gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">Data load issue</p>
                <p className="mt-1 text-destructive/90">{error}</p>
              </div>
              <Button variant="outline" onClick={() => void loadTab(activeTab)} className="border-destructive/30 bg-background/80 text-destructive hover:bg-destructive/10">
                Retry current view
              </Button>
            </div>
          )}

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value)} className="space-y-6">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-2xl border border-primary/15 bg-card/85 p-2 md:grid-cols-4">
              {[
                { value: "overview", label: "Overview", hint: "सारांश", icon: BarChart3, count: overview ? overview.totalUsers + overview.totalYatra + overview.totalNewsletter : null },
                { value: "users", label: "Users", hint: "उपयोगकर्ता", icon: Users, count: tableCounts.users },
                { value: "yatra", label: "Yatra", hint: "यात्रा", icon: Map, count: tableCounts.yatra },
                { value: "newsletter", label: "Newsletter", hint: "पत्रिका", icon: Mail, count: tableCounts.newsletter },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="group h-auto rounded-xl border border-transparent bg-transparent px-4 py-4 text-left data-[state=active]:border-primary/25 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/15 bg-background/80 text-primary transition group-data-[state=active]:border-primary/30 group-data-[state=active]:bg-primary/10">
                          <Icon size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-none">{tab.label}</p>
                          <p className="mt-1 text-xs text-muted-foreground group-data-[state=active]:text-primary/80">{tab.hint}</p>
                        </div>
                      </div>
                      {tab.count !== null && (
                        <Badge variant="outline" className="border-primary/20 bg-background/70 text-foreground">
                          {formatCompact(tab.count)}
                        </Badge>
                      )}
                    </div>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {loading ? (
                <TabLoader title="Overview को polish किया जा रहा है" subtitle="Live metrics syncing from Supabase..." />
              ) : (
                <>
                  <div className="grid gap-4 lg:grid-cols-3">
                    {statCards.map((card) => {
                      const Icon = card.icon;
                      return (
                        <Card key={card.label} className="overflow-hidden border-primary/15 bg-card/95 shadow-xl shadow-primary/5">
                          <CardContent className={`relative p-6 bg-gradient-to-br ${card.accent}`}>
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.10),transparent_28%)]" />
                            <div className="relative flex items-start justify-between gap-4">
                              <div>
                                <p className="text-sm font-medium text-foreground">{card.label}</p>
                                <p className="mt-1 text-sm text-muted-foreground">{card.subtitle}</p>
                              </div>
                              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/15 bg-background/75 text-primary">
                                <Icon size={22} />
                              </div>
                            </div>
                            <div className="relative mt-8 flex items-end justify-between gap-4">
                              <p className="font-display text-4xl font-bold tracking-tight text-primary">{card.value}</p>
                              <Badge variant="outline" className="border-primary/20 bg-background/70 text-foreground">
                                Live count
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
                    <Card className="border-primary/15 bg-card/95 shadow-xl shadow-primary/5">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.22em] text-primary/80">Seva Snapshot</p>
                            <h2 className="mt-2 font-display text-2xl text-foreground">BrajSoul admin pillars</h2>
                          </div>
                          <Sparkles className="text-primary" size={22} />
                        </div>
                        <div className="mt-6 grid gap-3 md:grid-cols-3">
                          {adminPillars.map((pillar) => (
                            <div key={pillar.title} className="rounded-2xl border border-primary/10 bg-background/70 p-4">
                              <p className="font-medium text-foreground">{pillar.title}</p>
                              <p className="mt-2 text-sm leading-6 text-muted-foreground">{pillar.description}</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-primary/15 bg-card/95 shadow-xl shadow-primary/5">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.22em] text-primary/80">Pulse / नाड़ी</p>
                            <h2 className="mt-2 font-display text-2xl text-foreground">Dashboard rhythm</h2>
                          </div>
                          <CalendarDays className="text-primary" size={22} />
                        </div>
                        <div className="mt-6 space-y-3">
                          {dashboardPulse.map((item) => (
                            <div key={item.label} className="flex items-center justify-between gap-4 rounded-2xl border border-primary/10 bg-background/70 px-4 py-3">
                              <p className="text-sm text-muted-foreground">{item.label}</p>
                              <p className="text-sm font-medium text-foreground">{item.value}</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="users">
              <Card className="border-primary/15 bg-card/95 shadow-xl shadow-primary/5">
                <CardContent className="space-y-5 p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-primary/80">Users / उपयोगकर्ता</p>
                      <h2 className="mt-2 font-display text-2xl text-foreground">Community members</h2>
                      <p className="mt-2 text-sm text-muted-foreground">Search, review, and export registered BrajSoul profiles with a cleaner view.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="outline" className="border-primary/20 bg-background/70 px-3 py-1 text-foreground">
                        Showing {visibleUserRows.length} / {filteredUsers.length}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!filteredUsers.length}
                        onClick={() => exportCSV(filteredUsers, "profiles.csv")}
                        className="border-primary/25 bg-background/70 text-primary hover:bg-primary/10"
                      >
                        <Download size={14} className="mr-2" /> Export CSV
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-2xl border border-primary/10 bg-background/60 p-4 md:flex-row md:items-center md:justify-between">
                    <div className="relative w-full max-w-xl">
                      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <Input
                        placeholder="नाम, user ID, या पहचान खोजें..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="border-primary/15 bg-background pl-10"
                      />
                    </div>
                    <Badge variant="outline" className="border-primary/20 bg-primary/5 px-3 py-1 text-primary">
                      Total members: {tableCounts.users}
                    </Badge>
                  </div>

                  {loading ? (
                    <TabLoader title="Users panel syncing" subtitle="Profiles table से जानकारी लाई जा रही है..." />
                  ) : !filteredUsers.length ? (
                    <EmptyStateCard
                      icon={Users}
                      title="कोई उपयोगकर्ता नहीं मिला"
                      description="Try a different search term, or refresh the panel to fetch the latest BrajSoul profiles."
                    />
                  ) : (
                    <>
                      <div className="overflow-hidden rounded-2xl border border-primary/10 bg-background/60">
                        <Table>
                          <TableHeader>
                            <TableRow className="border-primary/10 bg-primary/5 hover:bg-primary/5">
                              <TableHead>#</TableHead>
                              <TableHead>Member</TableHead>
                              <TableHead>User ID</TableHead>
                              <TableHead>Joined</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {visibleUserRows.map((item, index) => (
                              <TableRow key={item.user_id} className="border-primary/10 hover:bg-primary/5">
                                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium text-foreground">{item.full_name || "नाम उपलब्ध नहीं"}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">BrajSoul member</p>
                                  </div>
                                </TableCell>
                                <TableCell className="font-mono text-xs text-muted-foreground">{shortenId(item.user_id)}</TableCell>
                                <TableCell>{formatDate(item.created_at)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {filteredUsers.length > PAGE_SIZE && (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm text-muted-foreground">Need more records? Continue revealing the list without leaving this dashboard.</p>
                          <div className="flex gap-3">
                            {visibleUsers < filteredUsers.length && (
                              <Button variant="outline" onClick={() => setVisibleUsers((prev) => prev + PAGE_SIZE)} className="border-primary/20 bg-background/70 text-primary hover:bg-primary/10">
                                Load more <ArrowRight size={14} className="ml-2" />
                              </Button>
                            )}
                            {visibleUsers > PAGE_SIZE && (
                              <Button variant="ghost" onClick={() => setVisibleUsers(PAGE_SIZE)} className="text-muted-foreground hover:text-foreground">
                                Show less
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="yatra">
              <Card className="border-primary/15 bg-card/95 shadow-xl shadow-primary/5">
                <CardContent className="space-y-5 p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-primary/80">Yatra / यात्रा</p>
                      <h2 className="mt-2 font-display text-2xl text-foreground">Pilgrimage submissions</h2>
                      <p className="mt-2 text-sm text-muted-foreground">A warmer, easier-to-scan view of origin cities, intentions, budgets, and interests.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="outline" className="border-primary/20 bg-background/70 px-3 py-1 text-foreground">
                        Showing {visibleYatraRows.length} / {filteredYatra.length}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!filteredYatra.length}
                        onClick={() => exportCSV(filteredYatra, "yatra_submissions.csv")}
                        className="border-primary/25 bg-background/70 text-primary hover:bg-primary/10"
                      >
                        <Download size={14} className="mr-2" /> Export CSV
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-2xl border border-primary/10 bg-background/60 p-4 md:flex-row md:items-center md:justify-between">
                    <div className="relative w-full max-w-xl">
                      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <Input
                        placeholder="City, duration, interests, या user ID खोजें..."
                        value={yatraSearch}
                        onChange={(e) => setYatraSearch(e.target.value)}
                        className="border-primary/15 bg-background pl-10"
                      />
                    </div>
                    <Badge variant="outline" className="border-primary/20 bg-primary/5 px-3 py-1 text-primary">
                      Total submissions: {tableCounts.yatra}
                    </Badge>
                  </div>

                  {loading ? (
                    <TabLoader title="Yatra panel syncing" subtitle="Pilgrimage submissions ko सजाया जा रहा है..." />
                  ) : !filteredYatra.length ? (
                    <EmptyStateCard
                      icon={Map}
                      title="अभी कोई यात्रा submission नहीं है"
                      description="When devotees start planning their Braj journey, those entries will appear here with a cleaner summary view."
                    />
                  ) : (
                    <>
                      <div className="overflow-hidden rounded-2xl border border-primary/10 bg-background/60">
                        <Table>
                          <TableHeader>
                            <TableRow className="border-primary/10 bg-primary/5 hover:bg-primary/5">
                              <TableHead>User</TableHead>
                              <TableHead>Origin</TableHead>
                              <TableHead>Duration</TableHead>
                              <TableHead>Interests</TableHead>
                              <TableHead>Budget</TableHead>
                              <TableHead>Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {visibleYatraRows.map((item) => (
                              <TableRow key={item.id} className="border-primary/10 hover:bg-primary/5">
                                <TableCell className="font-mono text-xs text-muted-foreground">{shortenId(item.user_id)}</TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium text-foreground">{item.origin_city}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">Pilgrim origin</p>
                                  </div>
                                </TableCell>
                                <TableCell>{item.duration}</TableCell>
                                <TableCell>
                                  <div className="flex max-w-xs flex-wrap gap-2">
                                    {item.interests.map((interest) => (
                                      <Badge key={`${item.id}-${interest}`} variant="outline" className="border-primary/15 bg-background/80 text-foreground">
                                        {interest}
                                      </Badge>
                                    ))}
                                  </div>
                                </TableCell>
                                <TableCell className="font-medium text-primary">{formatCurrency(item.budget)}</TableCell>
                                <TableCell>{formatDate(item.created_at)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {filteredYatra.length > PAGE_SIZE && (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm text-muted-foreground">Reveal more yatra requests gradually to keep the dashboard uncluttered.</p>
                          <div className="flex gap-3">
                            {visibleYatra < filteredYatra.length && (
                              <Button variant="outline" onClick={() => setVisibleYatra((prev) => prev + PAGE_SIZE)} className="border-primary/20 bg-background/70 text-primary hover:bg-primary/10">
                                Load more <ArrowRight size={14} className="ml-2" />
                              </Button>
                            )}
                            {visibleYatra > PAGE_SIZE && (
                              <Button variant="ghost" onClick={() => setVisibleYatra(PAGE_SIZE)} className="text-muted-foreground hover:text-foreground">
                                Show less
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="newsletter">
              <Card className="border-primary/15 bg-card/95 shadow-xl shadow-primary/5">
                <CardContent className="space-y-5 p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-primary/80">Newsletter / पत्रिका</p>
                      <h2 className="mt-2 font-display text-2xl text-foreground">Rahasya subscribers</h2>
                      <p className="mt-2 text-sm text-muted-foreground">A calmer list of subscribers with a polished export and filtering experience.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="outline" className="border-primary/20 bg-background/70 px-3 py-1 text-foreground">
                        Showing {visibleNewsletterRows.length} / {filteredNewsletter.length}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!filteredNewsletter.length}
                        onClick={() => exportCSV(filteredNewsletter, "newsletter_subscribers.csv")}
                        className="border-primary/25 bg-background/70 text-primary hover:bg-primary/10"
                      >
                        <Download size={14} className="mr-2" /> Export CSV
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-2xl border border-primary/10 bg-background/60 p-4 md:flex-row md:items-center md:justify-between">
                    <div className="relative w-full max-w-xl">
                      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                      <Input
                        placeholder="Subscriber email खोजें..."
                        value={newsletterSearch}
                        onChange={(e) => setNewsletterSearch(e.target.value)}
                        className="border-primary/15 bg-background pl-10"
                      />
                    </div>
                    <Badge variant="outline" className="border-primary/20 bg-primary/5 px-3 py-1 text-primary">
                      Total subscribers: {tableCounts.newsletter}
                    </Badge>
                  </div>

                  {loading ? (
                    <TabLoader title="Newsletter panel syncing" subtitle="Subscribers list को सुंदर रूप में लाया जा रहा है..." />
                  ) : !filteredNewsletter.length ? (
                    <EmptyStateCard
                      icon={Mail}
                      title="अभी कोई subscriber नहीं मिला"
                      description="Once someone joins the weekly Braj Rahasya newsletter, their email will appear here in this refined panel."
                    />
                  ) : (
                    <>
                      <div className="overflow-hidden rounded-2xl border border-primary/10 bg-background/60">
                        <Table>
                          <TableHeader>
                            <TableRow className="border-primary/10 bg-primary/5 hover:bg-primary/5">
                              <TableHead>#</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Subscribed on</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {visibleNewsletterRows.map((item, index) => (
                              <TableRow key={item.id} className="border-primary/10 hover:bg-primary/5">
                                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                                <TableCell>
                                  <div>
                                    <p className="font-medium text-foreground">{item.email}</p>
                                    <p className="mt-1 text-xs text-muted-foreground">Weekly Rahasya list</p>
                                  </div>
                                </TableCell>
                                <TableCell>{formatDate(item.created_at)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {filteredNewsletter.length > PAGE_SIZE && (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm text-muted-foreground">Keep the dashboard airy while exploring more subscriber records only when needed.</p>
                          <div className="flex gap-3">
                            {visibleNewsletter < filteredNewsletter.length && (
                              <Button variant="outline" onClick={() => setVisibleNewsletter((prev) => prev + PAGE_SIZE)} className="border-primary/20 bg-background/70 text-primary hover:bg-primary/10">
                                Load more <ArrowRight size={14} className="ml-2" />
                              </Button>
                            )}
                            {visibleNewsletter > PAGE_SIZE && (
                              <Button variant="ghost" onClick={() => setVisibleNewsletter(PAGE_SIZE)} className="text-muted-foreground hover:text-foreground">
                                Show less
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;

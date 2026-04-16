import { useEffect, useState } from "react";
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

const ADMIN_EMAIL = "saksham.mahendra123@gmail.com";

interface OverviewData { totalUsers: number; totalYatra: number; totalNewsletter: number }
interface UserRow { user_id: string; full_name: string | null; created_at: string }
interface YatraRow { id: string; user_id: string; origin_city: string; duration: string; interests: string[]; budget: number; created_at: string }
interface NewsletterRow { id: string; email: string; created_at: string }

const fetchAdmin = async (tab: string, session: { access_token: string }) => {
  const { data, error } = await supabase.functions.invoke("admin-data", {
    body: null,
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  // We pass tab as query param — but invoke doesn't support query params natively,
  // so we'll use a workaround: call with fetch directly
  return data;
};

const callAdmin = async (tab: string, token: string) => {
  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-data?tab=${tab}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    },
  });
  if (!res.ok) throw new Error("Forbidden");
  return res.json();
};

const exportCSV = (rows: Record<string, unknown>[] | unknown[], filename: string) => {
  const typedRows = rows as Record<string, unknown>[];
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
};

const Admin = () => {
  const { user, session, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [yatra, setYatra] = useState<YatraRow[]>([]);
  const [newsletter, setNewsletter] = useState<NewsletterRow[]>([]);
  const [nlTotal, setNlTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!authLoading && (!user || user.email !== ADMIN_EMAIL)) {
      navigate("/", { replace: true });
    }
  }, [user, authLoading, navigate]);

  const token = session?.access_token;

  const loadTab = async (tab: string) => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await callAdmin(tab, token);
      if (tab === "overview") setOverview(data);
      else if (tab === "users") setUsers(data.users);
      else if (tab === "yatra") setYatra(data.submissions);
      else if (tab === "newsletter") {
        setNewsletter(data.subscribers);
        setNlTotal(data.total);
      }
    } catch {
      // handled
    }
    setLoading(false);
  };

  useEffect(() => {
    if (token) loadTab(activeTab);
  }, [token, activeTab]);

  if (authLoading || !user || user.email !== ADMIN_EMAIL) {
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
          <h1 className="font-display text-3xl md:text-4xl text-primary font-bold">Admin Dashboard</h1>
        </div>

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

          {/* OVERVIEW */}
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

          {/* USERS */}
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

          {/* YATRA */}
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

          {/* NEWSLETTER */}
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

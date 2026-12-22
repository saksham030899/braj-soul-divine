import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, FileText, MapPin, Route as RouteIcon, MessageSquare, Users,
  LogOut, Plus, Pencil, Trash2, Download, PenLine, Lock,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/* ======================= TYPES & STORAGE ======================= */
const TOWNS = ["Mathura", "Vrindavan", "Barsana", "Gokul", "Nandgaon"] as const;
const CATEGORIES = [...TOWNS, "General"] as const;

type Post = { id: string; title: string; category: string; status: "Draft" | "Published"; content: string; image: string; date: string };
type Temple = { id: string; name: string; town: string; openTime: string; closeTime: string; famousFor: string; address: string };
type Package = { id: string; name: string; duration: string; price: number; towns: string[]; highlights: string; maxGroup: number };
type Message = { subject: string; id: string; name: string; email: string; message: string; date: string; status: "New" | "Read" };
type Subscriber = { id: string; email: string; name: string; date: string; status: "Active" | "Unsubscribed" };

const KEYS = {
  posts: "braj_admin_posts",
  temples: "braj_admin_temples",
  packages: "braj_admin_packages",
  subs: "braj_admin_subs",
};


const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);

const SEED_POSTS: Post[] = [
  { id: uid(), title: "Banke Bihari दर्शन की महिमा", category: "Vrindavan", status: "Published", content: "वृंदावन में बांके बिहारी जी के दर्शन आत्मा को शीतलता प्रदान करते हैं...", image: "", date: "2026-04-12" },
  { id: uid(), title: "Holi in Barsana — Lathmar Tradition", category: "Barsana", status: "Published", content: "Barsana's Lathmar Holi is a centuries-old festival of color and devotion...", image: "", date: "2026-04-20" },
  { id: uid(), title: "गोकुल की बाल लीलाएँ", category: "Gokul", status: "Draft", content: "बाल कृष्ण की लीलाओं से गुंजायमान गोकुल की भूमि...", image: "", date: "2026-04-28" },
];
const SEED_TEMPLES: Temple[] = [
  { id: uid(), name: "Banke Bihari Mandir", town: "Vrindavan", openTime: "07:45", closeTime: "21:30", famousFor: "Beloved deity of Vrindavan, jhanki darshan", address: "Banke Bihari Marg, Vrindavan" },
  { id: uid(), name: "Krishna Janmabhoomi", town: "Mathura", openTime: "05:00", closeTime: "21:00", famousFor: "Birthplace of Lord Krishna", address: "Janmabhoomi Marg, Mathura" },
  { id: uid(), name: "Radha Rani Temple", town: "Barsana", openTime: "05:30", closeTime: "20:30", famousFor: "Shri Radha Rani's main temple atop Brahma hill", address: "Brahma Parvat, Barsana" },
  { id: uid(), name: "Nand Bhavan", town: "Nandgaon", openTime: "06:00", closeTime: "20:00", famousFor: "Home of Nand Baba and Yashoda Maiya", address: "Nandgaon Hill, Nandgaon" },
  { id: uid(), name: "Gokulnath Temple", town: "Gokul", openTime: "06:30", closeTime: "20:30", famousFor: "Childhood pastimes of Krishna", address: "Mahavan Road, Gokul" },
];
const SEED_PACKAGES: Package[] = [
  { id: uid(), name: "Braj Darshan Express", duration: "2 Days / 1 Night", price: 4999, towns: ["Mathura", "Vrindavan"], highlights: "Janmabhoomi, Banke Bihari, Yamuna Aarti", maxGroup: 20 },
  { id: uid(), name: "Complete Braj Parikrama", duration: "5 Days / 4 Nights", price: 14999, towns: [...TOWNS], highlights: "All 5 sacred dhams, Govardhan parikrama, Lathmar Holi sites", maxGroup: 30 },
];

const SEED_SUBS: Subscriber[] = [
  { id: uid(), email: "devotee1@example.com", name: "Sita", date: "2026-03-12", status: "Active" },
  { id: uid(), email: "krishna.bhakt@example.com", name: "Mohan", date: "2026-03-20", status: "Active" },
  { id: uid(), email: "radhe@example.com", name: "", date: "2026-04-02", status: "Active" },
  { id: uid(), email: "yamuna@example.com", name: "Geeta", date: "2026-04-15", status: "Unsubscribed" },
  { id: uid(), email: "vraj@example.com", name: "Arjun", date: "2026-04-22", status: "Active" },
];

function loadOrSeed<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) { localStorage.setItem(key, JSON.stringify(seed)); return seed; }
    return JSON.parse(raw) as T;
  } catch { return seed; }
}
const save = <T,>(key: string, val: T) => localStorage.setItem(key, JSON.stringify(val));

/* ======================= ACCESS DENIED ======================= */
const AccessDenied = ({ onSignOut }: { onSignOut: () => void }) => (
  <div className="min-h-screen bg-background flex items-center justify-center px-4">
    <Card className="bg-card border-primary/20 shadow-2xl shadow-primary/10 w-full max-w-md">
      <CardContent className="p-8 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-destructive/15 mb-3">
          <Lock className="text-destructive" size={26} />
        </div>
        <h1 className="font-display text-2xl text-primary font-bold">Access Denied</h1>
        <p className="text-muted-foreground text-sm mt-2">
          Aapke account ke paas admin access nahin hai.
        </p>
        <Button onClick={onSignOut} className="mt-6 bg-primary hover:bg-primary/90 text-primary-foreground">
          Sign out
        </Button>
      </CardContent>
    </Card>
  </div>
);

const AdminLoading = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <p className="text-muted-foreground text-sm">Verifying admin access…</p>
  </div>
);


/* ======================= NAV ITEMS ======================= */
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "posts", label: "Blog Posts", icon: FileText },
  { id: "temples", label: "Temples", icon: MapPin },
  { id: "packages", label: "Yatra Packages", icon: RouteIcon },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "subscribers", label: "Subscribers", icon: Users },
] as const;
type TabId = (typeof NAV)[number]["id"];

/* ======================= EMPTY STATE ======================= */
const EmptyState = ({ label, onAdd }: { label: string; onAdd: () => void }) => (
  <div className="text-center py-16 border border-dashed border-border rounded-lg bg-card/40">
    <p className="text-muted-foreground mb-4">{label}</p>
    <Button onClick={onAdd} className="bg-primary hover:bg-primary/90 text-primary-foreground">
      <Plus size={16} className="mr-1" /> Add first item
    </Button>
  </div>
);

/* ======================= DASHBOARD ======================= */
const DashboardView = ({
  posts, temples, messages, subs, goPosts,
}: { posts: Post[]; temples: Temple[]; messages: Message[]; subs: Subscriber[]; goPosts: () => void }) => {
  const stats = [
    { label: "Total Posts", value: posts.length, icon: FileText },
    { label: "Total Temples", value: temples.length, icon: MapPin },
    { label: "Latest Messages (up to 100)", value: messages.length, icon: MessageSquare },
    { label: "Total Subscribers", value: subs.filter(s => s.status === "Active").length, icon: Users },
  ];
  const recent = [...messages].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="bg-card border-primary/20">
            <CardContent className="p-5">
              <s.icon className="text-primary mb-2" size={22} />
              <p className="text-3xl font-bold text-primary">{s.value}</p>
              <p className="text-muted-foreground text-xs mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={goPosts} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <PenLine size={16} className="mr-1" /> Write New Post
        </Button>
      </div>

      <Card className="bg-card border-border">
        <CardContent className="p-5">
          <h3 className="font-display text-xl text-primary mb-4">Recent Messages</h3>
          {recent.length === 0 ? (
            <p className="text-muted-foreground text-sm">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((m) => (
                <li key={m.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-foreground font-medium">{m.name} <span className="text-muted-foreground text-xs">· {m.email}</span></p>
                    <p className="text-muted-foreground text-sm truncate">{m.message}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0">{new Date(m.date).toLocaleDateString("en-IN")}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

/* ======================= POSTS ======================= */
const PostsView = ({ posts, setPosts }: { posts: Post[]; setPosts: (p: Post[]) => void }) => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Post, "id" | "date">>({ title: "", category: "General", status: "Draft", content: "", image: "" });
  const [err, setErr] = useState<Record<string, string>>({});

  const openNew = () => {
    setEditing(null);
    setForm({ title: "", category: "General", status: "Draft", content: "", image: "" });
    setErr({}); setOpen(true);
  };
  const openEdit = (p: Post) => {
    setEditing(p);
    setForm({ title: p.title, category: p.category, status: p.status, content: p.content, image: p.image });
    setErr({}); setOpen(true);
  };
  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.content.trim()) e.content = "Content is required";
    if (form.title.length > 200) e.title = "Title too long";
    setErr(e);
    if (Object.keys(e).length) return;

    if (editing) {
      const next = posts.map((p) => p.id === editing.id ? { ...editing, ...form } : p);
      setPosts(next); save(KEYS.posts, next);
      toast.success("Post updated");
    } else {
      const next = [{ id: uid(), date: today(), ...form }, ...posts];
      setPosts(next); save(KEYS.posts, next);
      toast.success("Post created");
    }
    setOpen(false);
  };
  const del = () => {
    if (!delId) return;
    const next = posts.filter((p) => p.id !== delId);
    setPosts(next); save(KEYS.posts, next);
    setDelId(null);
    toast.success("Post deleted");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-primary">Blog Posts</h2>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-1" /> Add New Post
        </Button>
      </div>

      {posts.length === 0 ? (
        <EmptyState label="No blog posts yet." onAdd={openNew} />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-card">
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.title}</TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell>
                    <span className={cn("px-2 py-0.5 rounded-full text-xs",
                      p.status === "Published" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                      {p.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.date}</TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(p)}><Pencil size={15} /></Button>
                    <Button size="icon" variant="ghost" onClick={() => setDelId(p.id)} className="text-destructive hover:text-destructive">
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border max-w-2xl">
          <DialogHeader><DialogTitle className="text-primary font-display text-2xl">{editing ? "Edit Post" : "New Post"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-background mt-1.5" />
              {err.title && <p className="text-destructive text-xs mt-1">{err.title}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="bg-background mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-sm text-muted-foreground">Draft</span>
                  <Switch checked={form.status === "Published"} onCheckedChange={(c) => setForm({ ...form, status: c ? "Published" : "Draft" })} />
                  <span className="text-sm text-primary">Published</span>
                </div>
              </div>
            </div>
            <div>
              <Label>Content</Label>
              <Textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="bg-background mt-1.5" />
              {err.content && <p className="text-destructive text-xs mt-1">{err.content}</p>}
            </div>
            <div>
              <Label>Image URL (optional)</Label>
              <Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="bg-background mt-1.5" placeholder="https://..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {editing ? "Save Changes" : "Create Post"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= TEMPLES ======================= */
const TemplesView = ({ temples, setTemples }: { temples: Temple[]; setTemples: (t: Temple[]) => void }) => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Temple | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Temple, "id">>({ name: "", town: "Vrindavan", openTime: "", closeTime: "", famousFor: "", address: "" });
  const [err, setErr] = useState<Record<string, string>>({});

  const openNew = () => { setEditing(null); setForm({ name: "", town: "Vrindavan", openTime: "", closeTime: "", famousFor: "", address: "" }); setErr({}); setOpen(true); };
  const openEdit = (t: Temple) => { setEditing(t); setForm({ ...t }); setErr({}); setOpen(true); };

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name required";
    if (!form.openTime) e.openTime = "Required";
    if (!form.closeTime) e.closeTime = "Required";
    if (!form.famousFor.trim()) e.famousFor = "Required";
    setErr(e); if (Object.keys(e).length) return;

    if (editing) {
      const next = temples.map((t) => t.id === editing.id ? { ...editing, ...form } : t);
      setTemples(next); save(KEYS.temples, next); toast.success("Temple updated");
    } else {
      const next = [{ id: uid(), ...form }, ...temples];
      setTemples(next); save(KEYS.temples, next); toast.success("Temple added");
    }
    setOpen(false);
  };
  const del = () => {
    if (!delId) return;
    const next = temples.filter((t) => t.id !== delId);
    setTemples(next); save(KEYS.temples, next); setDelId(null); toast.success("Temple deleted");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-primary">Temples</h2>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-1" /> Add Temple
        </Button>
      </div>

      {temples.length === 0 ? (
        <EmptyState label="No temples yet." onAdd={openNew} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {temples.map((t) => (
            <Card key={t.id} className="bg-card border-border hover:border-primary/40 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-display text-lg text-primary leading-tight">{t.name}</h3>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(t)}><Pencil size={14} /></Button>
                    <Button size="icon" variant="ghost" onClick={() => setDelId(t.id)} className="text-destructive hover:text-destructive">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-1"><MapPin size={12} className="inline mr-1" />{t.town}</p>
                <p className="text-xs text-muted-foreground mb-2">⏰ {t.openTime} – {t.closeTime}</p>
                <p className="text-sm text-foreground/80">{t.famousFor}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border max-w-2xl">
          <DialogHeader><DialogTitle className="text-primary font-display text-2xl">{editing ? "Edit Temple" : "New Temple"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Temple Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background mt-1.5" />
              {err.name && <p className="text-destructive text-xs mt-1">{err.name}</p>}
            </div>
            <div>
              <Label>Town</Label>
              <Select value={form.town} onValueChange={(v) => setForm({ ...form, town: v })}>
                <SelectTrigger className="bg-background mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>{TOWNS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Opening Time</Label>
                <Input type="time" value={form.openTime} onChange={(e) => setForm({ ...form, openTime: e.target.value })} className="bg-background mt-1.5" />
                {err.openTime && <p className="text-destructive text-xs mt-1">{err.openTime}</p>}
              </div>
              <div>
                <Label>Closing Time</Label>
                <Input type="time" value={form.closeTime} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} className="bg-background mt-1.5" />
                {err.closeTime && <p className="text-destructive text-xs mt-1">{err.closeTime}</p>}
              </div>
            </div>
            <div>
              <Label>Famous For</Label>
              <Textarea rows={3} value={form.famousFor} onChange={(e) => setForm({ ...form, famousFor: e.target.value })} className="bg-background mt-1.5" />
              {err.famousFor && <p className="text-destructive text-xs mt-1">{err.famousFor}</p>}
            </div>
            <div>
              <Label>Address</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-background mt-1.5" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} className="bg-primary hover:bg-primary/90 text-primary-foreground">{editing ? "Save Changes" : "Add Temple"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this temple?</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= PACKAGES ======================= */
const PackagesView = ({ packages, setPackages }: { packages: Package[]; setPackages: (p: Package[]) => void }) => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Package | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Package, "id">>({ name: "", duration: "", price: 0, towns: [], highlights: "", maxGroup: 10 });
  const [err, setErr] = useState<Record<string, string>>({});

  const openNew = () => { setEditing(null); setForm({ name: "", duration: "", price: 0, towns: [], highlights: "", maxGroup: 10 }); setErr({}); setOpen(true); };
  const openEdit = (p: Package) => { setEditing(p); setForm({ ...p }); setErr({}); setOpen(true); };

  const toggleTown = (t: string) => {
    setForm((f) => ({ ...f, towns: f.towns.includes(t) ? f.towns.filter((x) => x !== t) : [...f.towns, t] }));
  };

  const submit = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.duration.trim()) e.duration = "Required";
    if (!form.price || form.price <= 0) e.price = "Enter valid price";
    if (form.towns.length === 0) e.towns = "Select at least one town";
    if (!form.maxGroup || form.maxGroup <= 0) e.maxGroup = "Enter group size";
    setErr(e); if (Object.keys(e).length) return;

    if (editing) {
      const next = packages.map((p) => p.id === editing.id ? { ...editing, ...form } : p);
      setPackages(next); save(KEYS.packages, next); toast.success("Package updated");
    } else {
      const next = [{ id: uid(), ...form }, ...packages];
      setPackages(next); save(KEYS.packages, next); toast.success("Package added");
    }
    setOpen(false);
  };
  const del = () => {
    if (!delId) return;
    const next = packages.filter((p) => p.id !== delId);
    setPackages(next); save(KEYS.packages, next); setDelId(null); toast.success("Package deleted");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-primary">Yatra Packages</h2>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-1" /> Add Package
        </Button>
      </div>

      {packages.length === 0 ? (
        <EmptyState label="No yatra packages yet." onAdd={openNew} />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-card">
                <TableHead>Name</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Towns</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.duration}</TableCell>
                  <TableCell className="text-primary font-semibold">₹{p.price.toLocaleString("hi-IN")}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{p.towns.join(", ")}</TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(p)}><Pencil size={15} /></Button>
                    <Button size="icon" variant="ghost" onClick={() => setDelId(p.id)} className="text-destructive hover:text-destructive">
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border max-w-2xl">
          <DialogHeader><DialogTitle className="text-primary font-display text-2xl">{editing ? "Edit Package" : "New Package"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Package Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background mt-1.5" />
              {err.name && <p className="text-destructive text-xs mt-1">{err.name}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Duration</Label>
                <Input value={form.duration} placeholder="2 Days / 1 Night" onChange={(e) => setForm({ ...form, duration: e.target.value })} className="bg-background mt-1.5" />
                {err.duration && <p className="text-destructive text-xs mt-1">{err.duration}</p>}
              </div>
              <div>
                <Label>Price</Label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                  <Input type="number" value={form.price || ""} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="bg-background pl-7" />
                </div>
                {err.price && <p className="text-destructive text-xs mt-1">{err.price}</p>}
              </div>
            </div>
            <div>
              <Label>Towns Covered</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {TOWNS.map((t) => (
                  <label key={t} className="flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-background cursor-pointer hover:border-primary/40">
                    <Checkbox checked={form.towns.includes(t)} onCheckedChange={() => toggleTown(t)} />
                    <span className="text-sm">{t}</span>
                  </label>
                ))}
              </div>
              {err.towns && <p className="text-destructive text-xs mt-1">{err.towns}</p>}
            </div>
            <div>
              <Label>Highlights</Label>
              <Textarea rows={3} value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} className="bg-background mt-1.5" />
            </div>
            <div>
              <Label>Max Group Size</Label>
              <Input type="number" value={form.maxGroup || ""} onChange={(e) => setForm({ ...form, maxGroup: Number(e.target.value) })} className="bg-background mt-1.5" />
              {err.maxGroup && <p className="text-destructive text-xs mt-1">{err.maxGroup}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} className="bg-primary hover:bg-primary/90 text-primary-foreground">{editing ? "Save Changes" : "Add Package"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this package?</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= MESSAGES ======================= */
const MessagesView = ({ messages, setMessages }: { messages: Message[]; setMessages: (m: Message[]) => void }) => {
  const [view, setView] = useState<Message | null>(null);
  const [delId, setDelId] = useState<string | null>(null);

  const markRead = async (id: string) => {
    const { error } = await supabase.from("contact_messages").update({ status: "Read" }).eq("id", id).select("id").single();
    if (error) { toast.error("Could not mark as read"); return; }
    const next = messages.map((m) => m.id === id ? { ...m, status: "Read" as const } : m);
    setMessages(next);
    if (view?.id === id) setView({ ...view, status: "Read" });
    toast.success("Marked as read");
  };
  const del = async () => {
    if (!delId) return;
    const { error } = await supabase.from("contact_messages").delete().eq("id", delId).select("id").single();
    if (error) { toast.error("Could not delete message"); return; }
    const next = messages.filter((m) => m.id !== delId);
    setMessages(next); setDelId(null);
    if (view?.id === delId) setView(null);
    toast.success("Message deleted");
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl text-primary">Messages</h2>
      {messages.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-lg bg-card/40">
          <p className="text-muted-foreground">No messages received yet.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-card">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.map((m) => (
                <TableRow key={m.id} className="cursor-pointer" onClick={() => setView(m)}>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{m.email}</TableCell>
                  <TableCell className="max-w-xs truncate text-sm">{m.subject} · {m.message}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{new Date(m.date).toLocaleDateString("en-IN")}</TableCell>
                  <TableCell>
                    <span className={cn("px-2 py-0.5 rounded-full text-xs",
                      m.status === "New" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                      {m.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="bg-card border-border max-w-lg">
          {view && (
            <>
              <DialogHeader><DialogTitle className="text-primary font-display text-2xl">{view.name}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">{view.email} · {new Date(view.date).toLocaleString("en-IN")}</p>
                <p className="font-medium">{view.subject}</p>
                <p className="text-foreground whitespace-pre-wrap break-words">{view.message}</p>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setDelId(view.id)}>
                  <Trash2 size={14} className="mr-1" /> Delete
                </Button>
                {view.status === "New" && (
                  <Button onClick={() => markRead(view.id)} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    Mark as Read
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this message?</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= SUBSCRIBERS ======================= */
const SubscribersView = ({ subs, setSubs }: { subs: Subscriber[]; setSubs: (s: Subscriber[]) => void }) => {
  const [delId, setDelId] = useState<string | null>(null);

  const exportCSV = () => {
    if (!subs.length) return;
    const headers: Array<keyof Pick<Subscriber, "email" | "name" | "date" | "status">> = ["email", "name", "date", "status"];
    const csv = [headers.join(","), ...subs.map((s) => headers.map((h) => `"${String(s[h] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "subscribers.csv"; a.click();
    toast.success("CSV exported");
  };
  const del = () => {
    if (!delId) return;
    const next = subs.filter((s) => s.id !== delId);
    setSubs(next); save(KEYS.subs, next); setDelId(null); toast.success("Subscriber removed");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl text-primary">Subscribers</h2>
          <p className="text-muted-foreground text-sm">Total: <span className="text-primary font-bold">{subs.length}</span></p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="border-primary/30 text-primary hover:bg-primary/10">
          <Download size={14} className="mr-1" /> Export CSV
        </Button>
      </div>

      {subs.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-lg bg-card/40">
          <p className="text-muted-foreground">No subscribers yet.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-card">
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Date Subscribed</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subs.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>{s.name || "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{s.date}</TableCell>
                  <TableCell>
                    <span className={cn("px-2 py-0.5 rounded-full text-xs",
                      s.status === "Active" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                      {s.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" onClick={() => setDelId(s.id)} className="text-destructive hover:text-destructive">
                      <Trash2 size={15} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this subscriber?</AlertDialogTitle>
            <AlertDialogDescription>Are you sure? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= MAIN ADMIN ======================= */
const Admin = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<TabId>("dashboard");

  const [posts, setPosts] = useState<Post[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inbox, setInbox] = useState<"loading" | "error" | "ready">("loading");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    setInbox("loading");
    void (async () => {
      const { data, error } = await supabase.from("contact_messages")
        .select("id,name,email,subject,message,date,status").order("date", { ascending: false }).limit(100);
      if (cancelled) return;
      setMessages(data ?? []);
      setInbox(error ? "error" : "ready");
    })();
    return () => { cancelled = true; };
  }, [isAdmin, reload, tab]);
  const [subs, setSubs] = useState<Subscriber[]>([]);

  // Server-verified admin role check
  useEffect(() => {
    let cancelled = false;
    if (authLoading) return;
    if (!user) { setIsAdmin(false); return; }
    (async () => {
      const { data, error } = await supabase.functions.invoke("admin-data?action=check");
      if (cancelled) return;
      setIsAdmin(!error && !!(data as { isAdmin?: boolean } | null)?.isAdmin);
    })();
    return () => { cancelled = true; };
  }, [user, authLoading]);

  useEffect(() => {
    if (!isAdmin) return;
    setPosts(loadOrSeed(KEYS.posts, SEED_POSTS));
    setTemples(loadOrSeed(KEYS.temples, SEED_TEMPLES));
    setPackages(loadOrSeed(KEYS.packages, SEED_PACKAGES));

    setSubs(loadOrSeed(KEYS.subs, SEED_SUBS));
  }, [isAdmin]);

  const logout = async () => {
    await signOut();
    toast.success("Logged out");
  };

  if (authLoading || isAdmin === null) return <AdminLoading />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <AccessDenied onSignOut={logout} />;


  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card/30 sticky top-0 h-screen">
        <div className="p-5 border-b border-border">
          <h1 className="font-display text-xl text-primary font-bold">BrajSoul Admin</h1>
          <p className="text-muted-foreground text-xs mt-0.5">श्री राधे राधे 🙏</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((n) => {
            const active = tab === n.id;
            return (
              <button
                key={n.id} onClick={() => setTab(n.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors",
                  active ? "bg-primary/15 text-primary border border-primary/30"
                         : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                )}
              >
                <n.icon size={17} />
                <span>{n.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <Button variant="ghost" onClick={logout} className="w-full justify-start text-muted-foreground hover:text-destructive">
            <LogOut size={16} className="mr-2" /> Logout
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card/40">
          <h1 className="font-display text-lg text-primary font-bold">BrajSoul Admin</h1>
          <Button size="sm" variant="ghost" onClick={logout} className="text-muted-foreground">
            <LogOut size={16} />
          </Button>
        </header>
        {/* Desktop top bar */}
        <header className="hidden md:flex items-center justify-end p-4 border-b border-border bg-card/20">
          <Button size="sm" variant="ghost" onClick={logout} className="text-muted-foreground hover:text-destructive">
            <LogOut size={15} className="mr-1" /> Logout
          </Button>
        </header>

        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
            >
              {tab === "dashboard" && <DashboardView posts={posts} temples={temples} messages={messages} subs={subs} goPosts={() => setTab("posts")} />}
              {tab === "posts" && <PostsView posts={posts} setPosts={setPosts} />}
              {tab === "temples" && <TemplesView temples={temples} setTemples={setTemples} />}
              {tab === "packages" && <PackagesView packages={packages} setPackages={setPackages} />}
              {(tab === "dashboard" || tab === "messages") && (
                <div className="mb-4 flex flex-wrap items-center gap-3" role="status">
                  {inbox === "error" ? "Inbox unavailable. Message counts may be incomplete." : inbox === "loading" ? "Loading messages…" : "Latest 100 enquiries"}
                  <Button variant="outline" disabled={inbox === "loading"} onClick={() => setReload(n => n + 1)}>Refresh inbox</Button>
                </div>
              )}
              {tab === "messages" && inbox === "ready" && <MessagesView messages={messages} setMessages={setMessages} />}
              {tab === "subscribers" && <SubscribersView subs={subs} setSubs={setSubs} />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile bottom tabs */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 grid grid-cols-6">
          {NAV.map((n) => {
            const active = tab === n.id;
            return (
              <button
                key={n.id} onClick={() => setTab(n.id)}
                className={cn(
                  "flex flex-col items-center justify-center py-2 text-[10px] gap-0.5 transition-colors",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <n.icon size={18} />
                <span className="truncate max-w-full px-1">{n.label.split(" ")[0]}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Admin;

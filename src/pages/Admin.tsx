import {useText,translate,Language} from "@/lib/language";
import {AdvisoryPanel,preview} from "@/components/JourneyPreview";
import {hours, siteTemples, type Temple} from "@/lib/temples";
import {catalog} from "@/components/Catalog";
import { downloadRows } from "@/lib/adminReports";
import { AdminSummary, AdminRecords } from "@/components/AdminRecords";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarCheck, IndianRupee, Map, LayoutDashboard, FileText, MapPin, Route as RouteIcon, MessageSquare, Users,
  LogOut, Plus, Pencil, Trash2, Download, Lock,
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

type Post = { otherTags?: string[]; id: string; title: string; category: string; status: "Draft" | "Published"; content: string; image: string; date: string };
type Package = { id: string; name: string; duration: string; price: number; towns: string[]; highlights: string; maxGroup: number };
type Message = { subject: string; id: string; name: string; email: string; message: string; date: string; status: "New" | "Read" };
type Subscriber = { id: string; email: string; created_at: string };
const uid = () => crypto.randomUUID();
const today = () => new Date().toISOString().slice(0, 10);
type Editor = "posts"|"temples"|"packages";
let writing = false;
async function persist(kind:Editor, action:"insert"|"update"|"delete", record:Post|Temple|Package|string) {
  if(preview){toast.info(translate("Preview only · Sample data · Changes are disabled"));return false}
  if(writing) return false;
  writing=true;
  try {
    const table = kind==="posts"?"blog_posts":"braj_catalog";
    const original=kind==="temples" && siteTemples.find(t=>t.id===(typeof record==="string"?record:record.id));
    if(original){
      const {id,...item}=typeof record==="string"?{...original,hidden:true}:record;
      const {data,error}=await supabase.from("braj_catalog").update({item}).eq("kind",kind).eq("id",id).select("id");
      if(error)throw error;
      if(!data.length){
        const inserted=await supabase.from("braj_catalog").insert({id,kind,item}).select("id").single();
        if(inserted.error)throw inserted.error;
      }
    } else if(typeof record==="string"){
      const {error}=await supabase.from(table).delete().eq("id",record).select("id").single();
      if(error)throw error;
    } else if("title" in record){
      const db=supabase.from("blog_posts");
      const fields={title:record.title,content:record.content,cover_image_url:record.image||null,
        tags:[record.category,...(record.otherTags??[])],is_published:record.status==="Published"};
      const query=action==="insert"?db.insert({...fields,id:record.id,slug:"guide-"+record.id}):db.update(fields).eq("id",record.id);
      const {error}=await query.select("id").single();
      if(error)throw error;
    } else {
      const {id,...item}=record;
      const db=supabase.from("braj_catalog");
      const query=action==="insert"?db.insert({id,kind,item}):db.update({item}).eq("kind",kind).eq("id",id);
      const {error}=await query.select("id").single();
      if(error)throw error;
    }
    return true;
  }catch{
    toast.error(translate("Save failed. Check your access and refresh before retrying."));
    return false;
  }finally{writing=false}
}

const AccessDenied = ({ onSignOut }: { onSignOut: () => void }) => {const tr=useText();return (
  <div className="min-h-screen bg-background flex items-center justify-center px-4">
    <Card className="bg-card border-primary/20 shadow-2xl shadow-primary/10 w-full max-w-md">
      <CardContent className="p-8 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-destructive/15 mb-3">
          <Lock className="text-destructive" size={26} />
        </div>
        <Language/><h1 className="font-display text-2xl text-primary font-bold">{tr("Access Denied")}</h1>
        <p className="text-muted-foreground text-sm mt-2">
          {tr("Aapke account ke paas admin access nahin hai.")}
        </p>
        <Button onClick={onSignOut} className="mt-6 bg-primary hover:bg-primary/90 text-primary-foreground">
          {tr("Sign out")}
        </Button>
      </CardContent>
    </Card>
  </div>
)};

const AdminLoading = () => {const tr=useText();return (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <p className="text-muted-foreground text-sm">{tr("Verifying admin access…")}</p>
  </div>
)};


/* ======================= NAV ITEMS ======================= */
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "members", label: "Users", icon: Users },
  { id: "plans", label: "Planner records", icon: Map },
  { id: "bookings", label: "Bookings", icon: CalendarCheck },
  { id: "revenue", label: "Revenue", icon: IndianRupee },
  { id: "posts", label: "Blog Posts", icon: FileText },
  { id: "temples", label: "Temples", icon: MapPin },
  { id: "packages", label: "Yatra Packages", icon: RouteIcon },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "subscribers", label: "Subscribers", icon: Users },
] as const;
type TabId = (typeof NAV)[number]["id"];

/* ======================= EMPTY STATE ======================= */
const EmptyState = ({ label, onAdd }: { label: string; onAdd: () => void }) => {const tr=useText();return (
  <div className="text-center py-16 border border-dashed border-border rounded-lg bg-card/40">
    <p className="text-muted-foreground mb-4">{tr(label)}</p>
    <Button onClick={onAdd} className="bg-primary hover:bg-primary/90 text-primary-foreground">
      <Plus size={16} className="mr-1" /> {tr("Add first item")}
    </Button>
  </div>
)};

/* ======================= DASHBOARD ======================= */
const PostsView = ({ posts, setPosts }: { posts: Post[]; setPosts: (p: Post[]) => void }) => {
  const tr=useText();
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
  const submit = async () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.content.trim()) e.content = "Content is required";
    if (form.title.length > 200) e.title = "Title too long";
    setErr(e);
    if (Object.keys(e).length) return;

    if (editing) {
      const next = posts.map((p) => p.id === editing.id ? { ...editing, ...form } : p);
      if(!await persist("posts","update",next.find(row=>row.id===editing.id)!)) return;
      setPosts(next);
      toast.success(translate("Post updated"));
    } else {
      const next = [{ id: uid(), date: today(), ...form }, ...posts];
      if(!await persist("posts","insert",next[0])) return;
      setPosts(next);
      toast.success(translate("Post created"));
    }
    setOpen(false);
  };
  const del = async () => {
    if (!delId) return;
    const next = posts.filter((p) => p.id !== delId);
    if(!await persist("posts","delete",delId)) return;
      setPosts(next);
    setDelId(null);
    toast.success(translate("Post deleted"));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-primary">{tr("Blog Posts")}</h2>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-1" /> {tr("Add New Post")}
        </Button>
      </div>

      {posts.length === 0 ? (
        <EmptyState label="No blog posts yet." onAdd={openNew} />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-card">
                <TableHead>{tr("Title")}</TableHead>
                <TableHead>{tr("Category")}</TableHead>
                <TableHead>{tr("Status")}</TableHead>
                <TableHead>{tr("Date")}</TableHead>
                <TableHead className="text-right">{tr("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.title}</TableCell>
                  <TableCell>{tr(p.category)}</TableCell>
                  <TableCell>
                    <span className={cn("px-2 py-0.5 rounded-full text-xs",
                      p.status === "Published" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                      {tr(p.status)}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{p.date}</TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" aria-label={tr("Edit")} onClick={() => openEdit(p)}><Pencil size={15} /></Button>
                    <Button size="icon" variant="ghost" aria-label={tr("Delete")} onClick={() => setDelId(p.id)} className="text-destructive hover:text-destructive">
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
          <DialogHeader><DialogTitle className="text-primary font-display text-2xl">{tr(editing ? "Edit Post" : "New Post")}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{tr("Title")}</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-background mt-1.5" />
              {err.title && <p className="text-destructive text-xs mt-1">{err.title}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{tr("Category")}</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="bg-background mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{tr(c)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>{tr("Status")}</Label>
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-sm text-muted-foreground">{tr("Draft")}</span>
                  <Switch checked={form.status === "Published"} onCheckedChange={(c) => setForm({ ...form, status: c ? "Published" : "Draft" })} />
                  <span className="text-sm text-primary">{tr("Published")}</span>
                </div>
              </div>
            </div>
            <div>
              <Label>{tr("Content")}</Label>
              <Textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="bg-background mt-1.5" />
              {err.content && <p className="text-destructive text-xs mt-1">{err.content}</p>}
            </div>
            <div>
              <Label>{tr("Image URL (optional)")}</Label>
              <Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="bg-background mt-1.5" placeholder="https://..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>{tr("Cancel")}</Button>
            <Button onClick={submit} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {tr(editing ? "Save Changes" : "Create Post")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Delete this post?")}</AlertDialogTitle>
            <AlertDialogDescription>{tr("Are you sure? This action cannot be undone.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">{tr("Delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= TEMPLES ======================= */
const TemplesView = ({ temples, setTemples }: { temples: Temple[]; setTemples: (t: Temple[]) => void }) => {
  const tr=useText();
  const [open, setOpen] = useState(false);
  const [townFilter,setTownFilter]=useState("");
  const visible=temples.filter(t=>!townFilter || t.town===townFilter);
  const [editing, setEditing] = useState<Temple | null>(null);
  const [delId, setDelId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Temple, "id">>({ name: "", town: "Vrindavan", openTime: "", closeTime: "", famousFor: "", address: "" });
  const [err, setErr] = useState<Record<string, string>>({});

  const openNew = () => { setEditing(null); setForm({ name: "", town: "Vrindavan", openTime: "", closeTime: "", famousFor: "", address: "" }); setErr({}); setOpen(true); };
  const openEdit = (t: Temple) => { setEditing(t); setForm({ ...t }); setErr({}); setOpen(true); };

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name required";
    if(temples.some(t=>t.id!==editing?.id && t.town===form.town && t.name.trim().toLowerCase()===form.name.trim().toLowerCase())) e.name="Already listed in this town";
    if(form.timings!==undefined && !form.timings.trim()) e.timings="Required";
    if (form.timings===undefined && !form.openTime) e.openTime = "Required";
    if (form.timings===undefined && !form.closeTime) e.closeTime = "Required";
    if (!form.famousFor.trim()) e.famousFor = "Required";
    setErr(e); if (Object.keys(e).length) return;

    if (editing) {
      const next = temples.map((t) => t.id === editing.id ? { ...editing, ...form } : t);
      if(!await persist("temples","update",next.find(row=>row.id===editing.id)!)) return;
      setTemples(next); toast.success(translate("Temple updated"));
    } else {
      const next = [{ id: uid(), ...form }, ...temples];
      if(!await persist("temples","insert",next[0])) return;
      setTemples(next); toast.success(translate("Temple added"));
    }
    setOpen(false);
  };
  const del = async () => {
    if (!delId) return;
    const next = temples.filter((t) => t.id !== delId);
    if(!await persist("temples","delete",delId)) return;
      setTemples(next); setDelId(null); toast.success(translate("Temple deleted"));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-primary">{tr("Temples")}</h2>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-1" /> {tr("Add Temple")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["",...TOWNS].map(city=><Button key={city} size="sm" variant={townFilter===city?"default":"outline"} aria-pressed={townFilter===city} onClick={()=>setTownFilter(city)}>
          {tr(city||"All")} ({temples.filter(t=>!city||t.town===city).length})
        </Button>)}
      </div>
      {visible.length === 0 ? (
        <EmptyState label="No temples yet." onAdd={openNew} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((t) => (
            <Card key={t.id} className="bg-card border-border hover:border-primary/40 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-display text-lg text-primary leading-tight">{siteTemples.some(x=>x.id===t.id && x.name===t.name)?tr(t.name):t.name}</h3>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" aria-label={tr("Edit")} onClick={() => openEdit(t)}><Pencil size={14} /></Button>
                    <Button size="icon" variant="ghost" aria-label={tr("Delete")} onClick={() => setDelId(t.id)} className="text-destructive hover:text-destructive">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-1"><MapPin size={12} className="inline mr-1" />{tr(t.town)}</p>
                <p className="text-xs text-muted-foreground mb-2">⏰ {tr(hours(t))}</p>
                <p className="text-sm text-foreground/80">{siteTemples.some(x=>x.id===t.id && x.famousFor===t.famousFor)?tr(t.famousFor):t.famousFor}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border max-w-2xl">
          <DialogHeader><DialogTitle className="text-primary font-display text-2xl">{tr(editing ? "Edit Temple" : "New Temple")}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{tr("Temple Name")}</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background mt-1.5" />
              {err.name && <p className="text-destructive text-xs mt-1">{err.name}</p>}
            </div>
            <div>
              <Label>{tr("Town")}</Label>
              <Select value={form.town} onValueChange={(v) => setForm({ ...form, town: v })}>
                <SelectTrigger className="bg-background mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>{TOWNS.map((t) => <SelectItem key={t} value={t}>{tr(t)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {form.timings!==undefined ? <div>
              <Label htmlFor="hours">{tr("Visiting hours")}</Label>
              <Input id="hours" value={form.timings} onChange={e=>setForm({...form,timings:e.target.value})} />
              {err.timings && <p role="alert">{err.timings}</p>}
            </div> : <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{tr("Opening Time")}</Label>
                <Input type="time" value={form.openTime} onChange={(e) => setForm({ ...form, openTime: e.target.value })} className="bg-background mt-1.5" />
                {err.openTime && <p className="text-destructive text-xs mt-1">{err.openTime}</p>}
              </div>
              <div>
                <Label>{tr("Closing Time")}</Label>
                <Input type="time" value={form.closeTime} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} className="bg-background mt-1.5" />
                {err.closeTime && <p className="text-destructive text-xs mt-1">{err.closeTime}</p>}
              </div>
            </div>}
            <div>
              <Label>{tr("Famous For")}</Label>
              <Textarea rows={3} value={form.famousFor} onChange={(e) => setForm({ ...form, famousFor: e.target.value })} className="bg-background mt-1.5" />
              {err.famousFor && <p className="text-destructive text-xs mt-1">{err.famousFor}</p>}
            </div>
            <div>
              <Label>{tr("Address")}</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-background mt-1.5" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>{tr("Cancel")}</Button>
            <Button onClick={submit} className="bg-primary hover:bg-primary/90 text-primary-foreground">{tr(editing ? "Save Changes" : "Add Temple")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Delete this temple?")}</AlertDialogTitle>
            <AlertDialogDescription>{tr("Are you sure? This action cannot be undone.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">{tr("Delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= PACKAGES ======================= */
const PackagesView = ({ packages, setPackages }: { packages: Package[]; setPackages: (p: Package[]) => void }) => {
  const tr=useText();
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

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.duration.trim()) e.duration = "Required";
    if (!form.price || form.price <= 0) e.price = "Enter valid price";
    if (form.towns.length === 0) e.towns = "Select at least one town";
    if (!form.maxGroup || form.maxGroup <= 0) e.maxGroup = "Enter group size";
    setErr(e); if (Object.keys(e).length) return;

    if (editing) {
      const next = packages.map((p) => p.id === editing.id ? { ...editing, ...form } : p);
      if(!await persist("packages","update",next.find(row=>row.id===editing.id)!)) return;
      setPackages(next); toast.success(translate("Package updated"));
    } else {
      const next = [{ id: uid(), ...form }, ...packages];
      if(!await persist("packages","insert",next[0])) return;
      setPackages(next); toast.success(translate("Package added"));
    }
    setOpen(false);
  };
  const del = async () => {
    if (!delId) return;
    const next = packages.filter((p) => p.id !== delId);
    if(!await persist("packages","delete",delId)) return;
      setPackages(next); setDelId(null); toast.success(translate("Package deleted"));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-primary">{tr("Yatra Packages")}</h2>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus size={16} className="mr-1" /> {tr("Add Package")}
        </Button>
      </div>

      {packages.length === 0 ? (
        <EmptyState label="No yatra packages yet." onAdd={openNew} />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-card">
                <TableHead>{tr("Name")}</TableHead>
                <TableHead>{tr("Duration")}</TableHead>
                <TableHead>{tr("Price")}</TableHead>
                <TableHead>{tr("Towns")}</TableHead>
                <TableHead className="text-right">{tr("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.duration}</TableCell>
                  <TableCell className="text-primary font-semibold">₹{p.price.toLocaleString("hi-IN")}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{p.towns.map(tr).join(", ")}</TableCell>
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" aria-label={tr("Edit")} onClick={() => openEdit(p)}><Pencil size={15} /></Button>
                    <Button size="icon" variant="ghost" aria-label={tr("Delete")} onClick={() => setDelId(p.id)} className="text-destructive hover:text-destructive">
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
          <DialogHeader><DialogTitle className="text-primary font-display text-2xl">{tr(editing ? "Edit Package" : "New Package")}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{tr("Package Name")}</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background mt-1.5" />
              {err.name && <p className="text-destructive text-xs mt-1">{err.name}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{tr("Duration")}</Label>
                <Input value={form.duration} placeholder={tr("2 Days / 1 Night")} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="bg-background mt-1.5" />
                {err.duration && <p className="text-destructive text-xs mt-1">{err.duration}</p>}
              </div>
              <div>
                <Label>{tr("Price")}</Label>
                <div className="relative mt-1.5">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                  <Input type="number" value={form.price || ""} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="bg-background pl-7" />
                </div>
                {err.price && <p className="text-destructive text-xs mt-1">{err.price}</p>}
              </div>
            </div>
            <div>
              <Label>{tr("Towns Covered")}</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {TOWNS.map((t) => (
                  <label key={t} className="flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-background cursor-pointer hover:border-primary/40">
                    <Checkbox checked={form.towns.includes(t)} onCheckedChange={() => toggleTown(t)} />
                    <span className="text-sm">{tr(t)}</span>
                  </label>
                ))}
              </div>
              {err.towns && <p className="text-destructive text-xs mt-1">{err.towns}</p>}
            </div>
            <div>
              <Label>{tr("Highlights")}</Label>
              <Textarea rows={3} value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} className="bg-background mt-1.5" />
            </div>
            <div>
              <Label>{tr("Max Group Size")}</Label>
              <Input type="number" value={form.maxGroup || ""} onChange={(e) => setForm({ ...form, maxGroup: Number(e.target.value) })} className="bg-background mt-1.5" />
              {err.maxGroup && <p className="text-destructive text-xs mt-1">{err.maxGroup}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>{tr("Cancel")}</Button>
            <Button onClick={submit} className="bg-primary hover:bg-primary/90 text-primary-foreground">{tr(editing ? "Save Changes" : "Add Package")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>{tr("Delete this package?")}</AlertDialogTitle>
            <AlertDialogDescription>{tr("Are you sure? This action cannot be undone.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">{tr("Delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= MESSAGES ======================= */
const MessagesView = ({ messages, setMessages }: { messages: Message[]; setMessages: (m: Message[]) => void }) => {
  const tr=useText();
  const [search, setSearch] = useState("");
  const filtered = messages.filter(m => [m.name,m.email,m.message,m.subject,m.status].join(" ").toLowerCase().includes(search.toLowerCase()));
  const [view, setView] = useState<Message | null>(null);
  const [delId, setDelId] = useState<string | null>(null);

  const markRead = async (id: string) => {
    if(preview)return void toast.info(tr("Preview only · Sample data · Changes are disabled"));
    const { error } = await supabase.from("contact_messages").update({ status: "Read" }).eq("id", id).select("id").single();
    if (error) { toast.error(translate("Could not mark as read")); return; }
    const next = messages.map((m) => m.id === id ? { ...m, status: "Read" as const } : m);
    setMessages(next);
    if (view?.id === id) setView({ ...view, status: "Read" });
    toast.success(translate("Marked as read"));
  };
  const del = async () => {
    if (!delId) return;
    if(preview)return void toast.info(tr("Preview only · Sample data · Changes are disabled"));
    const { error } = await supabase.from("contact_messages").delete().eq("id", delId).select("id").single();
    if (error) { toast.error(translate("Could not delete message")); return; }
    const next = messages.filter((m) => m.id !== delId);
    setMessages(next); setDelId(null);
    if (view?.id === delId) setView(null);
    toast.success(translate("Message deleted"));
  };

  return (
    <div className="space-y-5">
      <h2 className="font-display text-2xl text-primary">{tr("Messages")}</h2>
      <div className="flex gap-2 flex-wrap">
        <Input className="max-w-sm" aria-label={tr("Search enquiries")} placeholder={tr("Search enquiries…")} value={search} onChange={e=>setSearch(e.target.value)}/>
        <Button disabled={!filtered.length} onClick={()=>downloadRows("enquiries",["Name","Email","Subject","Message","Date","Status"],filtered.map(m=>[m.name,m.email,m.subject,m.message,m.date,m.status]))}>{tr("Export CSV")}</Button>
      </div>
      {filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-lg bg-card/40">
          <p className="text-muted-foreground">{tr("No matching enquiries.")}</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-card">
                <TableHead>{tr("Name")}</TableHead>
                <TableHead>{tr("Email")}</TableHead>
                <TableHead>{tr("Message")}</TableHead>
                <TableHead>{tr("Date")}</TableHead>
                <TableHead>{tr("Status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id} className="cursor-pointer" onClick={() => setView(m)}>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{m.email}</TableCell>
                  <TableCell className="max-w-xs truncate text-sm">{m.subject} · {m.message}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">{new Date(m.date).toLocaleDateString("en-IN")}</TableCell>
                  <TableCell>
                    <span className={cn("px-2 py-0.5 rounded-full text-xs",
                      m.status === "New" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                      {tr(m.status)}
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
                  <Trash2 size={14} className="mr-1" /> {tr("Delete")}
                </Button>
                {view.status === "New" && (
                  <Button onClick={() => markRead(view.id)} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    {tr("Mark as Read")}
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
            <AlertDialogTitle>{tr("Delete this message?")}</AlertDialogTitle>
            <AlertDialogDescription>{tr("Are you sure? This action cannot be undone.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr("Cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={del} className="bg-destructive hover:bg-destructive/90">{tr("Delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

/* ======================= SUBSCRIBERS ======================= */
export function SubscribersView() {
  const tr=useText();
  const [result, setResult] = useState<{ total: number; subscribers: Subscriber[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [query,setQuery] = useState("");
  const visible=result?.subscribers.filter(r=>r.email.toLowerCase().includes(query.trim().toLowerCase())) ?? [];
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    setResult(null);
    async function load() {
      try {
        const { data, error } = await supabase.functions.invoke("admin-data?tab=newsletter");
        if (error || !Number.isSafeInteger(data?.total) || !Array.isArray(data.subscribers)
          || data.total < data.subscribers.length || (data.total && !data.subscribers.length)
          || !data.subscribers.every((row: Subscriber) => typeof row?.email === "string"
            && typeof row.id === "string" && Number.isFinite(Date.parse(row.created_at)))) {
          throw new Error("Invalid subscriber response");
        }
        if (!cancelled) setResult(data);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [refresh]);

  function exportCSV() {
    if (!visible.length) return;
    const cell = (value: string) => {
      const safe = /^[\s\p{Cc}]*[=+@-]/u.test(value) ? "'" + value : value;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const rows = visible.map(row => [row.email, new Date(row.created_at).toISOString()].map(cell).join(","));
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([["Email,Subscribed UTC", ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "subscribers.csv";
    link.click();
    window.setTimeout(URL.revokeObjectURL.bind(URL, link.href), 1000);
  }

  return <section className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <h2 className="mr-auto font-display text-2xl text-primary">{tr("Subscribers")}</h2>
      <Button variant="outline" disabled={!failed && !result} onClick={() => setRefresh(n => n + 1)}>{tr("Refresh")}</Button>
      <Button disabled={!visible.length} onClick={exportCSV}><Download size={16} className="mr-2" />{tr("Export visible CSV")}</Button>
    </div>
    {failed ? <p role="alert">{tr("Could not load subscribers. Please refresh.")}</p> :
      !result ? <p role="status">{tr("Loading subscribers…")}</p> :
      !result.total ? <p>{tr("No subscribers yet.")}</p> : <>
        <Input aria-label={tr("Search subscribers")} placeholder={tr("Search subscribers…")} value={query} onChange={e=>setQuery(e.target.value)}/>
        <p>{tr("Showing")} {visible.length} {tr("of")} {result.total} {tr("subscribers")}</p>
        <Table>
          <TableHeader><TableRow><TableHead>{tr("Email")}</TableHead><TableHead>{tr("Subscribed")}</TableHead></TableRow></TableHeader>
          <TableBody>{visible.map(row => <TableRow key={row.id}>
            <TableCell className="break-all">{row.email}</TableCell>
            <TableCell>{new Date(row.created_at).toLocaleDateString("en-IN")}</TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </>}
  </section>;
}

/* ======================= MAIN ADMIN ======================= */
const Admin = () => {
  const { user } = useAuth();
  return <AdminSession key={user?.id ?? "guest"} />;
};

const AdminSession = () => {
  const tr=useText();
  const { user, loading: authLoading, signOut } = useAuth();
  const accountId = user?.id;
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<TabId>("dashboard");

  const [posts, setPosts] = useState<Post[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inbox, setInbox] = useState<"loading" | "error" | "ready">("loading");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!isAdmin || tab !== "messages") return;
    let cancelled = false;
    setInbox("loading");
    void (async () => {
      const all: Message[] = [];
      while (!cancelled) {
        const { data, error } = await supabase.from("contact_messages")
          .select("id,name,email,subject,message,date,status").order("date", { ascending: false })
          .order("id").range(all.length, all.length + 199);
        if (cancelled) return;
        if (error || !data) { setInbox("error"); return; }
        all.push(...data);
        if (data.length < 200) break;
      }
      if (!cancelled) { setMessages(all); setInbox("ready"); }
    })().catch(() => { if (!cancelled) setInbox("error"); });
    return () => { cancelled = true; };
  }, [isAdmin, reload, tab]);
  // Server-verified admin role check
  useEffect(() => {
    let cancelled = false;
    if (authLoading) return;
    if (!accountId) { setIsAdmin(false); return; }
    (async () => {
      const { data, error } = await supabase.functions.invoke("admin-data?action=check");
      if (cancelled) return;
      setIsAdmin(!error && data?.isAdmin === true);
    })().catch(() => { if (!cancelled) setIsAdmin(false); });
    return () => { cancelled = true; };
  }, [accountId, authLoading]);

  const [ready,setReady]=useState<Record<string,boolean>>({});
  useEffect(()=>{
    if(!isAdmin || !["posts","temples","packages"].includes(tab))return;
    let active=true;
    setReady({});
    async function load(){
      if(tab==="posts"){
        const {data,error}=await supabase.from("blog_posts").select("*").order("published_at",{ascending:false});
        if(error)throw error;
        if(active)setPosts(data.map(p=>({id:p.id,title:p.title,content:p.content,image:p.cover_image_url??"",
          date:p.published_at.slice(0,10),category:p.tags[0]??"General",otherTags:p.tags.slice(1),
          status:p.is_published?"Published":"Draft"})));
      }else if(tab==="packages" || tab==="temples"){
        const rows=await catalog(tab);
        if (active) {
          if (tab === "packages") setPackages(rows as Package[]);
          else setTemples(rows as Temple[]);
        }
      }
      if(active)setReady({[tab]:true});
    }
    load().catch(()=>{if(active)setReady({[tab]:false})});
    return ()=>{active=false};
  },[isAdmin,tab]);

  const logout = async () => {
    await signOut();
    toast.success(translate("Logged out"));
  };

  if (authLoading || isAdmin === null) return <AdminLoading />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <AccessDenied onSignOut={logout} />;


  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card/30 sticky top-0 h-screen">
        <div className="p-5 border-b border-border">
          <h1 className="font-display text-xl text-primary font-bold">{tr("BrajSoul Admin")}</h1>
          <p className="text-muted-foreground text-xs mt-0.5">{tr("श्री राधे राधे 🙏")}</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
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
                <span>{tr(n.label)}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <Button variant="ghost" onClick={logout} className="w-full justify-start text-muted-foreground hover:text-destructive">
            <LogOut size={16} className="mr-2" /> {tr("Logout")}
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="md:hidden flex flex-wrap gap-2 items-center justify-between p-4 border-b border-border bg-card/40">
          <h1 className="font-display text-lg text-primary font-bold">{tr("BrajSoul Admin")}</h1>
          <Language/><a href="/" className="mx-3 text-sm text-primary">{tr("← Home")}</a>
          <Button aria-label={tr("Logout")} size="sm" variant="ghost" onClick={logout} className="text-muted-foreground">
            <LogOut size={16} />
          </Button>
        </header>
        {/* Desktop top bar */}
        <header className="hidden md:flex items-center justify-end p-4 border-b border-border bg-card/20">
          <Language/><a href="/" className="mx-3 text-sm text-primary">{tr("← Home")}</a>
          <Button aria-label={tr("Logout")} size="sm" variant="ghost" onClick={logout} className="text-muted-foreground hover:text-destructive">
            <LogOut size={15} className="mr-1" /> {tr("Logout")}
          </Button>
        </header>

        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
          {preview && <p role="note" className="mb-4 rounded-xl bg-muted px-4 py-3">{tr("Preview only · Sample data · Changes are disabled")}</p>}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
            >
              {tab === "dashboard" && <><AdminSummary open={setTab} />{preview && <AdvisoryPanel/>}</>}
              {(tab === "members" || tab === "plans" || tab === "bookings" || tab === "revenue") && <AdminRecords section={tab} />}
              {!preview && ["posts","temples","packages"].includes(tab) && <p className="mb-4 text-sm text-muted-foreground">{tr(ready[tab]===undefined?"Loading…":!ready[tab]?"Database unavailable. Refresh after checking permissions and migrations.":tab==="posts"?"Published posts appear on the public blog.":"Saving publishes this listing to the website.")}</p>}
              {tab === "posts" && ready[tab] && <PostsView posts={posts} setPosts={setPosts} />}
              {tab === "temples" && ready[tab] && <TemplesView temples={temples} setTemples={setTemples} />}
              {tab === "packages" && ready[tab] && <PackagesView packages={packages} setPackages={setPackages} />}
              {tab === "messages" && (
                <div className="mb-4 flex flex-wrap items-center gap-3" role="status">
                  {tr(inbox === "error" ? "Inbox unavailable. Message counts may be incomplete." : inbox === "loading" ? "Loading messages…" : "All enquiries")}
                  <Button variant="outline" disabled={inbox === "loading"} onClick={() => setReload(n => n + 1)}>{tr("Refresh inbox")}</Button>
                </div>
              )}
              {tab === "messages" && inbox === "ready" && <MessagesView messages={messages} setMessages={setMessages} />}
              {tab === "subscribers" && <SubscribersView />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile bottom tabs */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 flex overflow-x-auto">
          {NAV.map((n) => {
            const active = tab === n.id;
            return (
              <button
                key={n.id} onClick={() => setTab(n.id)}
                className={cn(
                  "flex shrink-0 min-w-20 flex-col items-center justify-center py-2 text-[10px] gap-0.5 transition-colors",
                  active ? "text-primary" : "text-muted-foreground"
                )}
              >
                <n.icon size={18} />
                <span className="truncate max-w-full px-1">{tr(n.label)}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Admin;

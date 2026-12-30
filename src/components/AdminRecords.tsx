import {useText,translate} from "@/lib/language";
import { downloadRows, totals } from "@/lib/adminReports";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, RefreshCw, Users, Map, CalendarCheck, IndianRupee, Mail, MessageSquare } from "lucide-react";
import { toast } from "sonner";

type Booking = Database["public"]["Tables"]["itinerary_requests"]["Row"];
type Member = {user_id:string; full_name:string|null; created_at:string; email?:string; confirmed?:boolean; last_sign_in_at?:string|null};
type Plan = Database["public"]["Tables"]["yatra_submissions"]["Row"];
type Section = "members" | "plans" | "bookings" | "revenue";
type Cell = string | number | null | undefined;
type Entry = {id:string; cells:Cell[]; status?:string; booking?:Booking; member?:Member};
const money = (value:number) => value.toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
const date = (s?:string|null) => s ? new Date(s).toLocaleDateString("en-GB",{timeZone:"Asia/Kolkata",day:"2-digit",month:"2-digit",year:"numeric"}) : "—";
const names = { members:"Registered users",plans:"Yatra planner",bookings:"Itinerary requests",revenue:"Revenue" };
const columns = {
  members:["Name","Email","Verified","Last login","Joined","User ID"],
  plans:["From","Duration","Budget (INR)","Interests","Created","User ID"],
  bookings:["Traveller","Travel date","Package","Amount (INR)","Status","Payment","Email","WhatsApp","Details","Received","ID"],
  revenue:["Payment","Amount (INR)","Package","Paid on","Traveller","Requested","ID"],
};
async function getBookings(){
  const rows:Booking[]=[];
  for(let start=0;;start+=250){
    const {data,error,count}=await supabase.from("itinerary_requests").select("*",{count:"exact"})
      .order("created_at",{ascending:false}).order("id").range(start,start+249);
    if(error || !data || count===null) throw new Error("Bookings unavailable");
    rows.push(...data);
    if(rows.length===count) return rows;
    if(data.length<250) throw new Error("Incomplete data");
  }
}
export function AdminSummary({open}:{open:(section:Section|"messages"|"subscribers")=>void}){
  const tr=useText();
  const [counts,setCounts]=useState<Record<string,number>>({});
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    let active=true;
    setCounts({});
    const add=(values:Record<string,number>)=>{if(active)setCounts(prev=>({...prev,...values}));};
    void supabase.functions.invoke("admin-data?tab=overview").then(({data,error})=>{
      if(!error && data) add({members:data.totalUsers,plans:data.totalYatra,subscribers:data.totalNewsletter});
    }).catch(()=>{});
    void getBookings().then(rows=>add({bookings:rows.length,revenue:totals(rows).received})).catch(()=>{});
    void supabase.from("contact_messages").select("id",{head:true,count:"exact"}).then(({count,error})=>{
      if(!error && count!==null) add({messages:count});
    });
    return ()=>{active=false;};
  },[reload]);
  return <section className="space-y-5">
    <div className="flex items-center justify-between gap-3">
      <div><p className="text-xs uppercase tracking-widest text-muted-foreground">{tr("BrajSoul • Operations")}</p>
        <h2 className="font-display text-3xl mt-2">{tr("Dashboard")}</h2></div>
      <Button variant="outline" onClick={()=>setReload(n=>n+1)}><RefreshCw size={15} className="mr-2"/>{tr("Refresh")}</Button>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
      {([["members","Registered users",Users],["plans","Yatra plans",Map],["bookings","Booking requests",CalendarCheck],
        ["revenue","Net received",IndianRupee],["messages","Contact enquiries",MessageSquare],["subscribers","Subscribers",Mail]] as const)
        .map(([key,label,Icon])=><button key={key} onClick={()=>open(key)}
          className="rounded-xl bg-card border border-border hover:border-primary p-4 sm:p-6 text-left">
          <Icon className="text-primary mb-4" size={21}/>
          <strong className="block text-2xl break-all">{Number.isFinite(counts[key]) ? key==="revenue"?money(counts[key]):counts[key] : "—"}</strong>
          <span className="text-sm text-muted-foreground">{tr(label)}</span>
        </button>)}
    </div>
    <p className="text-xs text-muted-foreground">{tr("All time · Dates in IST · — means loading or unavailable. Net received counts only requests currently marked Paid.")}</p>
  </section>;
}

async function readPage(section:"members"|"plans",page:number){
  if(section==="members"){
    const {data,error}=await supabase.rpc("braj_admin_members",{p_page:page});
    if(error?.code!=="PGRST202")return {data:{users:data,more:data?.length===200},error};
  }
  return supabase.functions.invoke("admin-data?tab="+(section==="members"?"users":"yatra")+"&page="+page);
}

async function records(section:Section):Promise<Entry[]> {
  if(section==="members" || section==="plans"){
    const entries:Entry[]=[];
    for(let page=1;;page++){
      const {data,error}=await readPage(section,page);
      const rows=section==="members"?data?.users:data?.submissions;
      if(error || !Array.isArray(rows)) throw new Error("Unavailable");
      if(section==="members") rows.forEach((m:Member)=>entries.push({id:m.user_id,member:m,
        status:m.confirmed===undefined?"Unknown":m.confirmed?"Verified":"Unverified",
        cells:[m.full_name,m.email,m.confirmed===undefined?"—":m.confirmed?"Yes":"No",date(m.last_sign_in_at),date(m.created_at),m.user_id]}));
      else rows.forEach((p:Plan)=>entries.push({id:p.id,cells:[p.origin_city,p.duration,p.budget,p.interests.join(", "),date(p.created_at),p.user_id]}));
      if(!data.more || !rows.length) return entries;
    }
  }
  return (await getBookings()).map(b=>({id:b.id,booking:b,status:section==="bookings"?b.status:b.payment,
    cells:section==="bookings"?[b.name,b.travel_date,b.package,b.amount,b.status,b.payment,b.email,b.whatsapp,b.details,date(b.created_at),b.id]:
      [b.payment,b.amount,b.package,date(b.paid_at),b.name,date(b.created_at),b.id]}));
}
export function AdminRecords({section}:{section:Section}){
  const tr=useText();
  const [rows,setRows]=useState<Entry[]|null>(null);
  const [error,setError]=useState(false);
  const [reload,setReload]=useState(0);
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState("");
  const [page,setPage]=useState(0);
  const [busy,setBusy]=useState(false);
  const refresh=()=>{setPage(0);setReload(n=>n+1);};
  useEffect(()=>{
    let active=true;
    setError(false);setRows(null);
    records(section).then(list=>{if(active)setRows(list);}).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[section,reload]);
  const display=(value:Cell,index:number)=>{
    const field=columns[section][index];
    if(typeof value!=="string")return value??"—";
    if(field==="Interests")return value.split(", ").map(tr).join(", ");
    return ["From","Duration","Status","Payment","Package","Verified"].includes(field)?tr(value):value;
  };
  const matches=(rows??[]).filter(r=>(!filter||r.status===filter)&&[...r.cells,...r.cells.map(display)].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const summary=totals(matches.flatMap(r=>r.booking?[r.booking]:[]));
  const statuses=Array.from(new Set(rows?.map(r=>r.status).filter(Boolean)));
  async function save(entry:Entry,value:string){
    if(busy||!value.trim())return;
    setBusy(true);
    try {
      if(entry.booking){
        const patch=section==="revenue"?{payment:value}:{status:value};
        const {error}=await supabase.from("itinerary_requests").update(patch).eq("id",entry.id)
          .eq("revision",entry.booking.revision).select("id").single();
        if(error) throw error;
      } else {
        const {data,error}=await supabase.rpc("braj_admin_rename",{p_id:entry.id,p_name:value.trim()});
        if(error || data!==true)throw new Error();
      }
      toast.success(translate("Record updated"));setFilter("");refresh();
    } catch { toast.error(translate("Update failed. Refresh and check the record before retrying.")); }
    finally {setBusy(false);}
  }
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-3xl mr-auto">{tr(names[section])}</h2>
      <Button variant="outline" disabled={busy} onClick={refresh}>{tr("Refresh")}</Button>
      <Button disabled={!matches.length} onClick={()=>downloadRows(section,columns[section],matches.map(r=>r.cells))}><Download size={16} className="mr-2"/>{tr("Export CSV")}</Button>
    </div>
    {error?<p role="alert" className="rounded-lg border p-5">{tr("Records unavailable. Check admin permissions and the database or admin service. Try refreshing.")}</p>:
      !rows?<p role="status">{tr("Loading records…")}</p>:<>
      {section==="members" && rows.some(r=>r.member?.confirmed===undefined) && <p role="status">{tr("Profile view only. Email, verification and editing require the updated admin service.")}</p>}
      {section==="revenue" && <><div className="grid sm:grid-cols-3 gap-3">{Object.entries(summary).map(([k,v])=>
        <div key={k} className="rounded-xl border bg-card p-5"><div className="text-sm capitalize">{tr(k)}</div><strong className="text-2xl">{money(v)}</strong></div>)}</div>
        <p className="text-sm">{tr("Filtered totals · Record a full payment or refund only after checking the transaction. These controls do not transfer money.")}</p></>}
      <div className="flex gap-3 flex-wrap">
        <Input className="max-w-sm" aria-label={tr("Search records")} placeholder={tr("Search records…")} value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/>
        {(statuses.length>0||filter) && <select className="border bg-card rounded-md px-3" aria-label={tr("Filter status")} value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}}>
          <option value="">{tr("All statuses")}</option>{statuses.map(s=><option key={s} value={s}>{tr(s)}</option>)}</select>}
      </div>
      {!matches.length?<p className="border border-dashed p-8 rounded-lg text-center">{tr(rows.length?"No matching records.":"No records yet.")}</p>:
      <div className="overflow-auto rounded-xl border bg-card"><table className="w-full text-left text-sm">
        <thead className="bg-muted"><tr>{section!=="plans" && <th className="p-3">{tr("Action")}</th>}{columns[section].map(h=><th className="p-3 whitespace-nowrap" key={h}>{tr(h)}</th>)}</tr></thead>
        <tbody>{matches.slice(page*20,page*20+20).map(r=><tr key={r.id} className="border-t hover:bg-muted/30">
          {section!=="plans"&&<td className="p-3">{section==="members"?
            <Button variant="outline" size="sm" disabled={import.meta.env.MODE==="journey-preview"||busy||r.member?.confirmed===undefined} onClick={()=>{
              const name=window.prompt(tr("Edit display name"),r.member?.full_name??"");
              if(name?.trim()&&name.trim()!==r.member?.full_name)void save(r,name);
            }}>{tr("Edit name")}</Button>:
            <select className="border rounded-md p-2 bg-card" aria-label={tr("Update")+" "+r.booking?.name} value={r.status} disabled={import.meta.env.MODE==="journey-preview"||busy||r.status==="Refunded"}
              onChange={e=>{const next=e.target.value;if(window.confirm(tr("Mark")+" "+r.booking?.name+" · "+money(r.booking!.amount)+" "+tr("as")+" "+tr(next)+"?"))void save(r,next);}}>
              {(section==="bookings"?["Requested","Contacted","Confirmed","Delivered","Cancelled"]:r.status==="Pending"?["Pending","Paid"]:r.status==="Paid"?["Paid","Refunded"]:["Refunded"]).map(s=><option key={s} value={s}>{tr(s)}</option>)}</select>}</td>}
          {r.cells.map((value,i)=><td className="p-3 min-w-32 max-w-xs whitespace-pre-line break-words" key={i}>{display(value,i)}</td>)}
        </tr>)}</tbody>
      </table></div>}
      <div className="flex flex-wrap items-center gap-2"><span className="text-sm mr-auto">{matches.length} {tr("records · Page")} {page+1} {tr("of")} {Math.max(1,Math.ceil(matches.length/20))}</span>
        <Button variant="outline" disabled={!page} onClick={()=>setPage(page-1)}>{tr("Previous")}</Button>
        <Button variant="outline" disabled={(page+1)*20>=matches.length} onClick={()=>setPage(page+1)}>{tr("Next")}</Button></div>
    </>}
  </section>;
}

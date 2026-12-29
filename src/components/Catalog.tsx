import {mergeTemples, type Temple} from "@/lib/temples";
import {useState,useEffect} from "react";
import {Link} from "react-router-dom";
import {z} from "zod";
import {supabase} from "@/integrations/supabase/client";

const temple=z.object({timings:z.string().optional(),hidden:z.boolean().optional(),name:z.string(),town:z.string(),openTime:z.string(),closeTime:z.string(),address:z.string(),famousFor:z.string()});
const tour=z.object({name:z.string(),duration:z.string(),towns:z.array(z.string()),price:z.number().positive(),maxGroup:z.number().positive(),highlights:z.string()});
type Kind="packages"|"temples";
export async function catalog(kind:Kind){
  const {data,error}=await supabase.from("braj_catalog").select("id,item").eq("kind",kind).order("created_at",{ascending:false});
  if(error || !data) throw Error("Catalog unavailable");
  if(kind==="temples")return mergeTemples(data.map(({id,item})=>({...temple.parse(item),id} as Temple)));
  return data.map(({id,item})=>({...tour.parse(item),id}));
}

export function Catalog({kind}:{kind:"packages"}){
  const [visible,setRows]=useState<(z.infer<typeof tour>&{id:string})[]>([]);
  useEffect(()=>{
    let active=true;
    catalog(kind).then(data=>{if(active)setRows(data as typeof visible)}).catch(()=>{if(active)setRows([])});
    return ()=>{active=false};
  },[kind]);
  if(!visible.length)return null;
  return <section className="mx-auto max-w-5xl px-4 py-10">
    <h2 className="font-display text-3xl mb-6">Guided tours · Enquiries</h2>
    <div className="grid gap-4 sm:grid-cols-2">{visible.map(r=><article key={r.id} className="bg-card rounded-xl border p-6 space-y-2">
      <h3 className="font-display text-xl">{r.name}</h3>
        <p>{r.duration} · ₹{r.price.toLocaleString("en-IN")} · Up to {r.maxGroup} guests</p>
        <p>{r.towns.join(" · ")}</p><p>{r.highlights}</p>
        <Link className="inline-block text-primary underline" to={"/contact?tour="+encodeURIComponent(r.name)}>Enquire about this tour →</Link>
    </article>)}</div>
  </section>;
}

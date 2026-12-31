import {translate} from "./language";
import {z} from "zod";
const schema=z.object({
 city:z.string().min(1).max(150),duration:z.string().refine(value=>["1 Day","2–3 Days","4–5 Days","1 Week+"].includes(value)),
 interests:z.array(z.string().max(80)).max(20),budget:z.number().int().min(2000).max(20000),
 rest:z.boolean(),date:z.string().regex(/^(?:\d{4}-\d{2}-\d{2})?$/),
 name:z.string().max(60),note:z.string().max(600),stamp:z.boolean()
});
export type Draft=z.infer<typeof schema>;
const key="brajsoul:journey-preview:v1";
export function readDraft(){
 const raw=localStorage.getItem(key);
 return raw===null?null:schema.parse(JSON.parse(raw));
}
export function hasDraft(){
 try{return localStorage.getItem(key)!==null}catch{return false}
}
export function saveDraft(data:Draft){
 const parsed=schema.parse(data);
 if(hasDraft()&&!window.confirm(translate("इस ब्राउज़र की पिछली यात्रा और स्मृति को बदलें?")))return false;
 localStorage.setItem(key,JSON.stringify(parsed));
 return true;
}
export function removeDraft(){
 if(hasDraft()&&!window.confirm(translate("इस ब्राउज़र से सेव की हुई यात्रा और स्मृति मिटाएँ?")))return false;
 localStorage.removeItem(key);
 return true;
}

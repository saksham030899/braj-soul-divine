import {useSyncExternalStore} from "react";
import words from "./words.json";
const key="brajsoul.language.v1";
let lang="en";
try{lang=localStorage.getItem(key)==="hi"?"hi":"en"}catch{}
const subscribers=new Set<()=>void>();
function subscribe(fn:()=>void){subscribers.add(fn);return ()=>{subscribers.delete(fn)}}
function setLanguage(next:string){
 lang=next==="hi"?"hi":"en";
 document.documentElement.lang=lang;
 document.title=lang==="hi"?"BrajSoul · ब्रज यात्रा":"BrajSoul · Braj Yatra";
 subscribers.forEach(cb=>cb());
}
if(typeof document!=="undefined"){
 setLanguage(lang);
 window.addEventListener("storage",e=>{if(e.key===key)setLanguage(e.newValue||"en")});
}
export function translate(value:string):string{
 if(!value)return value;
 if(value.includes(" → "))return value.split(" → ").map((x):string=>translate(x)).join(" → ");
 if(lang==="hi"&&/^[~0-9]/.test(value)&&!Object.hasOwnProperty.call(words,value))return value.replace(/\b(AM|PM|Mangala|Sandhya|Subah|Shringar|Gaura|Shayan|km|hrs?|min)\b/g,k=>({AM:'पूर्वाह्न',PM:'अपराह्न',Mangala:'मंगला',Sandhya:'संध्या',Subah:'प्रातः',Shringar:'शृंगार',Gaura:'गौर',Shayan:'शयन',km:'किमी',hrs:'घंटे',hr:'घंटा',min:'मिनट'}[k]||k)).replace(/^(\d+(?:–\d+)?) (Days?|Week.*)$/,(v)=> (words as Record<string,string[]>)[v]?.[1]??v);
 return Object.prototype.hasOwnProperty.call(words,value)?(words as Record<string,string[]>)[value][lang==="hi"?1:0]:value;
}
export function useText(){
 useSyncExternalStore(subscribe,()=>lang);
 return translate;
}
export function Language(){
 const value=useSyncExternalStore(subscribe,()=>lang);
 return <select className="language-choice" aria-label={value==="hi"?"भाषा":"Language"} value={value} onChange={e=>{
   setLanguage(e.target.value);
   try{localStorage.setItem(key,lang)}catch{/* in-memory preference */}
 }}>
  <option value="en" lang="en">English</option><option value="hi" lang="hi">हिन्दी</option>
 </select>
}

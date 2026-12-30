import {saveDraft,removeDraft,type Draft} from "@/lib/journeyDraft";
import {useState,useSyncExternalStore} from "react";
export const preview=import.meta.env.MODE==="journey-preview";
const modes=["स्थिति अज्ञात","उत्सव का अभ्यास","प्रवेश बंद होने का अभ्यास"];
let notice={kind:0,updated:""};
const listeners=new Set<()=>void>();
export function useNotice(){
  return useSyncExternalStore(cb=>{listeners.add(cb);return ()=>{listeners.delete(cb)}},()=>notice);
}
export function AdvisoryPanel(){
  const current=useNotice();
  const [kind,set]=useState(current.kind);
  return <section className="bg-card p-5 border rounded-2xl space-y-3 my-4">
    <h2 className="font-display text-2xl">Smart Darshan · Admin preview</h2>
    <p>बाँके बिहारी मंदिर, वृंदावन · केवल इस टैब में अभ्यास</p>
    <label className="block">परिस्थिति
      <select value={kind} onChange={e=>set(Number(e.target.value))} className="block w-full p-3 rounded-xl border bg-background">
        {modes.map((m,i)=><option key={m} value={i}>{m}</option>)}
      </select>
    </label>
    <button className="bg-secondary text-white rounded-xl px-5 py-3" onClick={()=>{
      notice={kind,updated:new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})};
      listeners.forEach(f=>f());
    }}>Preview में लागू करें</button>
    <p role="status">चुना गया अभ्यास · {modes[current.kind]} {current.updated}</p>
    <small>यात्री की निजी स्मृतियाँ यहाँ नहीं दिखतीं।</small>
  </section>
}
export function JourneyCard({initial,plan,onSaved,route,rest,setRest}:{initial:Draft|null;plan:Pick<Draft,"city"|"duration"|"budget"|"interests">;onSaved:(saved:boolean)=>void;route:string;rest:boolean;setRest:(value:boolean)=>void}){
  const {kind,updated}=useNotice();
  const [date,setDate]=useState(initial?.date??""),[name,setName]=useState(initial?.name??""),[note,setNote]=useState(initial?.note??""),[stamp,setStamp]=useState(initial?.stamp??false);
  const [feedback,setFeedback]=useState("");
  const store=()=>{
    try{
      if(saveDraft({...plan,rest,date,name,note,stamp})){
        onSaved(true);setFeedback("यात्रा इस ब्राउज़र में सेव हो गई।");
      }
    }catch{setFeedback("सेव नहीं हुआ। ब्राउज़र स्टोरेज और विवरण जाँचें।")}
  };
  const weekend=date&&[0,6].includes(new Date(date+"T12:00:00Z").getUTCDay());
  const field="block mt-1 rounded-xl p-3 w-full min-w-0 bg-background border text-foreground";
  return <div className="space-y-6" onChangeCapture={()=>setFeedback("")}>
    <section className="p-5 rounded-2xl bg-card border space-y-3">
      <h2 className="font-display text-3xl">Smart Darshan</h2>
      <p>श्री बाँके बिहारी मंदिर · वृंदावन</p>
      <label className="block no-print">यात्रा की तारीख<input className={field} type="date" value={date} onChange={e=>{setDate(e.target.value);setStamp(false)}}/></label>
      <label className="block no-print"><input type="checkbox" checked={rest} onChange={e=>setRest(e.target.checked)}/> कम पैदल चलना है</label>
      <div className="p-4 bg-primary/5 rounded-xl" role="status">
        <strong>{modes[kind]} · लाइव जानकारी उपलब्ध नहीं</strong>
        <p>{kind===2?"मंदिर को इस अभ्यास की योजना से हटाया है। फिर खुलने की पुष्टि के बाद नई तारीख चुनें।":kind===1||weekend?"उत्सव या सप्ताहांत के लिए अतिरिक्त समय रखें। यह भीड़ का माप नहीं है।":"समय तय करने से पहले मंदिर प्रशासन की सूचना जाँचें।"}</p>
        {rest&&<p>विश्राम का समय जोड़ा गया। सुगम रास्ते की पुष्टि नहीं हुई है।</p>}
        <small>स्रोत · स्थानीय अभ्यास {updated&&" · "+updated+" IST"} · प्रवेश की गारंटी नहीं</small>
      </div>
    </section>
    <section className="no-print rounded-2xl bg-secondary text-white p-6 space-y-4">
      <h2 className="font-display text-3xl">✧ Divine Passport</h2>
      <p>{route} · {date||"तारीख चुनें"}</p>
      <label className="block">नाम (वैकल्पिक)<input autoComplete="off" className={field} maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label>
      <label className="block"><input type="checkbox" checked={stamp} onChange={e=>setStamp(e.target.checked)}/> मैंने वृंदावन की यात्रा की</label>
      {stamp&&<p className="border border-dashed rounded-full p-3 text-center">वृंदावन ✧ स्वयं दर्ज · असत्यापित</p>}
      <label className="block">मेरी स्मृति<textarea className={field} maxLength={600} value={note} onChange={e=>setNote(e.target.value)}/></label>
      <p className="text-sm">सेव करने पर यात्रा, नाम और स्मृति इसी ब्राउज़र में रहेंगे। इस ब्राउज़र का उपयोग करने वाला कोई भी व्यक्ति इन्हें खोल सकता है। साझा डिवाइस पर सेव न करें। निजी PDF में नाम और स्मृति शामिल हैं।</p>
      <button className="block rounded-xl bg-background text-foreground py-3 px-4" onClick={store}>इस ब्राउज़र में सेव करें</button>
      <p role="status">{feedback}</p>
      <button className="rounded-xl bg-background text-foreground py-3 px-4" onClick={()=>{
        document.body.classList.add("print-passport");
        try{window.print()}finally{document.body.classList.remove("print-passport")}
      }}>निजी कार्ड प्रिंट / PDF</button>
      <button className="block underline" onClick={()=>{try{if(!removeDraft())return;onSaved(false);setFeedback("निजी विवरण और सेव की हुई कॉपी हटा दी गई।")}catch{setFeedback("ब्राउज़र की कॉपी नहीं हट सकी।")}setNote("");setName("");setStamp(false);setDate("");setRest(false)}}>निजी विवरण मिटाएँ</button>
    </section>
    <style>{'@media print{body.print-passport #root{display:none}body.print-passport #keepsake{display:block!important}}'}</style>
    {createPortal(<article id="keepsake" style={{display:"none",padding:"2rem",whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}><h1 className="text-3xl">BrajSoul · Divine Passport</h1><p>{name} · {route} · {date}</p>{stamp&&<p>वृंदावन ✧ स्वयं दर्ज · असत्यापित</p>}<p>{note}</p><small>व्यक्तिगत स्मृति · प्रवेश पास नहीं</small></article>,document.body)}
  </div>
}
import {createPortal} from "react-dom";

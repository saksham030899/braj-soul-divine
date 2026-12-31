import Admin from "@/pages/Admin";
import Login from "@/pages/Login";
import PasswordReset from "@/components/PasswordReset";
import {translate,useText} from "@/lib/language";
import "@fontsource-variable/dm-sans";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "@fontsource/cormorant-garamond/latin-700.css";
import "@fontsource/tiro-devanagari-hindi/devanagari-400.css";
import { createRoot } from "react-dom/client";
import "@/index.css";
import {BrowserRouter,Routes,Route,Link} from "react-router-dom";
import Home from "@/pages/Index";
import YatraPlanner from "@/pages/YatraPlanner";
import YatraPlan from "@/pages/YatraPlan";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrajBot from "@/components/BrajBot";
import Story from "@/pages/Story";
import Vrindavan from "@/pages/Vrindavan";
import Mathura from "@/pages/Mathura";
import Barsana from "@/pages/Barsana";
import Gokul from "@/pages/Gokul";
import Nandgaon from "@/pages/Nandgaon";
import About from "@/pages/About";
import {TooltipProvider} from "@/components/ui/tooltip";
import {Toaster,toast} from "sonner";
const disabled="Testing preview · लॉगिन, बाहरी लिंक और सबमिशन बंद हैं।";
function ResetPreview(){
 const tr=useText();
 return <><Navbar/><main className="pt-32 mx-auto max-w-md px-6"><p className="mb-4">{tr("Preview only. Use fictional details. Sign-in, emails and account changes are disabled.")}</p><PasswordReset recoveryUserId="fixture" onBack={()=>location.assign("/login")}/></main></>
}
function Unavailable(){const tr=useText();return <p>{tr(disabled)}</p>}
document.addEventListener("submit",e=>{if(location.pathname==="/login"||location.pathname==="/reset-preview")return;e.preventDefault();e.stopPropagation();toast(translate(disabled))},true);
document.addEventListener("click",e=>{
 const link=(e.target as Element).closest("a");
 if(link && link.origin!==location.origin){e.preventDefault();e.stopPropagation();toast(translate(disabled))}
},true);
createRoot(document.getElementById("root")!).render(<TooltipProvider><Toaster/><BrowserRouter>
 <Routes>
 <Route path="/login" element={<Login/>}/>
 <Route path="/admin" element={<Admin/>}/>
 <Route path="/reset-preview" element={<ResetPreview/>}/>
 <Route path="/" element={<Home/>}/>
 <Route path="/yatra-planner" element={<YatraPlanner/>}/>
 <Route path="/yatra-plan" element={<YatraPlan/>}/>
 <Route path="/mathura" element={<Mathura/>}/>
 <Route path="/vrindavan" element={<Vrindavan/>}/>
 <Route path="/barsana" element={<Barsana/>}/>
 <Route path="/gokul" element={<Gokul/>}/>
 <Route path="/nandgaon" element={<Nandgaon/>}/>
 <Route path="/about" element={<About/>}/>
 <Route path="/stories/:slug" element={<Story/>}/>
 <Route path="*" element={<><Navbar/><main className="pt-40 pb-24 text-center"><Unavailable/><Link className="underline" to="/">Home</Link></main><Footer/></>}/>
 </Routes><BrajBot/>
</BrowserRouter></TooltipProvider>)

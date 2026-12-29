import {cleanup, render, screen, fireEvent, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {it, expect, vi, beforeEach, afterEach} from "vitest";
import Contact from "@/pages/Contact";
import YatraPlan from "@/pages/YatraPlan";
import YatraPlanner from "@/pages/YatraPlanner";

const api=vi.hoisted(()=>({insert:vi.fn(),getSession:vi.fn(),success:vi.fn(),error:vi.fn()}));
vi.mock("@/components/Navbar",()=>({default:()=>null}));
vi.mock("@/components/Footer",()=>({default:()=>null}));
vi.mock("@/components/Catalog",()=>({Catalog:()=>null}));
vi.mock("@/contexts/AuthContext",()=>({useAuth:()=>({user:{id:"qa"}})}));
vi.mock("@/integrations/supabase/client",()=>({supabase:{auth:api,from:()=>api}}));
vi.mock("sonner",()=>({toast:api}));
vi.mock("framer-motion",()=>({motion:{div:"div",section:"section",h1:"h1",p:"p"},AnimatePresence:({children})=>children}));
vi.mock("@/components/ui/select",()=>({
  Select:({onValueChange})=><button type="button" onClick={()=>onValueChange("Delhi")}>Set city</button>,
  SelectContent:()=>null,SelectItem:()=>null,SelectTrigger:()=>null,SelectValue:()=>null
}));

let finish:(result:{error:unknown})=>void;
beforeEach(()=>{
  vi.resetAllMocks();
  api.getSession.mockResolvedValue({data:{session:{user:{id:"qa"}}}});
  const response=new Promise(resolve=>{finish=resolve});
  const request={abortSignal:vi.fn(()=>response)};
  api.insert.mockReturnValue(request);
  vi.spyOn(window,"open").mockReturnValue(null);
  vi.stubGlobal("fetch",vi.fn());
  vi.stubGlobal("ResizeObserver",class {observe(){} unobserve(){} disconnect(){}});
  HTMLElement.prototype.scrollIntoView=vi.fn();
});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals()});
const fill=(id:string,value:string)=>fireEvent.change(document.getElementById(id)!,{target:{value}});
const submit=()=>fireEvent.submit(document.querySelector("form")!);
function contact(){
  render(<MemoryRouter initialEntries={["/contact?tour=Braj"]}><Contact/></MemoryRouter>);
  fill("name"," QA ");fill("email","qa@example.org");
}
it("sends only one enquiry while pending and clears after success",async()=>{
  contact();submit();submit();
  expect(api.insert).toHaveBeenCalledTimes(1);
  expect(api.insert).toHaveBeenCalledWith(expect.objectContaining({name:"QA",message:expect.stringContaining("Braj")}));
  finish({error:null});
  await waitFor(()=>expect(document.querySelector("#message")).toHaveValue(""));
});
it("keeps an enquiry after failure and offers retry",async()=>{
  contact();submit();finish({error:{code:"offline"}});
  await screen.findByRole("alert");
  expect(document.querySelector("#name")).toHaveValue(" QA ");
  expect(api.success).not.toHaveBeenCalled();
  expect(screen.getByText(/Send Message/)).toBeEnabled();
});
function order(phone:string){
  render(<MemoryRouter><YatraPlan/></MemoryRouter>);
  for(const [id,value] of Object.entries({name:"QA",email:"qa@example.org",wa:phone,date:"2099-10-01",days:"2",group:"3"}))fill("yp-"+id,value);
  fireEvent.click(screen.getAllByText("Set city")[0]);
  fireEvent.click(screen.getByRole("checkbox",{name:"Mathura"}));
}
it("stops unauthenticated bookings",async()=>{
  api.getSession.mockResolvedValue({data:{session:null}});
  order("9876543210");submit();
  await waitFor(()=>expect(api.error).toHaveBeenCalled());
  expect(api.insert).not.toHaveBeenCalled();
});
it("rejects punctuation in place of a WhatsApp number",async()=>{
  order("+-------");submit();
  await waitFor(()=>expect(api.getSession).toHaveBeenCalled());
  expect(api.insert).not.toHaveBeenCalled();
});
it.each(["42501","PGRST205","42P01"])("prevents duplicate submissions and protects details on %s",async code=>{
  order("+91 98765 43210");submit();submit();
  await waitFor(()=>expect(api.insert).toHaveBeenCalledTimes(1));
  finish({error:{code}});
  await waitFor(()=>expect(api.error).toHaveBeenCalled());
  expect(fetch).not.toHaveBeenCalled();
  expect(window.open).not.toHaveBeenCalled();
  expect(api.success).not.toHaveBeenCalled();
});
it("prevents repeated planner saves and still displays a plan when offline",async()=>{
  render(<MemoryRouter><YatraPlanner/></MemoryRouter>);
  for(const text of ["Lucknow","Next","1 Day","Next","Temples","Next"])fireEvent.click(screen.getByText(text));
  const show=screen.getByText("Show Itinerary");
  fireEvent.click(show);fireEvent.click(show);
  expect(api.insert).toHaveBeenCalledTimes(1);
  finish({error:{code:"offline"}});
  await waitFor(()=>expect(api.error).toHaveBeenCalled());
  expect(screen.queryByText("Show Itinerary")).toBeNull();
});

it("records a standard booking only after the database acknowledges it",async()=>{
  order("+91 98765 43210");submit();
  await waitFor(()=>expect(api.insert).toHaveBeenCalledTimes(1));
  expect(api.insert).toHaveBeenCalledWith(expect.objectContaining({whatsapp:"+919876543210",package:"standard"}));
  expect(api.success).not.toHaveBeenCalled();
  finish({error:null});
  await waitFor(()=>expect(api.success).toHaveBeenCalledTimes(1));
  expect(window.open).toHaveBeenCalledTimes(1);
  expect(fetch).not.toHaveBeenCalled();
});

it.each([["days","31"],["group","101"],["date","2001-01-01"]])("rejects out of range %s before saving",async(key,value)=>{
  order("9876543210");
  fill("yp-"+key,value);
  submit();
  await waitFor(()=>expect(api.error).toHaveBeenCalled());
  expect(api.insert).not.toHaveBeenCalled();
});

it("blocks an empty contact form before contacting the server",()=>{
  render(<MemoryRouter><Contact/></MemoryRouter>);
  submit();
  expect(screen.getAllByRole("alert")).toHaveLength(4);
  expect(api.insert).not.toHaveBeenCalled();
});

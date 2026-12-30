import {csvCell, totals} from "@/lib/adminReports";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { AdminRecords } from "@/components/AdminRecords";
import Admin from "@/pages/Admin";

const {invoke,from,rpc} = vi.hoisted(()=>({rpc:vi.fn(),invoke:vi.fn(),from:vi.fn()}));
vi.mock("@/integrations/supabase/client",()=>({supabase:{functions:{invoke},from,rpc}}));
vi.mock("@/contexts/AuthContext",()=>({useAuth:()=>({user:{id:"qa"},loading:false})}));
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.resetAllMocks();});

it("does not fetch records when access is denied",async()=>{
  invoke.mockResolvedValue({error:{status:403}});
  render(<MemoryRouter><Admin/></MemoryRouter>);
  await screen.findByText(/Access Denied/i);
  expect(from).not.toHaveBeenCalled();
  expect(invoke).toHaveBeenCalledTimes(1);
});
it("calculates only full payments and separates refunds",()=>{
  expect(totals([{payment:"Paid",amount:99},{payment:"Pending",amount:499},{payment:"Refunded",amount:299}]))
    .toEqual({received:99,pending:499,refunded:299});
});
it("escapes spreadsheet formulas and quotes",()=>{
  expect(csvCell(' =1+"2"')).toBe('"\' =1+""2"""');
});
it("retrieves successive user pages and filters displayed users",async()=>{
  rpc.mockResolvedValue({error:{code:"PGRST202"}});
  invoke.mockResolvedValueOnce({data:{users:[{user_id:"a",full_name:"Test A",confirmed:false}],more:true}})
    .mockResolvedValueOnce({data:{users:[{user_id:"b",full_name:"Test B",confirmed:true}]}});
  render(<AdminRecords section="members"/>);
  await screen.findByText("Test B");
  expect(invoke).toHaveBeenLastCalledWith("admin-data?tab=users&page=2");
  fireEvent.change(screen.getByLabelText("Filter status"),{target:{value:"Verified"}});
  expect(screen.queryByText("Test A")).toBeNull();
  expect(screen.getByText("Test B")).toBeInTheDocument();
});
it("searches saved itineraries",async()=>{
  invoke.mockResolvedValue({data:{submissions:[{id:"a",origin_city:"Lucknow",interests:["Temples"],budget:12000}]}});
  render(<AdminRecords section="plans"/>);
  await screen.findByText("Lucknow");
  fireEvent.change(screen.getByLabelText("Search records"),{target:{value:"Agra"}});
  expect(screen.getByText("No matching records.")).toBeInTheDocument();
});
it("never displays unavailable revenue as zero",async()=>{
  from.mockImplementation(()=>{throw new Error("unavailable");});
  render(<AdminRecords section="revenue"/>);
  await screen.findByRole("alert");
  expect(screen.queryByText("₹0")).toBeNull();
});
it("requires confirmation and a matching revision to record a payment",async()=>{
  const q={select:vi.fn().mockReturnThis(),order:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),
    update:vi.fn().mockReturnThis(),single:vi.fn().mockResolvedValue({error:null}),
    range:vi.fn().mockResolvedValue({data:[{id:"r",name:"QA",amount:99,payment:"Pending",revision:3}],count:1})};
  from.mockReturnValue(q);
  vi.spyOn(window,"confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  render(<AdminRecords section="revenue"/>);
  const dropdown=await screen.findByLabelText("Update QA");
  fireEvent.change(dropdown,{target:{value:"Paid"}});
  expect(q.update).not.toHaveBeenCalled();
  fireEvent.change(dropdown,{target:{value:"Paid"}});
  expect(q.update).toHaveBeenCalledWith({payment:"Paid"});
  expect(q.eq).toHaveBeenCalledWith("revision",3);
  await screen.findByLabelText("Update QA");
});

it("reads verification data through the admin RPC",async()=>{
  rpc.mockResolvedValue({data:[{user_id:"c",full_name:"User C",email:"c@example.org",confirmed:true}]});
  render(<AdminRecords section="members"/>);
  await screen.findByText("c@example.org");
  expect(rpc).toHaveBeenCalledWith("braj_admin_members",{p_page:1});
});

it("preserves status codes and customer names when switching languages", async()=>{
 const {Language}=await import("@/lib/language");
 const result={count:1,error:null,data:[{id:"1",name:"Morning",status:"Requested",payment:"Pending",package:"standard",amount:299}]};
 const query={order:()=>query,range:async()=>result};
 from.mockReturnValue({select:()=>query});
 render(<><Language/><AdminRecords section="bookings"/></>);
 await screen.findByText("Morning");
 fireEvent.change(screen.getByLabelText("Language"),{target:{value:"hi"}});
 expect(screen.getByText("Morning")).toBeInTheDocument();
 expect(screen.getByLabelText("बदलें Morning")).toHaveValue("Requested");
 expect(screen.getByText("लंबित")).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText("भाषा"),{target:{value:"en"}});
 expect(screen.getByLabelText("Update Morning")).toHaveValue("Requested");
});

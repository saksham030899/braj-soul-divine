import {it,expect,vi,afterEach} from "vitest";
import {render,screen,cleanup} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {Catalog,catalog} from "@/components/Catalog";
const order=vi.hoisted(()=>vi.fn());
vi.mock("@/integrations/supabase/client",()=>({supabase:{from:()=>({select:()=>({eq:()=>({order})})})}}));
afterEach(cleanup);
it("limits temple listings to the current town",async()=>{
  order.mockResolvedValue({data:["Mathura","Gokul"].map(name=>({id:name,item:{town:name,name,address:"",openTime:"07:00",closeTime:"12:00",famousFor:""}}))});
  render(<MemoryRouter initialEntries={["/mathura"]}><Catalog kind="temples"/></MemoryRouter>);
  expect(await screen.findByText("Mathura")).toBeTruthy();
  expect(screen.queryByText("Gokul")).toBeNull();
});
it("encodes the tour name as an enquiry",async()=>{
  order.mockResolvedValue({data:[{id:"1",item:{name:"A & B",price:700,maxGroup:2,towns:["Mathura"],duration:"1 day",highlights:""}}]});
  render(<MemoryRouter><Catalog kind="packages"/></MemoryRouter>);
  expect((await screen.findByRole("link")).getAttribute("href")).toBe("/contact?tour=A%20%26%20B");
});
it("rejects failed reads instead of inventing sample records",async()=>{
  order.mockResolvedValue({error:true});
  await expect(catalog("packages")).rejects.toThrow();
});

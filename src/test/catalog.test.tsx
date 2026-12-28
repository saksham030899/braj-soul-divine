import {it,expect,vi,afterEach} from "vitest";
import {render,screen,cleanup} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {hours,mergeTemples,siteTemples} from "@/lib/temples";
import {Catalog,catalog} from "@/components/Catalog";
const order=vi.hoisted(()=>vi.fn());
vi.mock("@/integrations/supabase/client",()=>({supabase:{from:()=>({select:()=>({eq:()=>({order})})})}}));
afterEach(cleanup);
it("shares all 20 town listings with an initially empty database",async()=>{
  order.mockResolvedValue({data:[]});
  expect(await catalog("temples")).toEqual(siteTemples);
  expect(new Set(siteTemples.map(t=>t.id)).size).toBe(20);
  for(const town of ["Mathura","Vrindavan","Barsana","Gokul","Nandgaon"])
    expect(siteTemples.filter(t=>t.town===town)).toHaveLength(4);
  expect(hours(siteTemples[0])).toContain(", ");
});
it("replaces moved listings and preserves removals",()=>{
  const [a,b]=siteTemples;
  const rows=mergeTemples([{...a,town:"Gokul",name:"Moved"},{...b,hidden:true}]);
  expect(rows).toHaveLength(19);
  expect(rows.filter(t=>t.id===a.id).map(t=>t.town)).toEqual(["Gokul"]);
  expect(rows.some(t=>t.id===b.id)).toBe(false);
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

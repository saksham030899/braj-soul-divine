import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

const { createClient } = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("https://esm.sh/@supabase/supabase-js@2", () => ({ createClient }));

let handle: (req: Request) => Promise<Response>;
const user = vi.fn();
const role = vi.fn();
const select = vi.fn();
const order = vi.fn();
const filter = vi.fn();

beforeAll(async () => {
  vi.stubGlobal("Deno", {
    env: { get: (key: string) => "fake-" + key },
    serve: (handler: typeof handle) => { handle = handler; },
  });
  // Load the same entry point as the Edge Function, with no remote calls.
  const modules = import.meta.glob("/supabase/functions/admin-data/index.ts");
  await modules["/supabase/functions/admin-data/index.ts"]();
});
afterAll(() => vi.unstubAllGlobals());

beforeEach(() => {
  vi.resetAllMocks();
  user.mockResolvedValue({ data: { user: { id: "tester" } } });
  role.mockResolvedValue({ data: { role: "admin" } });
  const query = { eq: filter, maybeSingle: role };
  filter.mockReturnValue(query);
  createClient.mockReturnValue({
    auth: { getUser: user },
    from: (table: string) => table === "user_roles" ? { select: () => query } : { select },
  });
  select.mockReturnValue({ order, count: 2, error: null });
});

function request(params = "tab=newsletter", signedIn = true) {
  return handle(new Request("https://example.invalid/admin-data?" + params, {
    headers: signedIn ? { Authorization: "Bearer fake" } : {},
  }));
}

it("rejects missing authorization before opening a client", async () => {
  expect((await request("tab=newsletter", false)).status).toBe(401);
  expect(createClient).not.toHaveBeenCalled();
});
it("rejects invalid sessions before checking the role", async () => {
  user.mockResolvedValue({ data: { user: null }, error: {} });
  expect((await request()).status).toBe(401);
  expect(role).not.toHaveBeenCalled();
});
it.each(["tab=newsletter", "tab=overview", "action=check", "tab=users", "tab=yatra", "action=rename"])("blocks non-admin %s", async params => {
  role.mockResolvedValue({ data: null });
  expect((await request(params)).status).toBe(403);
  expect(filter).toHaveBeenCalledWith("user_id", "tester");
  expect(filter).toHaveBeenCalledWith("role", "admin");
  expect(select).not.toHaveBeenCalled();
});
it("returns the admin count", async () => {
  expect(await (await request("tab=overview")).json()).toMatchObject({ totalNewsletter: 2 });
});
it("limits subscriber data to the requested fields and sorts newest first", async () => {
  const data = [{ id: "1", email: "qa@example.com", created_at: "2026-12-01" }];
  order.mockResolvedValue({ data, count: 1, error: null });
  expect(await (await request()).json()).toEqual({ total: 1, subscribers: data });
  expect(select).toHaveBeenCalledWith("id,email,created_at", { count: "exact" });
  expect(order).toHaveBeenCalledWith("created_at", { ascending: false });
});
it.each(["overview", "newsletter"])("does not report a failed %s query as zero", async tab => {
  const failure = { count: null, data: null, error: { message: "private detail" } };
  select.mockReturnValue({ ...failure, order: () => failure });
  const response = await request("tab=" + tab);
  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain("private detail");
});

it("rejects invalid page offsets", async () => {
  expect((await request("tab=users&page=-1")).status).toBe(400);
});
it("never allows profile changes via GET", async () => {
  expect((await request("action=rename")).status).toBe(405);
});
it("only updates the display name of the selected user", async () => {
  const update = vi.fn().mockReturnThis();
  const eq = vi.fn().mockReturnThis();
  const users = { update,eq,select:vi.fn().mockReturnThis(),single:vi.fn().mockResolvedValue({error:null}) };
  const base = createClient();
  const oldFrom = base.from;
  base.from = (table:string)=>table==="profiles"?users:oldFrom(table);
  const userId="00000000-0000-4000-8000-000000000001";
  const response = await handle(new Request("https://example.invalid/admin-data?action=rename",{
    method:"POST",headers:{Authorization:"Bearer fake"},body:JSON.stringify({name:" QA ",role:"admin",userId}),
  }));
  expect(response.status).toBe(200);
  expect(update).toHaveBeenCalledWith({full_name:"QA"});
  expect(eq).toHaveBeenCalledWith("user_id",userId);
});

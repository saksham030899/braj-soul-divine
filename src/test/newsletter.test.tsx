import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SignupForm } from "@/components/Newsletter";
import { SubscribersView } from "@/pages/Admin";

const { insert, invoke, save } = vi.hoisted(() => ({ insert: vi.fn(), invoke: vi.fn(), save: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert }), functions: { invoke } },
}));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

function submit(email: string) {
  const input = screen.getByLabelText("Newsletter email");
  fireEvent.change(input, { target: { value: email } });
  fireEvent.submit(input.closest("form")!);
}
it.each(["", "bad@", "a@b", "a@b..com"])("rejects invalid input %s", email => {
  render(<SignupForm />);
  submit(email);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(insert).not.toHaveBeenCalled();
});
it.each([null, { code: "23505" }])("handles signup and duplicates consistently %j", async error => {
  insert.mockReturnValue({ abortSignal: save.mockResolvedValue({ error }) });
  render(<SignupForm />);
  submit("QA+Test@Example.com");
  submit("QA+Test@Example.com");
  expect(insert).toHaveBeenCalledTimes(1);
  expect(insert).toHaveBeenCalledWith({ email: "qa+test@example.com" });
  expect(await screen.findByRole("status")).toHaveTextContent("धन्यवाद");
});
it("keeps the email on failure and allows retry", async () => {
  insert.mockReturnValue({ abortSignal: save.mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ error: null }) });
  render(<SignupForm />);
  submit("qa@example.com");
  expect(await screen.findByRole("alert")).toHaveTextContent("try again");
  expect(screen.getByRole("textbox")).toHaveValue("qa@example.com");
  submit("qa@example.com");
  expect(await screen.findByRole("status")).toBeInTheDocument();
});
it("fails closed and refreshes from admin service", async () => {
  invoke.mockResolvedValueOnce({ error: { status: 403 } }).mockResolvedValue({ data: {
    total: 1, subscribers: [{ id: "test", email: "qa@example.com", created_at: "2026-12-01" }],
  } });
  render(<SubscribersView />);
  await screen.findByRole("alert");
  expect(screen.getByText("Export visible CSV")).toBeDisabled();
  fireEvent.click(screen.getByText("Refresh"));
  await screen.findByText("qa@example.com");
  expect(invoke).toHaveBeenCalledWith("admin-data?tab=newsletter");
  expect(screen.getByText("Export visible CSV")).toBeEnabled();
});
it("distinguishes empty results", async () => {
  invoke.mockResolvedValue({ data: { total: 0, subscribers: [] } });
  render(<SubscribersView />);
  await screen.findByText("No subscribers yet.");
  expect(screen.getByText("Export visible CSV")).toBeDisabled();
});

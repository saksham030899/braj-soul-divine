import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Login from "./Login";
const auth = vi.hoisted(() => ({ signInWithPassword: vi.fn(), signUp: vi.fn(), error: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("sonner", () => ({ toast: { error: auth.error } }));
const fill = (placeholder: string, value: string) => fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
const submit = () => fireEvent.submit(screen.getByPlaceholderText("Email address").closest("form")!);
const start = () => render(<MemoryRouter><Login /></MemoryRouter>);
beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);
describe("authentication form (mock backend)", () => {
  it("rejects short passwords without calling backend", () => {
    start(); fill("Email address", "qa@example.com"); fill("Password", "short"); submit();
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });
  it("calls login with valid credentials", async () => {
    auth.signInWithPassword.mockResolvedValue({ data: { user: { email: "qa@example.com" } }, error: null });
    start(); fill("Email address", "qa@example.com"); fill("Password", "test12345"); submit();
    await waitFor(() => expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: "qa@example.com", password: "test12345" }));
  });
  it("reports rejected login", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: new Error("Invalid credentials") });
    start(); fill("Email address", "qa@example.com"); fill("Password", "test12345"); submit();
    await waitFor(() => expect(auth.error).toHaveBeenCalledWith("Invalid credentials"));
  });
  it("rejects mismatched registration passwords", async () => {
    start(); fireEvent.click(screen.getByText("नया अकाउंट")); await screen.findByPlaceholderText("Full Name");
    fill("Full Name", "QA"); fill("Email address", "qa@example.com"); fill("Password", "test12345"); fill("Confirm Password", "different"); submit();
    expect(auth.signUp).not.toHaveBeenCalled();
  });
  it("calls registration with valid details", async () => {
    auth.signUp.mockResolvedValue({ error: null });
    start(); fireEvent.click(screen.getByText("नया अकाउंट")); await screen.findByPlaceholderText("Full Name");
    fill("Full Name", "QA"); fill("Email address", "qa@example.com"); fill("Password", "test12345"); fill("Confirm Password", "test12345"); submit();
    await waitFor(() => expect(auth.signUp).toHaveBeenCalledWith(expect.objectContaining({ email: "qa@example.com", password: "test12345", options: expect.objectContaining({emailRedirectTo: window.location.origin + "/login"}) })));
  });
});

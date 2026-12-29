import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import PasswordReset from "@/components/PasswordReset";
import { readAuthReturn } from "@/lib/authReturn";
import Login from "./Login";

const auth = vi.hoisted(() => ({
  resetPasswordForEmail: vi.fn(), getSession: vi.fn(), updateUser: vi.fn(),
  signInWithOAuth: vi.fn(), onAuthStateChange: vi.fn(), initialize: vi.fn(),
}));
const managedGoogle = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/lovable", () => ({ lovable: { auth: { signInWithOAuth: managedGoogle } } }));
const error = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("sonner", () => ({ toast: { error } }));

const login = () => render(<MemoryRouter><Login /></MemoryRouter>);
const click = (label: string) => fireEvent.click(screen.getByText(label));
const reset = (value = "new-pass-test", confirm = value) => {
  render(<PasswordReset onBack={vi.fn()} recoveryUserId="qa" />);
  fireEvent.change(screen.getByLabelText(/कम से कम/), { target: { value } });
  fireEvent.change(screen.getByLabelText(/दोबारा/), { target: { value: confirm } });
  click("पासवर्ड बदलें");
};
const url = location.origin + "/login";
const settings = (google: boolean) => vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
  ok: true, json: async () => ({ external: { google } }),
}));

beforeEach(() => {
  vi.resetAllMocks();
  auth.getSession.mockResolvedValue({ data: { session: { user: { id: "qa" } } } });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("validates the email and only sends one recovery request to the current site", async () => {
  auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  login();
  click("पासवर्ड भूल गए?");
  click("रीसेट लिंक भेजें");
  expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("अकाउंट का ईमेल"), { target: { value: "qa@example.com" } });
  click("रीसेट लिंक भेजें");
  expect(screen.getByText(/कृपया प्रतीक्षा/)).toBeDisabled();
  expect(await screen.findByRole("status")).toHaveTextContent("अगर इस ईमेल");
  expect(auth.resetPasswordForEmail).toHaveBeenCalledTimes(1);
  expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("qa@example.com", { redirectTo: url });
  click("लॉगिन पर लौटें");
  expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
});

it("keeps the email for retry without displaying the server response", async () => {
  auth.resetPasswordForEmail.mockRejectedValue(new Error("internal"));
  render(<PasswordReset initialEmail="qa@example.com" onBack={vi.fn()} />);
  click("रीसेट लिंक भेजें");
  expect(await screen.findByRole("alert")).toHaveTextContent("फिर कोशिश");
  expect(screen.getByRole("textbox")).toHaveValue("qa@example.com");
});

it.each([["short", "short"], ["new-pass-test", "different"]])("rejects invalid password pairs %s", (a, b) => {
  reset(a, b);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(auth.updateUser).not.toHaveBeenCalled();
});

it("updates a password after recovery", async () => {
  auth.updateUser.mockResolvedValue({ error: null });
  reset();
  expect(await screen.findByRole("status")).toHaveTextContent("पासवर्ड बदल गया");
  expect(auth.updateUser).toHaveBeenCalledWith({ password: "new-pass-test" });
});

it("does not report success on a rejected update", async () => {
  auth.updateUser.mockResolvedValue({ error: new Error("rejected") });
  reset();
  expect(await screen.findByRole("alert")).toHaveTextContent("नहीं बदला");
  expect(screen.queryByRole("status")).toBeNull();
});

it("blocks password changes if a different account signed in", async () => {
  auth.getSession.mockResolvedValue({ data: { session: { user: { id: "someone-else" } } } });
  reset();
  expect(await screen.findByRole("alert")).toHaveTextContent("सेशन बदल");
  expect(auth.updateUser).not.toHaveBeenCalled();
});

it("ignores stale sessions and waits for the matching recovery event", async () => {
  const unsubscribe = vi.fn();
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } });
  auth.initialize.mockResolvedValue({ error: null });
  const callback = readAuthReturn(new URL(url + "#access_token=test&refresh_token=refresh&type=recovery"));
  const notify = auth.onAuthStateChange.mock.calls[0][0];
  notify("INITIAL_SESSION", { user: { id: "old" } });
  notify("PASSWORD_RECOVERY", { access_token: "other", user: { id: "old" } });
  expect(unsubscribe).not.toHaveBeenCalled();
  notify("PASSWORD_RECOVERY", { access_token: "test", user: { id: "qa" } });
  await expect(callback).resolves.toEqual({ kind: "recovery", userId: "qa" });
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

it.each(["?type=recovery", "#error_code=otp_expired", "#type=recovery&error=access_denied"])("rejects incomplete or expired links %s", async suffix => {
  await expect(readAuthReturn(new URL(url + suffix))).resolves.toEqual({ kind: "expired" });
  expect(auth.updateUser).not.toHaveBeenCalled();
});

it("starts Google with the exact login URL", async () => {
  settings(true);
  managedGoogle.mockResolvedValue({ redirected: true });
  login();
  click("Google से जारी रखें");
  await waitFor(() => expect(managedGoogle).toHaveBeenCalledWith("google", { redirect_uri: url }));
  expect(auth.signInWithOAuth).not.toHaveBeenCalled();
});

it("leaves email login available if Google is disabled", async () => {
  settings(false);
  login();
  click("Google से जारी रखें");
  await waitFor(() => expect(error).toHaveBeenCalledWith(expect.stringContaining("उपलब्ध नहीं")));
  expect(auth.signInWithOAuth).not.toHaveBeenCalled();
  expect(managedGoogle).not.toHaveBeenCalled();
  expect(screen.getByPlaceholderText("Password")).toBeEnabled();
});

it("recovers from a provider failure", async () => {
  settings(true);
  managedGoogle.mockRejectedValue(new Error("offline"));
  login();
  click("Google से जारी रखें");
  await waitFor(() => expect(error).toHaveBeenCalledWith(expect.stringContaining("फिर कोशिश")));
  expect(screen.getByText("Google से जारी रखें")).toBeEnabled();
});

it("handles a cancelled Google callback", async () => {
  await expect(readAuthReturn(new URL(url + "?error=access_denied"))).resolves.toEqual({ kind: "failed" });
});

it("shows a retry when Supabase rejects a recovery token", async () => {
  const unsubscribe = vi.fn();
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } });
  auth.initialize.mockResolvedValue({ error: new Error("invalid") });
  const result = readAuthReturn(new URL(url + "#access_token=invalid&refresh_token=invalid&type=recovery"));
  await expect(result).resolves.toEqual({ kind: "expired" });
  expect(unsubscribe).toHaveBeenCalled();
  expect(auth.updateUser).not.toHaveBeenCalled();
});

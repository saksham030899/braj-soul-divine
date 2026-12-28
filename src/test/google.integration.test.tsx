import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/components/Navbar", () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("accepts a Google callback and returns a signed-in visitor to the homepage", async () => {
  const base = "https://preview.example.com";
  vi.stubEnv("VITE_SUPABASE_URL", base);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "test-key");
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    if (String(url).startsWith(base + "/rest/v1/profiles")) return Response.json({ full_name: "QA" });
    expect(String(url)).toBe(base + "/auth/v1/user");
    return Response.json({ id: "qa", email: "qa@example.com", app_metadata: { provider: "google" }, user_metadata: {} });
  }));

  history.replaceState(null, "", "/login#access_token=qa-token&refresh_token=fake&expires_in=3600&token_type=bearer&type=signup");
  const { initialAuthReturn } = await import("@/lib/authReturn");
  await expect(initialAuthReturn).resolves.toEqual({ kind: "signed-in" });
  expect(location.hash).toBe("");
  const { AuthProvider, useAuth } = await import("@/contexts/AuthContext");
  const { default: Login } = await import("@/pages/Login");
  const Home = () => <span>{useAuth().user?.email}</span>;
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
  expect(await screen.findByText("qa@example.com")).toBeInTheDocument();
}, 15000);

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

// Use the application's actual Supabase browser client. Only HTTP is simulated.
afterEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("consumes an implicit recovery link before routing and sends the update for that session", async () => {
  const base = "https://preview.example.com";
  vi.stubEnv("VITE_SUPABASE_URL", base);
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "test-key");
  const requests: string[] = [];
  const user = { id: "qa", email: "qa@example.com", app_metadata: {}, user_metadata: {} };
  vi.stubGlobal("fetch", vi.fn(async (url: string, options: RequestInit) => {
    expect(String(url)).toBe(base + "/auth/v1/user");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer qa-token");
    requests.push(options.method!);
    if (options.method === "PUT") {
      expect(JSON.parse(String(options.body))).toMatchObject({ password: "new-pass-test" });
    }
    return Response.json(user);
  }));

  history.replaceState(null, "", "/login#access_token=qa-token&refresh_token=fake&expires_in=3600&token_type=bearer&type=recovery");
  const { initialAuthReturn } = await import("@/lib/authReturn");
  const result = await initialAuthReturn;
  expect(result).toEqual({ kind: "recovery", userId: user.id });
  expect(location.hash).toBe("");
  if (result?.kind !== "recovery") throw new Error("Missing recovery event");
  const { default: PasswordReset } = await import("@/components/PasswordReset");
  render(<PasswordReset recoveryUserId={result.userId} onBack={vi.fn()} />);
  for (const input of screen.getAllByLabelText(/password/i)) {
    fireEvent.change(input, { target: { value: "new-pass-test" } });
  }
  fireEvent.click(screen.getByText("Change password"));
  expect(await screen.findByRole("status")).toHaveTextContent("password has changed");
  expect(requests).toEqual(["GET", "PUT"]);
}, 15000);

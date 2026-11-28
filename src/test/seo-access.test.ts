import { afterEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";

const state = vi.hoisted(() => ({
  session: { admin: false, credentialHash: "" },
  run: vi.fn(async () => ({ summary: "Analyzed", caveats: [], opportunities: [] })),
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const chain = {
      inputValidator: (_fn: unknown) => chain,
      handler:
        (fn: (input: { data: unknown }) => unknown) =>
        (input: { data?: unknown } = {}) =>
          fn({ data: input.data }),
    };
    return chain;
  },
}));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://test.example/admin/seo"),
  setResponseHeader: vi.fn(),
  useSession: async () => ({ data: state.session, update: vi.fn(), clear: vi.fn() }),
}));
vi.mock("@/lib/seo/analysis.server", () => ({ runAnalysis: state.run }));
import { analyzeSeo } from "@/lib/seo.functions";
const input = {
  site: "https://businessforensics.tech/",
  startDate: "2026-11-01",
  endDate: "2026-11-28",
  goal: "Bookings",
  queries: [{ label: "business audit", clicks: 1, impressions: 100, ctr: 0.01, position: 9 }],
  pages: [
    {
      label: "https://businessforensics.tech/",
      clicks: 1,
      impressions: 100,
      ctr: 0.01,
      position: 9,
    },
  ],
};
const password = "test-only-admin-password-credential";
afterEach(() => {
  vi.unstubAllEnvs();
  state.session = { admin: false, credentialHash: "" };
  state.run.mockClear();
});
function configure() {
  vi.stubEnv("SEO_ADMIN_PASSWORD", password);
  vi.stubEnv("SEO_SESSION_SECRET", "test-only-encryption-key-at-least-32-characters");
}
describe("AI analysis administrator boundary", () => {
  it("does not call the model for a signed-out caller", async () => {
    configure();
    await expect(analyzeSeo({ data: input })).rejects.toThrow("Administrator sign-in required");
    expect(state.run).not.toHaveBeenCalled();
  });
  it("rejects a session with a stale credential fingerprint", async () => {
    configure();
    state.session = { admin: true, credentialHash: "stale" };
    await expect(analyzeSeo({ data: input })).rejects.toThrow("Administrator sign-in required");
    expect(state.run).not.toHaveBeenCalled();
  });
  it("runs analysis only for a verified administrator session", async () => {
    configure();
    state.session = {
      admin: true,
      credentialHash: createHash("sha256").update(password).digest("hex"),
    };
    await expect(analyzeSeo({ data: input })).resolves.toEqual({
      summary: "Analyzed",
      caveats: [],
      opportunities: [],
    });
    expect(state.run).toHaveBeenCalledWith(input);
  });
});

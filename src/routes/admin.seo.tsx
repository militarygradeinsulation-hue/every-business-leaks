import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  FileUp,
  LockKeyhole,
  LogOut,
  Search,
  Sparkles,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { analyzeSeo, seoAccess, seoLogin, seoLogout, enablePrivateDesign } from "@/lib/seo.functions";
import {
  analysisInput,
  parsePerformance,
  type PerformanceRow,
  type SeoReport,
} from "@/lib/seo/data";

export const Route = createFileRoute("/admin/seo")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "SEO Opportunities | Aetheris Business Forensics" },
      {
        name: "description",
        content:
          "Private administrator workspace for Search Console performance analysis and prioritized SEO opportunities.",
      },
      { property: "og:title", content: "SEO Opportunities | Aetheris Business Forensics" },
      {
        property: "og:description",
        content: "Private, evidence-backed search performance analysis for site administrators.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SeoWorkspace,
});
function SeoWorkspace() {
  const access = useServerFn(seoAccess),
    login = useServerFn(seoLogin),
    logout = useServerFn(seoLogout),
    analyze = useServerFn(analyzeSeo),
    enableDesign = useServerFn(enablePrivateDesign);
  const [admin, setAdmin] = useState<boolean | null>(null),
    [password, setPassword] = useState("");
  const [designPin, setDesignPin] = useState("");
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [site, setSite] = useState("https://businessforensics.tech/"),
    [goal, setGoal] = useState("Increase qualified fifteen-minute bookings from organic search.");
  const [startDate, setStartDate] = useState(""),
    [endDate, setEndDate] = useState("");
  const [queries, setQueries] = useState(""),
    [pages, setPages] = useState("");
  const [active, setActive] = useState<"queries" | "pages">("queries");
  const [preview, setPreview] = useState<{
    queries: PerformanceRow[];
    pages: PerformanceRow[];
  } | null>(null);
  const [report, setReport] = useState<SeoReport | null>(null);
  const [reportContext, setReportContext] = useState<{
    site: string;
    startDate: string;
    endDate: string;
  } | null>(null);
  const [filter, setFilter] = useState("All");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let alive = true;
    access()
      .then((r) => {
        if (alive) setAdmin(r.admin);
      })
      .catch(() => {
        if (alive) {
          setAdmin(false);
          setError("Administrator access is unavailable.");
        }
      });
    return () => {
      alive = false;
    };
  }, [access]);
  function changed() {
    setPreview(null);
    setReport(null);
    setReportContext(null);
    setError("");
  }
  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await login({ data: { password } });
      setPassword("");
      if (r.ok) setAdmin(true);
      else setError("Password not accepted.");
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      setError(
        message === "Administrator password configuration needs to be refreshed." ||
          message === "Administrator session configuration needs to be refreshed."
          ? message
          : "Sign-in could not complete. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function importFile(f: File | undefined) {
    if (!f) return;
    try {
      if (f.size > 500_000) throw new Error("Each CSV must be smaller than 500 KB.");
      const text = await f.text();
      parsePerformance(text, active);
      changed();
      if (active === "queries") setQueries(text);
      else setPages(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed.");
    }
  }
  async function submitAnalysis(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setReport(null);
    setBusy(true);
    try {
      const input = analysisInput.parse({
        site,
        goal,
        startDate,
        endDate,
        queries: parsePerformance(queries, "queries"),
        pages: parsePerformance(pages, "pages"),
      });
      setPreview({ queries: input.queries, pages: input.pages });
      const result = await analyze({ data: input });
      setReport(result);
      setReportContext({ site: input.site, startDate: input.startDate, endDate: input.endDate });
      setFilter("All");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message.startsWith("[")
            ? "Check your site URL, date range, goal, and both data imports."
            : e.message
          : "Analysis failed. Your data is preserved.",
      );
    } finally {
      setBusy(false);
    }
  }
  function download() {
    if (!report || !reportContext) return;
    const blob = new Blob([JSON.stringify({ ...reportContext, ...report }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aetheris-seo-opportunities.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="seo-workspace min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <Button asChild variant="ghost" className="px-0 font-bold">
            <Link reloadDocument to="/">
              <ArrowLeft /> AETHERIS
            </Link>
          </Button>
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole className="size-3.5" /> ADMINISTRATOR
          </span>
          {admin && (
            <Button
              variant="ghost"
              size="icon"
              title="Sign out"
              aria-label="Sign out"
              disabled={busy}
              onClick={async () => {
                try {
                  await logout();
                  setAdmin(false);
                  setDesignPin("");
                  setQueries("");
                  setPages("");
                  changed();
                } catch {
                  setError("Sign-out failed. Please try again.");
                }
              }}
            >
              <LogOut />
            </Button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-10 flex items-start gap-4">
          <div className="mt-1 flex size-11 shrink-0 items-center justify-center rounded-md border border-border text-primary">
            <Search className="size-5" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-primary">BUSINESS FORENSICS / SEARCH</p>
            <h1 className="text-3xl font-bold sm:text-4xl">SEO opportunities</h1>
            <p className="mt-3 text-muted-foreground">Evidence before opinion.</p>
          </div>
        </div>
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
          >
            {error}
          </div>
        )}
        {admin === null ? (
          <p role="status" className="flex items-center gap-2 text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" /> Checking
            access…
          </p>
        ) : !admin ? (
          <form onSubmit={submitLogin} className="max-w-md border-t border-border pt-7">
            <h2 className="mb-6 text-xl font-semibold">Administrator sign-in</h2>
            <label htmlFor="admin-password" className="mb-2 block text-sm">
              Administrator password
            </label>
            <Input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" disabled={busy} className="mt-5">
              <LockKeyhole />
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        ) : (
          <>
            <section className="mb-8 rounded-lg border border-border p-5">
              <h2 className="text-lg font-semibold">Private site design</h2>
              <p className="mt-2 text-sm text-muted-foreground">Preview the forensic artwork and parallax design in this signed-in browser. Visitors keep the current design. Open the private view or use the direct PIN page at /private-design. The private design does not grant administrator access.</p>
              <label htmlFor="design-pin" className="mt-4 block text-sm font-medium">Private design code</label>
              <Input id="design-pin" type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={designPin} onChange={(e) => setDesignPin(e.target.value.replace(/\D/g, "").slice(0,4))} className="mt-2 max-w-40" />
              <Button className="mt-4" disabled={busy || designPin.length !== 4} onClick={async () => {
                setBusy(true);
                setError("");
                try {
                  const result = await enableDesign({ data: { pin: designPin } });
                  setDesignPin("");
                  if (result.ok) window.location.assign("/");
                  else { setError("Design code not accepted."); setBusy(false); }
                }
                catch { setError("Private design could not be opened. Please sign in again."); setBusy(false); }
              }}>Open private forensic design</Button>
            </section>
            <form onSubmit={submitAnalysis}>
              <fieldset disabled={busy} className="border-t border-border pt-7">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">01 / Performance data</h2>
                  <span className="text-xs text-muted-foreground">GOOGLE SEARCH CONSOLE</span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="site" className="mb-2 block text-sm">
                      Site URL
                    </label>
                    <Input
                      id="site"
                      type="url"
                      required
                      value={site}
                      onChange={(e) => {
                        changed();
                        setSite(e.target.value);
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="start" className="mb-2 block text-sm">
                      Period start
                    </label>
                    <Input
                      id="start"
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => {
                        changed();
                        setStartDate(e.target.value);
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="end" className="mb-2 block text-sm">
                      Period end
                    </label>
                    <Input
                      id="end"
                      type="date"
                      min={startDate}
                      required
                      value={endDate}
                      onChange={(e) => {
                        changed();
                        setEndDate(e.target.value);
                      }}
                    />
                  </div>
                </div>
                <label htmlFor="goal" className="mb-2 mt-5 block text-sm">
                  Business goal
                </label>
                <Input
                  id="goal"
                  required
                  maxLength={1000}
                  value={goal}
                  onChange={(e) => {
                    changed();
                    setGoal(e.target.value);
                  }}
                />
                <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                  <div role="tablist" aria-label="Performance exports" className="flex gap-2">
                    {(["queries", "pages"] as const).map((k) => (
                      <Button
                        key={k}
                        role="tab"
                        aria-selected={active === k}
                        aria-controls="csv-panel"
                        id={`${k}-tab`}
                        variant={active === k ? "secondary" : "ghost"}
                        type="button"
                        onClick={() => setActive(k)}
                      >
                        {k === "queries" ? "Queries" : "Pages"}
                        {(k === "queries" ? queries : pages) && (
                          <CheckCircle2 className="text-primary" />
                        )}
                      </Button>
                    ))}
                  </div>
                  <Button variant="outline" type="button" onClick={() => file.current?.click()}>
                    <FileUp /> Import CSV
                  </Button>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    ref={file}
                    hidden
                    onChange={(e) => {
                      void importFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </div>
                <div
                  id="csv-panel"
                  role="tabpanel"
                  aria-labelledby={`${active}-tab`}
                  className="pt-4"
                >
                  <label htmlFor="csv" className="mb-2 block text-sm">
                    {active === "queries" ? "Query performance CSV" : "Page performance CSV"}
                  </label>
                  <Textarea
                    id="csv"
                    className="min-h-52 resize-y font-mono text-xs leading-6"
                    placeholder={
                      active === "queries"
                        ? "Query,Clicks,Impressions,CTR,Position"
                        : "Page,Clicks,Impressions,CTR,Position"
                    }
                    value={active === "queries" ? queries : pages}
                    onChange={(e) => {
                      changed();
                      if (active === "queries") setQueries(e.target.value);
                      else setPages(e.target.value);
                    }}
                  />
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    {queries ? "Queries ready" : "Queries pending"} ·{" "}
                    {pages ? "Pages ready" : "Pages pending"}
                  </span>
                  <Button type="submit" disabled={!queries || !pages || busy} size="lg">
                    {busy ? (
                      <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                    ) : (
                      <Sparkles />
                    )}
                    {busy ? "Analyzing…" : "Find opportunities"}
                  </Button>
                </div>
              </fieldset>
            </form>
            {preview && (
              <section className="mt-10 border-t border-border pt-6">
                <h2 className="mb-4 text-lg font-semibold">Imported evidence</h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  {(["queries", "pages"] as const).map((k) => (
                    <div key={k} className="min-w-0">
                      <h3 className="mb-2 text-sm text-muted-foreground">
                        {preview[k].length} {k}
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-border text-muted-foreground">
                            <tr>
                              <th className="pb-2">{k === "queries" ? "Query" : "Page"}</th>
                              <th className="px-3 pb-2">Clicks</th>
                              <th className="px-3 pb-2">Impr.</th>
                              <th className="px-3 pb-2">CTR</th>
                              <th className="pb-2">Pos.</th>
                            </tr>
                          </thead>
                          <tbody>
                            {preview[k].slice(0, 10).map((r, i) => (
                              <tr key={i} className="border-b border-border">
                                <td className="max-w-48 truncate py-3" title={r.label}>
                                  {r.label}
                                </td>
                                <td className="px-3">{r.clicks}</td>
                                <td className="px-3">{r.impressions}</td>
                                <td className="px-3">{(r.ctr * 100).toFixed(1)}%</td>
                                <td>{r.position.toFixed(1)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {busy && (
              <p role="status" className="mt-8 text-sm text-muted-foreground">
                Analyzing the supplied evidence…
              </p>
            )}
            {report && (
              <section
                aria-label="SEO recommendations"
                className="mt-12 border-t border-border pt-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-xl font-semibold">02 / Prioritized opportunities</h2>
                  <Button variant="outline" onClick={download}>
                    <Download /> Export
                  </Button>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  {reportContext?.site} · {reportContext?.startDate} — {reportContext?.endDate}
                </p>
                <p className="mt-5 max-w-3xl leading-7">{report.summary}</p>
                <div className="my-6 flex flex-wrap gap-2" aria-label="Priority filter">
                  {["All", "High", "Medium", "Low"].map((f) => (
                    <Button
                      key={f}
                      variant={filter === f ? "secondary" : "ghost"}
                      size="sm"
                      aria-pressed={filter === f}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </Button>
                  ))}
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  {report.opportunities
                    .filter((o) => filter === "All" || o.priority === filter)
                    .map((o, i) => (
                      <article
                        key={o.title + i}
                        className="min-w-0 rounded-md border border-border bg-card p-5 sm:p-6"
                      >
                        <div className="mb-4 flex flex-wrap justify-between gap-3 text-xs">
                          <span
                            className={
                              o.priority === "High"
                                ? "font-semibold text-primary"
                                : "text-muted-foreground"
                            }
                          >
                            {o.priority.toUpperCase()} PRIORITY
                          </span>
                          <span className="text-muted-foreground">
                            {o.effort} effort · {o.confidence} confidence
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold">{o.title}</h3>
                        <dl className="mt-5 space-y-4 text-sm leading-6">
                          <div>
                            <dt className="font-semibold text-muted-foreground">Evidence</dt>
                            <dd className="mt-1 break-words">{o.evidence}</dd>
                          </div>
                          <div>
                            <dt className="flex items-center gap-1 font-semibold text-primary">
                              Next action <ArrowUpRight className="size-3.5" />
                            </dt>
                            <dd className="mt-1 break-words">{o.action}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-muted-foreground">
                              Potential impact
                            </dt>
                            <dd className="mt-1">{o.impact}</dd>
                          </div>
                        </dl>
                        {(o.queryLabels.length > 0 || o.pageLabels.length > 0) && (
                          <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
                            {o.queryLabels.map((l) => (
                              <p className="break-words py-1" key={l}>
                                Query: {l}
                              </p>
                            ))}
                            {o.pageLabels.map((l) => (
                              <p className="break-all py-1" key={l}>
                                Page: {l}
                              </p>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                </div>
                {!report.opportunities.filter((o) => filter === "All" || o.priority === filter)
                  .length && (
                  <p className="py-6 text-muted-foreground">
                    No opportunities in this priority group.
                  </p>
                )}
                {report.caveats.length > 0 && (
                  <aside className="mt-8 border-l-2 border-primary pl-5">
                    <h3 className="mb-3 font-semibold">Limits of the evidence</h3>
                    <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
                      {report.caveats.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </aside>
                )}
              </section>
            )}
          </>
        )}
      </main>
      <footer className="mx-auto max-w-6xl border-t border-border px-5 py-6 text-xs text-muted-foreground sm:px-8">
        Aetheris Technology · Business Forensics
      </footer>
    </div>
  );
}


import Papa from "papaparse";
import { z } from "zod";

export const rowSchema = z
  .object({
    label: z.string().trim().min(1).max(500),
    clicks: z.number().int().nonnegative(),
    impressions: z.number().int().nonnegative(),
    ctr: z.number().min(0).max(1),
    position: z.number().nonnegative(),
  })
  .refine((r) => r.clicks <= r.impressions, "Clicks cannot exceed impressions");
export type PerformanceRow = z.infer<typeof rowSchema>;
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(
    (s) => !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s,
    "Invalid date",
  );
export const analysisInput = z
  .object({
    site: z.string().url().max(500),
    startDate: date,
    endDate: date,
    goal: z.string().trim().min(1).max(1000),
    queries: z.array(rowSchema).min(1).max(500),
    pages: z.array(rowSchema).min(1).max(500),
  })
  .refine((d) => d.startDate <= d.endDate, "Start date must precede end date");

/** Google CSV CTR is a percentage; unmarked values may be decimal fractions. */
export function parsePerformance(text: string, kind: "queries" | "pages"): PerformanceRow[] {
  if (text.length > 500_000) throw new Error("Each import must be smaller than 500 KB.");
  const result = Papa.parse<Record<string, string>>(text.trim(), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) =>
      h
        .replace(/^\uFEFF/, "")
        .trim()
        .toLowerCase(),
  });
  if (result.errors.length)
    throw new Error("The CSV is malformed. Check commas and quoted values.");
  const fields = result.meta.fields ?? [];
  const labelKey =
    kind === "queries"
      ? ["top queries", "query", "queries"].find((f) => fields.includes(f))
      : ["top pages", "page", "pages"].find((f) => fields.includes(f));
  if (!labelKey || !["clicks", "impressions", "ctr", "position"].every((f) => fields.includes(f)))
    throw new Error(
      `Missing columns: ${kind === "queries" ? "Query" : "Page"}, Clicks, Impressions, CTR, Position.`,
    );
  if (!result.data.length || result.data.length > 500)
    throw new Error("Provide between 1 and 500 rows per import.");
  return result.data.map((r, i) => {
    const number = (s: string | undefined) => (s?.trim() ? Number(s.replace(/,/g, "")) : NaN);
    const rawCtr = r["ctr"] ?? "";
    const parsed = rowSchema.safeParse({
      label: r[labelKey],
      clicks: number(r["clicks"]),
      impressions: number(r["impressions"]),
      ctr: rawCtr.includes("%") ? number(rawCtr.replace("%", "")) / 100 : number(rawCtr),
      position: number(r["position"]),
    });
    if (!parsed.success)
      throw new Error(
        `Row ${i + 2}: check its label and nonnegative metrics; CTR must be a percentage or fraction.`,
      );
    if (kind === "pages") {
      try {
        const u = new URL(parsed.data.label);
        if (!["http:", "https:"].includes(u.protocol)) throw new Error();
      } catch {
        throw new Error(`Row ${i + 2}: Page must be a full HTTP or HTTPS URL.`);
      }
    }
    return parsed.data;
  });
}
export const opportunitySchema = z.object({
  title: z.string(),
  priority: z.enum(["High", "Medium", "Low"]),
  evidence: z.string(),
  action: z.string(),
  impact: z.string(),
  effort: z.enum(["Small", "Medium", "Large"]),
  confidence: z.enum(["High", "Medium", "Low"]),
  queryLabels: z.array(z.string()),
  pageLabels: z.array(z.string()),
});
export const reportSchema = z.object({
  summary: z.string(),
  caveats: z.array(z.string()),
  opportunities: z.array(opportunitySchema).max(8),
});
export type SeoReport = z.infer<typeof reportSchema>;
export function verifyReport(
  report: SeoReport,
  queries: PerformanceRow[],
  pages: PerformanceRow[],
) {
  const q = new Set(queries.map((r) => r.label)),
    p = new Set(pages.map((r) => r.label));
  if (
    report.opportunities.some(
      (o) => o.queryLabels.some((l) => !q.has(l)) || o.pageLabels.some((l) => !p.has(l)),
    )
  )
    throw new Error("The analysis referenced data outside this import. Please try again.");
  const rank = { High: 0, Medium: 1, Low: 2 };
  return {
    ...report,
    opportunities: [...report.opportunities].sort((a, b) => rank[a.priority] - rank[b.priority]),
  };
}

// Transcribed from the owner-provided Aetheris research dashboard captures.
// Counts are reports or evidence grades, not unique clients or financial outcomes.
// Industry percentages are within the classified industry in the supplied heatmap.
// The denominator, date range, and sampling method are not shown.
export const recurringProblems = [
  ["Content depth and clarity gaps", 1250, "Found / Chosen"],
  ["Proof and social validation are missing", 1210, "Chosen"],
  ["Page performance drag", 1200, "Found / Chosen"],
  ["Structured data is missing or incomplete", 1163, "Found"],
  ["Mobile experience is unverified", 1160, "Chosen"],
  ["No mid-funnel capture asset", 1158, "Chosen"],
  ["Brand signals are inconsistent across the page", 1157, "Chosen"],
  ["No visible response-time promise", 1097, "Chosen"],
] as const;
export const heatmapColumns = [
  "Content depth and clarity gaps",
  "Missing proof and social validation",
  "Page performance drag",
  "Missing or incomplete structured data",
  "Unverified mobile experience",
  "No mid-funnel capture asset",
  "Inconsistent brand signals",
] as const;
export const industryHeatmap = [
  ["Construction & Home Services", [76.9, 67.3, 61.5, 59.6, 59.6, 59.6, 59.6]],
  ["Architecture & Design", [88.9, 100, 66.7, 77.8, 66.7, 77.8, 66.7]],
  ["Real Estate & Property", [100, 100, 100, 100, 100, 100, 100]],
  ["Accounting & Finance Services", [88.9, 88.9, 77.8, 55.6, 55.6, 55.6, 55.6]],
  ["Technology & SaaS", [100, 100, 100, 100, 100, 100, 100]],
  ["Education", [100, 97.2, 97.2, 97.2, 97.2, 97.2, 97.2]],
] as const;
export const evidenceGrades = [
  ["Inferred", 14045],
  ["Unverified", 6290],
  ["Verified", 1983],
] as const;
// Separate, earlier capture: do not use these company counts as the heatmap denominators.
export const industryCoverage = [
  ["Construction & Home Services", 10],
  ["Architecture & Design", 5],
  ["Education", 3],
  ["Financial Services", 2],
  ["Technology & SaaS", 2],
  ["Real Estate & Property", 2],
] as const;
export const researchProofImage = "/forensics/research-proof-snapshot.webp";
export const researchProofMedia = [
  {
    path: "/forensics/persistent-patterns.webp",
    title: "Most persistent patterns",
    width: 1536,
    height: 998,
    alt: "Aetheris dashboard: eight recurring problems with report counts from 1,250 to 1,097",
  },
  {
    path: "/forensics/industry-pattern-heatmap.webp",
    title: "Industry pattern heatmap",
    width: 1536,
    height: 559,
    alt: "Aetheris dashboard: seven recurring patterns compared across six classified industries",
  },
  {
    path: "/forensics/pattern-spread-evidence.webp",
    title: "Pattern spread and evidence strength",
    width: 1536,
    height: 540,
    alt: "Aetheris dashboard: reports observed versus companies affected, and evidence grades of 14,045 inferred, 6,290 unverified and 1,983 verified",
  },
] as const;
export const researchProofDescription =
  "Aetheris research dashboard captures show eight persistent problem categories (up to 1,250 reports), an industry heatmap of seven patterns across six classified industries, pattern spread, and evidence grades (14,045 inferred, 6,290 unverified, 1,983 verified). Research observations, not unique clients, verified financial losses, or measured results. Sample sizes and reporting period are not shown.";
const esc = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const chart = (
  rows: readonly (readonly [string, number, ...string[]])[],
  max: number,
  unit: string,
  caption: string,
) =>
  `<table class="research-table"><caption>${caption}</caption><thead><tr><th scope="col">Category</th><th scope="col">${unit}</th></tr></thead><tbody>${rows
    .map(
      ([label, count, ...rest]) =>
        `<tr><th scope="row">${esc(label)}${rest[0] ? `<span class="research-stage">${rest[0]} check</span>` : ""}</th><td><div class="research-meter"><span aria-hidden="true" class="research-bar" style="--bar:${((count / max) * 100).toFixed(2)}%"></span><strong>${count.toLocaleString("en-US")}</strong></div></td></tr>`,
    )
    .join("")}</tbody></table>`;
const heatmap = `<div class="research-heat-scroll" tabindex="0" role="region" aria-label="Industry pattern heatmap, scroll horizontally on small screens"><table class="research-heat"><caption>Percentage with each pattern in the classified industry in this capture</caption><thead><tr><th scope="col">Industry</th>${heatmapColumns.map((label) => `<th scope="col">${esc(label)}</th>`).join("")}</tr></thead><tbody>${industryHeatmap.map(([industry, values]) => `<tr><th scope="row">${esc(industry)}</th>${values.map((value) => `<td style="--heat:${value.toFixed(1)}%"><span>${value.toFixed(1)}%</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const image = (media: (typeof researchProofMedia)[number]) =>
  `<a class="research-source-image" href="${media.path}" target="_blank" rel="noopener"><img src="${media.path}" width="${media.width}" height="${media.height}" loading="lazy" decoding="async" alt="${media.alt}"></a>`;
export const researchProofSection = `<section class="wrap scene research-proof" id="research-proof" aria-labelledby="research-proof-heading">
  <div class="tag">Evidence from our research</div>
  <h2 id="research-proof-heading">Different businesses. <em>Recurring problems.</em></h2>
  <p>Our research dashboard tracks patterns across business reports. It shows where businesses may lose visibility, trust or inquiries before they reach a sale.</p>
  <div class="research-summary glass">
    <div><strong>1,250</strong><span>Reports flagged for content depth and clarity gaps</span></div>
    <div><strong>1,210</strong><span>Reports flagged for missing proof and social validation</span></div>
    <div><strong>1,983</strong><span>Evidence records graded verified across recurring findings</span></div>
  </div>
  <div class="research-grid">
    <figure class="glass research-chart research-rank">
      <figcaption><h3>Most persistent patterns</h3><p>Report counts for the eight most persistent patterns in the supplied capture. The stage labels show where we would check first in the Money Leak Check.</p></figcaption>
      ${chart(recurringProblems, 1250, "Reports", "Reports containing each pattern")}
      <details class="research-capture"><summary>Inspect the original ranking</summary>${image(researchProofMedia[0])}</details>
    </figure>
    <figure class="glass research-chart research-grades">
      <figcaption><h3>Evidence strength</h3><p>Evidence grades accumulated across recurring findings. These counts are separate from report and company counts.</p></figcaption>
      ${chart(evidenceGrades, 14045, "Evidence grades", "Grades in the supplied capture")}
      <div class="research-grade-note"><strong>Verified is not the same as inferred.</strong><p>Inferred findings need confirmation. Unverified findings need evidence. A verified grade is not proof of a financial loss or of a successful client result.</p></div>
    </figure>
    <figure class="glass research-chart research-wide">
      <figcaption><h3>Industry pattern heatmap</h3><p>Which problems appear repeatedly within each classified industry. A higher percentage shows a more common pattern in that industry within this capture.</p></figcaption>
      ${heatmap}
      <p class="research-note">Industry sample sizes are not shown. A value of 100% describes the classified sample, not every company in that industry.</p>
      <details class="research-capture"><summary>Inspect the original heatmap</summary>${image(researchProofMedia[1])}</details>
    </figure>
    <figure class="glass research-chart research-wide research-spread">
      <figcaption><h3>Pattern spread</h3><p>The source chart compares companies affected with reports observed for each recurring pattern. Exact point values are not shown, so the original chart is displayed without estimating them.</p></figcaption>
      ${image(researchProofMedia[2])}
      <p class="research-note">Click the dashboard capture to view it at full resolution.</p>
    </figure>
  </div>
  <div class="research-method glass">
    <div><h3>What this evidence means</h3><p>These are observed research patterns, not client testimonials, verified losses or results from paid audits. One report can contain multiple problems. Evidence grades, report counts, and company counts measure different things. Each capture does not establish the total sample size, unique business count or reporting period.</p><p>We use the Money Leak Check to verify whether these issues apply to your business. We recommend AI only when it solves the problem and makes or saves money.</p></div>
    <div><h3>Earlier dashboard capture</h3><p>The earlier capture shows selected problem counts and separate industry company counts. These are not the denominators for the current heatmap.</p><details class="research-capture"><summary>View earlier industry coverage and source</summary>${chart(industryCoverage, 10, "Companies", "Visible industry categories in earlier capture")}<a href="${researchProofImage}" target="_blank" rel="noopener"><img src="${researchProofImage}" width="1536" height="950" loading="lazy" decoding="async" alt="Earlier Aetheris research dashboard capture of recurring problem report counts and companies classified by industry"></a></details><p class="research-note">Source: owner-provided Aetheris research dashboard captures. Capture dates and underlying sample details are not shown.</p></div>
  </div>
  <div class="actions research-actions"><a class="btn" href="/margin-leak-audit">Find your business leaks</a><a class="guideLink" href="/#money-leak-check">See the diagnostic method</a><a class="guideLink" href="/sample-audit">Read a fictional sample audit</a></div>
</section>`;

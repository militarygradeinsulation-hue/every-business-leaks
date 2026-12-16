// Transcribed from the supplied Aetheris research dashboard capture.
// Only problem categories whose labels were readable are transcribed.
// Report counts and classified company counts are different populations.
export const recurringProblems = [
  ["Proof and social validation gaps", 1195, "Chosen"],
  ["Missing or incomplete structured data", 1149, "Found"],
  ["No mid-funnel capture asset", 1144, "Chosen"],
  ["No visible response-time promise", 1083, "Chosen"],
  ["Search snippet and metadata gaps", 1031, "Found"],
  ["Buried or inconsistent contact paths", 899, "Chosen"],
] as const;
export const industryCoverage = [
  ["Construction & Home Services", 10],
  ["Architecture & Design", 5],
  ["Education", 3],
  ["Financial Services", 2],
  ["Technology & SaaS", 2],
  ["Real Estate & Property", 2],
] as const;
export const researchProofImage = "/forensics/research-proof-snapshot.webp";
export const researchProofDescription = "Selected recurring problems in an Aetheris research dashboard snapshot, with report counts and a separate view of classified companies by industry. The counts are research observations, not unique clients or measured financial results.";
const chart = (rows: readonly (readonly [string, number, ...string[]])[], max: number, unit: string, caption: string) =>
  `<table class="research-table"><caption>${caption}</caption><thead><tr><th scope="col">Category</th><th scope="col">${unit}</th></tr></thead><tbody>${rows.map(([label,count,...rest]) =>
    `<tr><th scope="row">${label.replaceAll("&","&amp;")}${rest[0] ? `<span class="research-stage">${rest[0]} check</span>` : ""}</th><td><div class="research-meter"><span aria-hidden="true" class="research-bar" style="--bar:${(count/max*100).toFixed(2)}%"></span><strong>${count.toLocaleString("en-US")}</strong></div></td></tr>`
  ).join("")}</tbody></table>`;
export const researchProofSection = `<section class="wrap scene research-proof" id="research-proof" aria-labelledby="research-proof-heading">
  <div class="tag">Evidence from our research</div>
  <h2 id="research-proof-heading">Different businesses. <em>Recurring problems.</em></h2>
  <p>Our research dashboard tracks patterns across business reports. It shows where businesses may lose visibility, trust or inquiries before they reach a sale.</p>
  <div class="research-summary glass">
    <div><strong>1,195</strong><span>Reports flagged for proof and social validation gaps</span></div>
    <div><strong>1,149</strong><span>Reports flagged for missing or incomplete structured data</span></div>
    <div><strong>899</strong><span>Reports flagged for buried or inconsistent contact paths</span></div>
  </div>
  <div class="research-grid">
    <figure class="glass research-chart">
      <figcaption><h3>Recurring problems</h3><p>Number of reports containing each selected pattern. The stage labels show where we would check first in the Money Leak Check.</p></figcaption>
      ${chart(recurringProblems,1400,"Reports","Selected readable problem categories")}
    </figure>
    <figure class="glass research-chart">
      <figcaption><h3>Industry coverage</h3><p>Number of companies classified in each visible industry category.</p></figcaption>
      ${chart(industryCoverage,10,"Companies","Visible industry categories")}
    </figure>
  </div>
  <div class="research-method glass">
    <div><h3>What this evidence means</h3><p>These are observed research patterns, not client testimonials, verified losses or results from paid audits. One report can contain multiple problems. The industry chart counts classified companies, not problem reports. The snapshot does not establish the total sample size, unique business count or reporting period.</p><p>We use the Money Leak Check to verify whether these issues apply to your business. We recommend AI only when it solves the problem and makes or saves money.</p></div>
    <div><h3>Inspect the source</h3><p>Six problem labels are readable in the capture. Other bars are visible but their labels are not clear, so we did not assign names to them.</p><details class="research-capture"><summary>View the original dashboard capture</summary><a href="${researchProofImage}" target="_blank" rel="noopener"><img src="${researchProofImage}" width="1536" height="950" loading="lazy" decoding="async" alt="Aetheris research dashboard capture of recurring problem report counts and companies classified by industry"></a><p class="research-note">Source: Aetheris research dashboard snapshot; capture date and underlying sample details not shown.</p></details></div>
  </div>
  <div class="actions research-actions"><a class="btn" href="/margin-leak-audit">Find your business leaks</a><a class="guideLink" href="/#money-leak-check">See the diagnostic method</a><a class="guideLink" href="/sample-audit">Read a fictional sample audit</a></div>
</section>`;

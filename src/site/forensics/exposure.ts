// Source: golden_report_archive, latest valid report per company with a priced low estimate, read 2026-12-25.
// 854 companies, reports 2026-06-24 to 2026-12-24. Low end: mean $676,028, median $302,242. Mean leak_count 11.4.
// These are model estimates, not confirmed losses. Keep the word "estimated" beside them.
export const scanned = { companies: 854, average: "$676,000", middle: "$302,000", leaks: 11 } as const;

// Illustrative examples, not client findings. Keep the "Example" labels until real findings are approved for publication.
export const exposures = [
  {
    area: "Website code",
    title: "Your form talks to strangers.",
    text: "A name. An email. A phone number. Sent to tools you never approved.",
    ask: "Who has them now?",
  },
  {
    area: "Page source",
    title: "Right-click. View source. Read what you forgot.",
    text: "A key. A note. A page you thought was hidden. No password needed.",
    ask: "How long has it been there?",
  },
  {
    area: "HubSpot and CRM",
    title: "Everyone has the keys.",
    text: "One wrong edit. One exported list. One login that still works for a person who left.",
    ask: "Would you know?",
  },
  {
    area: "Tracking",
    title: "Your report says you are winning.",
    text: "It counted the lead. The lead never reached you. You paid for it anyway.",
    ask: "What else is wrong in that report?",
  },
  {
    area: "Lead forms",
    title: "“Thank you. We got your request.”",
    text: "You did not. The customer waited. Nobody called.",
    ask: "Who did they call next?",
  },
  {
    area: "Public data",
    title: "Your weak spot is their sales pitch.",
    text: "A complaint with no answer. A job post that says too much. An old price list. All of it in public.",
    ask: "What do they tell your customers?",
  },
] as const;

// Public places a competitor can check. Prompts for the reader, not claims about a company.
export const blindSpots = [
  ["Job posts", "They name your software and your gaps."],
  ["Employee reviews", "Your staff may have said it first."],
  ["Ad libraries", "Competitors can study the ads you run."],
  ["Old pages and PDFs", "Old prices. Old names. Still online."],
  ["AI answers", "What does ChatGPT say about you?"],
  ["Business listings", "Is that still your phone number?"],
  ["Your email domain", "Can someone send mail as you?"],
  ["Public records", "Lawsuits. Liens. Permits. Anyone can look."],
] as const;

export const exposureSection = `<section id="exposure" class="wrap scene exposure" aria-labelledby="exposure-heading">
 <div class="tag">What we find</div>
 <h2 id="exposure-heading">Nobody has to hack you <em>to hurt you.</em></h2>
 <p>We start with what anyone can see. Your competitors can see it too. A data leak is any place where your business data gets out, goes wrong or gets lost.</p>
 <dl class="exposure-stats glass">
  <div><dt>Average estimated loss, per company, per year</dt><dd>${scanned.average}</dd></div>
  <div><dt>Average leaks found, per company</dt><dd>${scanned.leaks}</dd></div>
  <div><dt>Companies in these numbers</dt><dd>${scanned.companies}</dd></div>
 </dl>
 <p class="exposure-note">Low-end estimates from our Golden Reports, June to December 2026. Half of the companies were at about ${scanned.middle} or more. These are estimates, not confirmed losses.</p>
 <ol class="exposure-grid">${exposures
   .map(
     (e, i) =>
       `<li class="glass"><div class="exposure-id"><span>Example ${String(i + 1).padStart(3, "0")}</span><b>${e.area}</b></div><h3>${e.title}</h3><p>${e.text}</p><p class="exposure-ask">${e.ask}</p></li>`,
   )
   .join("")}</ol>
 <div class="blindspots"><h3>Bad reviews are not the only thing that can hurt you. <em>Where else have you not looked?</em></h3>
 <ul>${blindSpots.map(([place, line]) => `<li><strong>${place}</strong><span>${line}</span></li>`).join("")}</ul></div>
 <p class="only-forensics">If you want a consultant or a marketer, go to the other guy. <em>We only do forensics.</em></p>
 <div class="actions"><a class="btn" href="#audit">Find my data leak</a><a class="guideLink" href="#demo">See a published report</a></div>
</section>`;

// Source: golden_report_archive, latest valid report per company with a priced low estimate, read 2026-12-25.
// 854 companies, reports 2026-06-24 to 2026-12-24. Low end: mean $676,028, median $302,242. Mean leak_count 11.4.
// These are model estimates, not confirmed losses. Keep the word "estimated" beside them.
export const scanned = { companies: 854, average: "$676,000", middle: "$302,000", leaks: 11 } as const;

// Source: forensic_scans, created_at to completed_at, every completed scan, read 2026-12-25.
// 1,937 completed scans, June to December 2026. 1,884 (97.3%) finished in 120 seconds or less. Monthly medians since July: 51 to 65 seconds.
// The replay uses the stage times of one completed scan (2026-12-24, 62 seconds). The company is not named.
export const scanSpeed = { scans: "1,937", share: "97%", seconds: 62 } as const;
export const scanSteps = [
  [0, "Web address in", "That is all we need to start."],
  [4, "Website read", "We read what the public can see."],
  [16, "Evidence compared", "We look for facts that do not agree."],
  [58, "Findings written", "14 chapters, from first click to lost lead."],
  [62, "Golden Report done", "The leaks are ranked. Three have a dollar estimate."],
] as const;
const clock = (s: number) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
export const speedSection = `<section id="speed" class="wrap scene exposure speed" aria-labelledby="speed-heading">
 <div class="tag">The 2-minute scan</div>
 <h2 id="speed-heading">We find leaks <em>in 2 minutes or less.</em></h2>
 <p>Give us a web address. No password. No meeting. No access to your systems. If we can find it that fast, so can someone else.</p>
 <div class="scanbox glass" data-seconds="${scanSpeed.seconds}">
  <div class="scanclock"><span aria-hidden="true">${clock(scanSpeed.seconds)}</span><p>One real scan, December 24, 2026. The replay runs 8 times faster.</p><button type="button" class="btn outline" hidden>Replay the scan</button></div>
  <ol>${scanSteps.map(([t, name, text]) => `<li data-at="${t}" class="on"><time>${clock(t)}</time><div><strong>${name}</strong><span>${text}</span></div></li>`).join("")}</ol>
 </div>
 <p class="exposure-note">${scanSpeed.share} of ${scanSpeed.scans} completed scans finished in 2 minutes or less, June to December 2026. A scan finds possible leaks in public information. A paid audit proves them with your records.</p>
</section>`;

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

// The same rule applies: these are examples of what can happen, not claims about a visitor.
export const aiExposures = [
  {
    area: "AI chat",
    title: "It knows too much.",
    text: "Someone pasted a customer list. Someone pasted your prices. It saved them time.",
    ask: "Where did that data go?",
  },
  {
    area: "AI in your CRM",
    title: "It changes your records.",
    text: "You gave it access. It wrote over a good record with a bad one. It did not tell you.",
    ask: "Who checked its work?",
  },
  {
    area: "AI answers",
    title: "It sounds sure. It is wrong.",
    text: "Your team used the answer in a quote, an email, a decision. Nobody asked for the source.",
    ask: "How many times this month?",
  },
] as const;

const cards = (
  list: readonly { area: string; title: string; text: string; ask: string }[],
  first: number,
) =>
  list
    .map(
      (e, i) =>
        `<li class="glass"><div class="exposure-id"><span>Example ${String(i + first).padStart(3, "0")}</span><b>${e.area}</b></div><h3>${e.title}</h3><p>${e.text}</p><p class="exposure-ask">${e.ask}</p></li>`,
    )
    .join("");

export const aiSection = `<section id="ai-leaks" class="wrap scene exposure" aria-labelledby="ai-leaks-heading">
 <div class="tag">AI exposure</div>
 <h2 id="ai-leaks-heading">You pay for AI. <em>It may be leaking you.</em></h2>
 <p>If you use AI tools or subscriptions, there is a chance that they expose your company data, corrupt your records or give your team wrong information.</p>
 <ol class="exposure-grid">${cards(aiExposures, 7)}</ol>
 <div class="actions"><a class="btn" href="/ai-setup-audit">Check my AI setup</a><a class="guideLink" href="/learn/ai-data-leak">Can AI tools leak company data?</a></div>
</section>`;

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
 <ol class="exposure-grid">${cards(exposures, 1)}</ol>
 <div class="blindspots"><h3>Bad reviews are not the only thing that can hurt you. <em>Where else have you not looked?</em></h3>
 <ul>${blindSpots.map(([place, line]) => `<li><strong>${place}</strong><span>${line}</span></li>`).join("")}</ul></div>
 <p class="only-forensics">If you want a consultant or a marketer, go to the other guy. <em>We only do forensics.</em></p>
 <div class="actions"><a class="btn" href="#audit">Find my data leak</a><a class="guideLink" href="#demo">See a published report</a><a class="guideLink" href="/learn/business-data-leak">What is a business data leak?</a></div>
</section>`;

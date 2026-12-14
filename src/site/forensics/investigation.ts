import { demo } from "./content";

// One set of illustrative May records drives the case, its totals and the sample audit.
export const measures = {
  unbilled: "Unbilled work",
  cost: "Avoidable costs paid",
  bids: "Possible sales",
  time: "Owner time",
} as const;
type Measure = keyof typeof measures;
type RecordPair = readonly [string, string, string];
interface Finding {
  id: string;
  title: string;
  sources: readonly [RecordPair, RecordPair];
  question: string;
  choices: readonly [string, string];
  correct: 0 | 1;
  hint: string;
  category: Measure;
  amount: number;
  math: string;
  summary: string;
  action: string;
}
export const findings = [
  {
    id: "field-ticket",
    title: "Change order",
    sources: [
      [
        "Field ticket 2086",
        "6 extra hours",
        "The customer signed change order 17 at $125 per hour.",
      ],
      [
        "Invoice 2086",
        "$18,400",
        "Original contract $18,400. The final invoice lists no extras.",
      ],
    ],
    question: "What did the office miss?",
    choices: ["Six approved hours", "The original contract"],
    correct: 0,
    hint: "The contract and the invoice match. Check the signed field ticket.",
    category: "unbilled",
    amount: 6 * 125,
    math: "6 hours × $125",
    summary:
      "Billing missed the change order. The customer has yet to receive that charge.",
    action:
      "Match each signed change order to an invoice line before closing the job.",
  },
  {
    id: "bid-inbox",
    title: "Bid requests",
    sources: [
      [
        "Bid inbox",
        "16 requests",
        "Four requests had no reply by the bid deadline.",
      ],
      [
        "Estimating log",
        "12 quotes",
        "The team usually wins 20% of bids. The average job is $40,000.",
      ],
    ],
    question: "What can you estimate from these records?",
    choices: ["Profit on four lost jobs", "Potential contract value"],
    correct: 1,
    hint: "These requests never became signed contracts. We do not know the job costs.",
    category: "bids",
    amount: 4 * 40000 * 0.2,
    math: "4 requests × $40,000 × 20%",
    summary:
      "Four bids went unanswered. This estimate assumes the usual win rate and available crews. It excludes costs.",
    action:
      "Assign each bid to one estimator and a backup. Review unanswered bids every morning.",
  },
  {
    id: "licenses",
    title: "Software licenses",
    sources: [
      [
        "Software bill",
        "24 licenses",
        "The company pays $85 per license each month.",
      ],
      [
        "Access log",
        "16 active users",
        "Eight former employees still have paid licenses.",
      ],
    ],
    question: "How many licenses need a review?",
    choices: ["8 licenses", "16 licenses"],
    correct: 0,
    hint: "Subtract active users from the number of paid licenses.",
    category: "cost",
    amount: 8 * 85,
    math: "8 licenses × $85",
    summary:
      "The company paid $680 for eight idle licenses this month. This paid cost counts in the fictional example. Check the renewal terms before estimating future savings.",
    action: "Remove former staff from paid plans and confirm the next bill.",
  },
  {
    id: "dispatch",
    title: "Crew dispatch",
    sources: [
      [
        "Dispatch log",
        "Wrong job site",
        "Two technicians drove to the old address. The office had the new one.",
      ],
      [
        "Timecards",
        "3 hours each",
        "The extra trip cost three hours per technician at $50 per hour.",
      ],
    ],
    question: "How much crew time did the detour use?",
    choices: ["3 labor hours", "6 labor hours"],
    correct: 1,
    hint: "Both technicians made the extra trip. Count the time on both cards.",
    category: "cost",
    amount: 2 * 3 * 50,
    math: "2 people × 3 hours × $50",
    summary:
      "The crew spent six paid hours on the extra trip. The $300 paid labor cost counts in the fictional example. The office changed the address in only one system.",
    action:
      "Use one dispatch record. Have the crew confirm address changes before leaving.",
  },
  {
    id: "office-log",
    title: "Office records",
    sources: [
      [
        "Service log",
        "180 work orders",
        "Dispatch entered each order in the job system.",
      ],
      [
        "Office time study",
        "8 minutes each",
        "A clerk entered each order again for billing. Labor costs $40 per hour.",
      ],
    ],
    question: "How long did the second entry take this month?",
    choices: ["24 hours", "8 hours"],
    correct: 0,
    hint: "Multiply 180 orders by eight minutes. Divide by 60 for hours.",
    category: "cost",
    amount: ((180 * 8) / 60) * 40,
    math: "180 × 8 minutes ÷ 60 × $40",
    summary:
      "The office spent 24 paid hours entering the same information twice. The $960 paid labor cost counts in the fictional example. That time could go to other work.",
    action:
      "Import the original work order into billing. Check the first ten for errors.",
  },
  {
    id: "approvals",
    title: "Owner approvals",
    sources: [
      [
        "Purchase log",
        "30 orders",
        "Each routine purchase under $500 waited for the owner.",
      ],
      [
        "Owner calendar",
        "20 minutes each",
        "The owner spent 20 minutes reviewing and releasing each order.",
      ],
    ],
    question: "What do these records establish?",
    choices: ["A cash loss of $15,000", "10 hours of owner time"],
    correct: 1,
    hint: "The purchase amounts are spending limits. Use the calendar to measure the work.",
    category: "time",
    amount: (30 * 20) / 60,
    math: "30 approvals × 20 minutes ÷ 60",
    summary:
      "Routine approvals took ten hours of the owner’s month. The records give no cash value for that time.",
    action:
      "Set a purchase limit for project managers and review exceptions each week.",
  },
] as const satisfies readonly Finding[];

const number = (n: number) => String(n).padStart(2, "0");
const labels = Object.keys(measures) as Measure[];
export const fmt = (key: Measure, n: number) =>
  key === "time" ? n + " h" : "$" + n.toLocaleString("en-US");
const total = (key: Measure) =>
  findings.reduce((sum, f) => sum + (f.category === key ? f.amount : 0), 0);
const checks =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>';
const file = '<svg aria-hidden="true"><use href="#file"/></svg>';
const arrow =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
export const caseIntro =
  "Ridgeway Mechanical is a fictional contractor with $12 million in annual sales.";
export const caseHeading = "Ridgeway Mechanical";
const reportTotal = demo.findings.reduce((sum, f) => sum + f.impact, 0);
const published = `<section id="demo" aria-labelledby="published-title">
 <div class="published-intro">
  <h3 id="published-title">${demo.company}</h3>
  <p>Open six files from the <a href="${demo.report}" target="_blank" rel="noopener">published Golden Report</a>. Its estimates use public information and assumptions. Only company records can confirm actual losses.</p>
 </div>
 <div class="demogrid">
  <div class="clues">${demo.findings
    .map(
      (f, i) => `
   <details class="clue glass" data-impact="${f.impact}">
    <summary><span class="cluefile">File ${number(i + 1)}</span>${f.file}</summary>
    <div class="cluebody"><p class="cluerecord">${f.record}</p>
     <p>${f.finding}</p><p class="cluemath">Report estimate<br><strong>${f.range}</strong></p>
    </div>
   </details>`,
    )
    .join("")}</div>
  <aside class="demototal glass">
   <div class="tag">Annual estimate</div>
   <output class="demosum" data-total="${reportTotal}" aria-live="off">$0</output>
   <div class="demometer"><i></i></div>
   <p class="democount" role="status"><span>0</span> of ${demo.findings.length} files opened</p>
   <p class="demonote">Sum of the low estimates for the files you opened. The risks can overlap.</p>
   <div class="demoend" hidden><p>The full report estimates ${demo.reportTotal} across 12 risks. What would your own records show?</p>
   <a class="btn" href="#contact" data-topic="Free Leak Scan">Request a free scan</a></div>
  </aside>
 </div>
</section>`;
export const investigation = `
<section id="investigation" class="wrap scene casework" aria-labelledby="case-title">
 <div class="case-intro">
  <div><div class="tag">Interactive investigation</div><h2 id="case-title">Can you spot <em>the leaks?</em></h2></div>
  <div class="case-switch" role="group" aria-label="Choose an investigation">
   <a href="#investigation" aria-controls="practice" aria-current="true">Practice case</a>
   <a href="#demo" aria-controls="demo">Published report</a>
  </div>
 </div>
 ${published}
 <div id="practice">
 <p class="practice-copy">${caseIntro} Compare its May records. Find six gaps and see how to fix each one.</p>
 <div class="case-console glass" id="case-console" hidden>
  <div class="case-bar">
   <div><strong>${caseHeading}</strong><small>May records · Fictional example</small></div>
   <div class="case-progress"><span id="case-count">0 of ${findings.length} found</span><div aria-hidden="true">${findings.map(() => "<i></i>").join("")}</div></div>
   <button type="button" id="case-restart" aria-label="Restart investigation" title="Restart investigation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg></button>
  </div>
  <div class="case-desk">
   <div class="case-index" role="group" aria-label="Choose a record">${findings
     .map(
       (f, i) => `
    <button type="button" data-record="${f.id}" aria-controls="${f.id}" aria-pressed="${i === 0}"><span>${number(i + 1)}</span>${f.title}${checks}</button>`,
     )
     .join("")}
   </div>
   <label class="case-select">Record<select id="case-select"><option value="" disabled hidden>Review another record</option>${findings.map((f, i) => `<option value="${f.id}">${number(i + 1)} · ${f.title}</option>`).join("")}</select></label>
   <div class="case-panes">
   ${findings
     .map(
       (f, i) => `
    <article class="case-pane" id="${f.id}" data-amount="${f.amount}" data-measure="${f.category}" aria-label="${f.title}" tabindex="-1" ${i ? "hidden" : ""}>
     <div class="evidence-pair">${f.sources
       .map(
         ([label, value, line]) => `
      <div class="evidence"><div>${file}${label}</div><strong>${value}</strong><p>${line}</p></div>`,
       )
       .join("")}</div>
     <div class="case-task">
      <h3>${f.question}</h3>
      <div class="case-answers">${f.choices.map((option, j) => `<button type="button" data-answer="${j === f.correct}">${option}</button>`).join("")}</div>
      <div class="case-help"><span role="status"></span><button type="button" data-reveal>Show finding</button></div>
      <template>${f.hint}</template>
     </div>
     <div class="case-finding" tabindex="-1" hidden>
      <div><span>${measures[f.category]}</span><b>${f.math} = ${fmt(f.category, f.amount)}</b></div>
      <p>${f.summary}</p><p><strong>First fix</strong> ${f.action}</p>
      <button type="button" class="btn" data-next><span>Next record</span>${arrow}</button>
     </div>
    </article>`,
     )
     .join("")}
    <div id="case-done" hidden tabindex="-1"><div class="tag">Investigation complete</div>
      <h3>Six gaps in one month.</h3>
      <p>The first call goes to billing. There are six approved hours ready to invoice. Review the costs and owner time separately. The unanswered bids were potential work.</p>
      <a class="btn" href="#reports">See the sample audit ${arrow}</a>
      <a class="guideLink" href="#contact">Discuss my business</a>
    </div>
   </div>
  </div>
  <div class="case-values" aria-label="May findings by category">${labels.map((k) => `<div><span>${measures[k]}</span><b data-total="${k}">${fmt(k, 0)}</b></div>`).join("")}</div>
  <div id="case-live" class="sr" role="status" aria-live="polite"></div>
 </div>
 <noscript><p><a class="guideLink" href="#sample-sheet">Review all six findings in the sample audit</a></p></noscript>
 <div class="case-foot"><p>All figures cover May. Only verified unbilled work and avoidable costs already paid count toward the guarantee. Possible sales and owner time do not count. No sign up required.</p><a class="guideLink" href="#reports">See all findings ${arrow}</a></div>
 </div>
</section>`;

// This is also the print master for the downloadable example. No customer data.
export const sampleSheet = `<article id="sample-sheet" aria-label="Sample Margin Leak Audit">
 <div class="sheet-brand">AETHERIS TECHNOLOGY <span>BUSINESS FORENSICS</span></div>
 <div class="sheet-label">Illustrative audit · Fictional records · May</div>
 <h3>${caseHeading}</h3>
 <p>Monthly review for a fictional $12 million contractor. These figures illustrate the method. They do not represent a client result or a forecast of savings.</p>
 <div class="sheet-values">${labels.map((k) => `<div>${measures[k]}<b>${fmt(k, total(k))}</b></div>`).join("")}</div>
 <p class="sheet-counts"><strong>Counts toward the guarantee:</strong> unbilled work and avoidable costs already paid. Possible sales and owner time are shown for context only. In the fictional May records, $750 in unbilled work and $1,940 in paid costs ($680 idle licenses, $300 dispatch labor and $960 duplicate entry) qualify: $2,690 for May. This is not an annual total. Verify the annual amount from records before applying the refund threshold. Do not count future savings or the same cost twice.</p>
 <h4>Evidence and first actions</h4>
 <ol>${findings.map((f, i) => `<li><b>${number(i + 1)} &nbsp; ${f.title}</b><strong>${f.math} = ${fmt(f.category, f.amount)}</strong><p>${f.summary} ${f.action}</p></li>`).join("")}</ol>
 <h4>90 day plan</h4>
 <p><strong>Days 1 to 30.</strong> Billing checks ticket 2086 and sends the missing charge. Operations reviews licenses and assigns a backup estimator.</p>
 <p><strong>Days 31 to 60.</strong> Dispatch tests one address list. Billing imports ten orders. The owner delegates routine purchases within a written limit.</p>
 <p><strong>Days 61 to 90.</strong> Compare invoices, payments, labor hours and response times with May. Report cash received separately from avoided costs and open bids.</p>
 <div class="sheet-brand">businessforensics.tech <span>Sample audit · 1 of 1</span></div>
</article>`;

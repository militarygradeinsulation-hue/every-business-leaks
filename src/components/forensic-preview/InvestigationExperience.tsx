import { useMemo, useState, type FormEvent } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck,
  BarChart3, Check, ChevronRight, CircleAlert, CircleHelp,
  FileSearch, Fingerprint, Layers3, LockKeyhole, Radar, ScanSearch,
  Search, ShieldAlert, ShieldCheck, Sparkles, Workflow
} from "lucide-react";
import {
  archiveQuality, estimateOpportunity, hypotheses, normalisePublicWebsite,
  stages, type EvidenceStatus, type OpportunityInputs
} from "@/lib/forensic-preview";

const dollars = (value: number) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
}).format(value);
const number = (value: number, maxDigits = 1) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: maxDigits }).format(value);

const statusName: Record<EvidenceStatus, string> = {
  observed: "Observed in archive",
  inferred: "Needs verification",
  unknown: "Not evaluated",
  disproved: "Disproved",
};

const initialInputs: OpportunityInputs = {
  monthlyVisits: 2000,
  currentInquiryPct: 2.5,
  improvedInquiryPct: 3.5,
  winPct: 20,
  contributionPerWin: 1500,
};

type Playbook = "plan" | "follow-up" | "brief";

function StatusTag({ status }: { status: EvidenceStatus }) {
  return <span className={"fi-status fi-status-" + status}>
    <span className="fi-status-dot" aria-hidden="true" />{statusName[status]}
  </span>;
}
function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="fi-eyebrow"><span className="fi-eyebrow-rule" />{children}</span>;
}
function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return <div className="fi-section-intro">
    <Eyebrow>{eyebrow}</Eyebrow>
    <h2>{title}</h2>
    <p>{copy}</p>
  </div>;
}
function NumberField({
  label, value, onChange, min = 0, max = 10000000, step = 1, suffix = ""
}: {
  label: string; value: number; onChange: (value: number) => void;
  min?: number; max?: number; step?: number; suffix?: string;
}) {
  return <label className="fi-field">
    <span>{label}</span>
    <span className="fi-field-entry">
      <input aria-label={label} type="number" inputMode="decimal" min={min} max={max}
        step={step} value={value} onChange={event => {
          const next = Number(event.target.value);
          if (Number.isFinite(next)) onChange(Math.max(min, Math.min(max, next)));
        }} />
      {suffix && <small>{suffix}</small>}
    </span>
  </label>;
}
function EvidenceBoard() {
  const [active, setActive] = useState(stages[1].id);
  const selected = stages.find(s => s.id === active) ?? stages[1];
  return <section className="fi-section fi-section-journey" id="xray">
    <SectionHeading eyebrow="02 / Operational intelligence" title="Follow the work. Find the friction."
      copy="A journey map turns scattered observations into connected questions. Select a stage to inspect the evidence and the next test." />
    <div className="fi-journey-layout">
      <div className="fi-path" role="group" aria-label="Business journey stages">
        {stages.map((stage, i) => <button type="button" key={stage.id}
          className={"fi-path-stop" + (active === stage.id ? " fi-selected" : "")}
          aria-pressed={active === stage.id} onClick={() => setActive(stage.id)}>
          <span className="fi-path-number">{String(i + 1).padStart(2, "0")}</span>
          <span className="fi-path-label">
            <strong>{stage.name}</strong>
            <small>{stage.count ? stage.count + " investigation signals" : "Internal data needed"}</small>
          </span>
          <span className={"fi-path-pip fi-" + stage.status} aria-hidden="true" />
          <ChevronRight size={17} aria-hidden="true" />
        </button>)}
      </div>
      <article className="fi-inspector">
        <div className="fi-inspector-top">
          <span><Radar size={17} /> SELECTED INVESTIGATION</span>
          <StatusTag status={selected.status} />
        </div>
        <div className="fi-inspector-title">
          <span className="fi-number-large">{String(stages.indexOf(selected) + 1).padStart(2, "0")}</span>
          <h3>{selected.name}</h3>
        </div>
        <p className="fi-inspector-summary">{selected.summary}</p>
        <div className="fi-rule-line" />
        <div className="fi-inspector-row"><small>KEY QUESTION</small><strong>{selected.question}</strong></div>
        <div className="fi-inspector-row"><small>NEXT VERIFICATION</small><p>{selected.nextTest}</p></div>
        <div className="fi-source-line">SOURCE: {selected.sources.join(" · ")}</div>
      </article>
    </div>
    <p className="fi-footnote">The stage counts are from a historical archive, not a live customer investigation. A missing result does not mean a healthy process.</p>
  </section>;
}
function HypothesisBoard() {
  const [active, setActive] = useState(hypotheses[0].id);
  const selected = hypotheses.find(h => h.id === active) ?? hypotheses[0];
  return <section className="fi-section fi-section-triangulation" id="triangulation">
    <SectionHeading eyebrow="03 / Missing information triangulation" title="What the evidence does not show matters."
      copy="Aetheris should investigate gaps, not fill them with invented certainty. Every theory needs supporting clues, an alternative explanation, and a test." />
    <div className="fi-triangulation-grid">
      <div className="fi-theory-list">
        {hypotheses.map((item, i) => <button key={item.id} type="button"
          aria-pressed={active === item.id}
          onClick={() => setActive(item.id)}
          className={"fi-theory-button" + (active === item.id ? " fi-theory-active" : "")}>
          <small>HYPOTHESIS {String(i + 1).padStart(2, "0")}</small>
          <strong>{item.title}</strong>
          <span>Open investigation <ArrowUpRight size={16} /></span>
        </button>)}
      </div>
      <div className="fi-theory-detail">
        <div className="fi-warning-row"><CircleHelp size={17}/><span>TENTATIVE THEORY · 0 INDEPENDENT SOURCE FAMILIES</span></div>
        <h3>{selected.theory}</h3>
        <div className="fi-theory-detail-grid">
          <div>
            <small className="fi-detail-label">CLUES IN ARCHIVE</small>
            <ul>{selected.evidence.map(clue => <li key={clue}>{clue}</li>)}</ul>
          </div>
          <div>
            <small className="fi-detail-label">ALTERNATIVE EXPLANATION</small>
            <p>{selected.alternative}</p>
          </div>
          <div>
            <small className="fi-detail-label">MISSING INFORMATION</small>
            <p>{selected.missing}</p>
          </div>
          <div>
            <small className="fi-detail-label">WHAT WOULD DISPROVE IT</small>
            <p>{selected.wouldDisprove}</p>
          </div>
        </div>
        <div className="fi-test-action"><ShieldCheck size={20}/><div><small>THE NEXT REAL-WORLD TEST</small><strong>{selected.test}</strong></div></div>
      </div>
    </div>
  </section>;
}
function ReportIntegrity() {
  const blocking = [
    "Three priced leak entries lack complete evidence links.",
    "Three chapter figures conflict with canonical chapter values.",
    "Twelve ledger entries are priced, but only three are described as sufficiently evidenced for financial estimates.",
  ];
  return <section className="fi-section fi-quality-section" id="evidence">
    <SectionHeading eyebrow="04 / Report integrity" title="Evidence before estimates."
      copy="The historical archive reveals exactly why a publish gate matters. A big dollar figure is meaningless when its supporting calculation cannot be checked." />
    <div className="fi-quality-grid">
      <div className="fi-quality-left">
        <div className="fi-quality-flag"><ShieldAlert size={22}/><div><strong>HOLD FOR REVIEW</strong><span>Historical archive, not a validated client deliverable</span></div></div>
        <div className="fi-quality-money"><small>ARCHIVED ANNUAL REVENUE LOSS CLAIM</small><strong>{archiveQuality.financialRange}</strong><span>UNVERIFIED. Not established business loss.</span></div>
        <div className="fi-quality-counts">
          <div><strong>{archiveQuality.findings}</strong><span>Findings</span></div>
          <div><strong>{archiveQuality.verified}</strong><span>Marked verified</span></div>
          <div><strong>{archiveQuality.inferredOrUnverified}</strong><span>Unverified or inferred</span></div>
        </div>
      </div>
      <div className="fi-quality-right">
        <span className="fi-mini-head">PUBLISH GATE / OPEN VIOLATIONS</span>
        {blocking.map((item, i) => <div className="fi-blocker" key={item}>
          <span>0{i + 1}</span><CircleAlert size={18} aria-hidden="true"/><p>{item}</p>
        </div>)}
        <div className="fi-publish-rule"><LockKeyhole size={17}/><span>Financial claims remain excluded from validated outputs until every dependency is reconciled.</span></div>
        <p className="fi-source-line">{archiveQuality.source}</p>
      </div>
    </div>
  </section>;
}
function OpportunityCalculator() {
  const [inputs, setInputs] = useState<OpportunityInputs>(initialInputs);
  const result = useMemo(() => estimateOpportunity(inputs), [inputs]);
  const change = (key: keyof OpportunityInputs) => (value: number) =>
    setInputs(current => ({ ...current, [key]: value }));
  return <section className="fi-section" id="model">
    <SectionHeading eyebrow="05 / Economic scenario" title="Replace guesses with adjustable inputs."
      copy="This is not a prediction or a detected loss. It is a scenario based only on the numbers entered below." />
    <div className="fi-model-layout">
      <div className="fi-model-fields">
        <div className="fi-form-heading"><BarChart3 size={18}/><strong>Scenario assumptions</strong><span>Editable demo inputs</span></div>
        <div className="fi-form-grid">
          <NumberField label="Website visits each month" value={inputs.monthlyVisits} max={10000000} onChange={change("monthlyVisits")} />
          <NumberField label="Current inquiry rate" value={inputs.currentInquiryPct} max={100} step={0.1} suffix="%" onChange={change("currentInquiryPct")} />
          <NumberField label="Improved inquiry rate" value={inputs.improvedInquiryPct} max={100} step={0.1} suffix="%" onChange={change("improvedInquiryPct")} />
          <NumberField label="Close rate on added inquiries" value={inputs.winPct} max={100} step={0.1} suffix="%" onChange={change("winPct")} />
          <NumberField label="Contribution per new win" value={inputs.contributionPerWin} max={10000000} suffix="USD" onChange={change("contributionPerWin")} />
        </div>
        <button className="fi-reset" onClick={() => setInputs(initialInputs)} type="button">Reset demonstration inputs</button>
      </div>
      <div className="fi-model-result" aria-live="polite">
        <span className="fi-mini-head">POTENTIAL ANNUAL ADDITIONAL CONTRIBUTION</span>
        <strong>{dollars(result.annualContribution)}</strong>
        <p>Only if the assumed improvement happens and added deals deliver the contribution entered.</p>
        <div className="fi-result-breakdown">
          <div><span>Additional inquiries / month</span><b>{number(result.extraInquiries)}</b></div>
          <div><span>Additional wins / month</span><b>{number(result.additionalWins, 2)}</b></div>
          <div><span>Input source</span><b>Visitor-entered</b></div>
        </div>
        <div className="fi-result-note"><CircleAlert size={16}/> This never adds speculative amounts to the verified financial ledger.</div>
      </div>
    </div>
  </section>;
}
function AskReport() {
  const [selected, setSelected] = useState<Playbook>("plan");
  const stage = stages[1];
  const playbooks: Record<Playbook, { label: string; heading: string; steps: string[] }> = {
    plan: {
      label: "Create a 30 / 60 / 90 plan", heading: "90-day investigation plan",
      steps: [
        "Day 1–30: Verify the actual inquiry journey on iOS and desktop. Record every form, handoff, and completion.",
        "Day 31–60: Select one confirmed friction point. Assign an owner and test a simpler conversion path.",
        "Day 61–90: Compare inquiry completion and qualified outcomes with a documented baseline.",
      ],
    },
    "follow-up": {
      label: "Draft a sales follow-up", heading: "Follow-up built around a confirmed next step",
      steps: [
        "Subject: One question about your request",
        "I reviewed the inquiry path. I want to confirm what happened after you reached out.",
        "Who owns the next step? What is the expected response time? When can we confirm the outcome?",
      ],
    },
    brief: {
      label: "Build an operational brief", heading: "Website visit · verification brief",
      steps: [
        "Question: " + stage.question,
        "Test: " + stage.nextTest,
        "Measure: completed qualified inquiries, error rate, and time to first useful response.",
      ],
    },
  };
  const active = playbooks[selected];
  return <section className="fi-section fi-ask-section" id="ask">
    <SectionHeading eyebrow="06 / Ask this report" title="A finding is only useful if you can act on it."
      copy="Turn evidence into a practical next step. This preview contains deterministic sample playbooks, not live AI generation or CRM execution." />
    <div className="fi-ask-layout">
      <div className="fi-ask-prompt">
        <span className="fi-mini-head">SELECT AN ACTION</span>
        {(Object.keys(playbooks) as Playbook[]).map(key => <button
          type="button" key={key} aria-pressed={selected === key}
          className={"fi-prompt" + (selected === key ? " fi-prompt-active" : "")}
          onClick={() => setSelected(key)}>
          <Sparkles size={17}/><span>{playbooks[key].label}</span><ArrowUpRight size={16}/>
        </button>)}
        <p className="fi-footnote">The eventual live tool should attach source IDs, ask for missing inputs, and request approval before making changes.</p>
      </div>
      <article className="fi-ask-output" aria-live="polite">
        <div className="fi-output-header"><span><Fingerprint size={18}/> AETHERIS / EXAMPLE OUTPUT</span><span className="fi-output-demo">DEMO</span></div>
        <h3>{active.heading}</h3>
        <ol>{active.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <p><ShieldCheck size={16}/> Anchored to the selected demonstration finding. Requires client confirmation.</p>
      </article>
    </div>
  </section>;
}
function PricingPreview() {
  const offers = [
    { price: "Free", name: "Investigate first", desc: "Explore an evidence-led example before any meeting.", points: ["Preliminary example", "Source and confidence labels", "Sample action plan"] },
    { price: "$100", name: "Full Golden Report", desc: "A company report with available evidence and recommended actions.", points: ["Detailed findings", "Source-linked evidence", "Prioritized recommendations"] },
    { price: "$200", name: "Report + Command Center", desc: "Connect findings to an operational action workspace.", points: ["Report included", "Track responsible owners", "Review progress"] },
    { price: "$300", name: "Command Center", desc: "An operational workspace for follow-ups, work, and measurable changes.", points: ["Workflow dashboard", "Action tracking", "Customer-controlled data"] },
  ];
  return <section className="fi-section fi-pricing" id="offers">
    <SectionHeading eyebrow="07 / Clear next steps" title="Start with the evidence. Choose the depth."
      copy="These are draft offer amounts supplied for review. Payment and delivery are not active in this preview." />
    <div className="fi-pricing-grid">
      {offers.map((offer, i) => <article className={"fi-offer" + (i === 2 ? " fi-offer-featured" : "")} key={offer.name}>
        <span className="fi-mini-head">{i === 2 ? "DRAFT BUNDLE" : "DRAFT OFFER"}</span>
        <div className="fi-offer-price">{offer.price}</div>
        <h3>{offer.name}</h3>
        <p>{offer.desc}</p>
        <ul>{offer.points.map(point => <li key={point}><Check size={15}/>{point}</li>)}</ul>
        <a href="#ask" className="fi-offer-link">See what you can do <ArrowUpRight size={16}/></a>
      </article>)}
    </div>
  </section>;
}

export function InvestigationExperience() {
  const [website, setWebsite] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const handleWebsite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = normalisePublicWebsite(website);
    if (!url) {
      setError(true);
      setNotice("Enter a public website address such as example.com.");
      return;
    }
    setError(false);
    setNotice(url + " is ready for a future live scan. No request was sent. The investigation below is a clearly labeled sample.");
    document.getElementById("xray")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return <div className="fi-preview">
    <div className="fi-demo-ribbon"><ShieldAlert size={14}/><span>ISOLATED DESIGN PREVIEW</span><span>Sample investigation data · No live scan · No payments</span></div>
    <header className="fi-header">
      <a className="fi-brand" href="#top" aria-label="Aetheris investigation home">
        <span className="fi-brand-glyph"><ScanSearch size={23}/></span>
        <span>AETHERIS <small>BUSINESS FORENSICS</small></span>
      </a>
      <nav aria-label="Investigation sections">
        <a href="#xray">Business X-Ray</a>
        <a href="#triangulation">Triangulation</a>
        <a href="#evidence">Evidence</a>
        <a href="#model">ROI model</a>
      </nav>
      <a className="fi-header-cta" href="#ask">Ask This Report <ArrowUpRight size={16}/></a>
    </header>
    <main id="top">
      <section className="fi-hero">
        <div className="fi-hero-orbit" aria-hidden="true"><span className="fi-orbit-one"/><span className="fi-orbit-two"/><span className="fi-orbit-three"/><span className="fi-orbit-core"><Radar size={56}/></span></div>
        <div className="fi-hero-content">
          <Eyebrow>Business friction. Human context. Verifiable answers.</Eyebrow>
          <h1>Every business leaks.<br/><em>The question is where.</em></h1>
          <p>Find the friction in the work, the decisions, and the handoffs. Follow the evidence. Test what is missing. Fix what actually matters.</p>
          <form className="fi-search" onSubmit={handleWebsite} noValidate>
            <Search size={20} aria-hidden="true"/>
            <input type="url" inputMode="url" value={website} aria-label="Company website" aria-invalid={error} onChange={event => setWebsite(event.target.value)}
              placeholder="Enter a company website" autoComplete="url"/>
            <button type="submit">Explore investigation <ArrowRight size={18}/></button>
          </form>
          {notice && <p className={"fi-search-notice" + (error ? " fi-search-error" : "")} role="status">{notice}</p>}
          <div className="fi-hero-links"><a href="#xray"><Activity size={16}/> Explore the sample X-Ray <ArrowDownRight size={16}/></a><a href="#evidence"><FileSearch size={16}/> See the evidence standards <ArrowDownRight size={16}/></a></div>
        </div>
        <div className="fi-hero-bottom"><div><span className="fi-signal-dot"/> ORIGINAL DATA, NOT GENERATED CERTAINTY</div><div>01 / 07 <span className="fi-bottom-line"/></div></div>
      </section>
      <div className="fi-statstrip" aria-label="Investigation approach">
        <div><Layers3 size={19}/><strong>Evidence</strong><span>Trace every claim</span></div>
        <div><Workflow size={19}/><strong>Connections</strong><span>Map the handoffs</span></div>
        <div><Radar size={19}/><strong>Unknowns</strong><span>Test every theory</span></div>
        <div><BadgeCheck size={19}/><strong>Actions</strong><span>Measure the outcome</span></div>
      </div>
      <section className="fi-intro fi-section">
        <Eyebrow>01 / The Aetheris approach</Eyebrow>
        <div className="fi-intro-grid"><h2>We don't start with a solution.<br/><em>We find the cause.</em></h2>
        <div><p>Most dashboards show activity. Aetheris follows the chain from a signal to its possible cause, the missing evidence, and a real-world verification test.</p><p>That difference changes a static report into a working investigation.</p></div></div>
      </section>
      <EvidenceBoard/>
      <HypothesisBoard/>
      <ReportIntegrity/>
      <OpportunityCalculator/>
      <AskReport/>
      <PricingPreview/>
      <section className="fi-closing"><Eyebrow>Stop guessing. Start knowing.</Eyebrow><h2>The answer is in the connections.</h2><p>One clear path from what we can see to what your company can prove.</p><a href="#top" className="fi-last-cta">Explore the investigation <ArrowUpRight size={18}/></a></section>
    </main>
    <footer className="fi-footer"><span>AETHERIS TECHNOLOGY <small>© 2026 · BRANCH PREVIEW ONLY</small></span><p>Archive-derived clues are not validated findings. No visitor data is collected in this local demo.</p><a href="/original">View the original website <ArrowUpRight size={15}/></a></footer>
  </div>;
}

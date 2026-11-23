import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronRight, CircleHelp, ClipboardList, FileSearch, Info, ScanSearch, ShieldAlert, Sparkles, Workflow } from "lucide-react";
import { archiveQuality, estimateOpportunity, hypotheses, stages, type EvidenceStatus, type OpportunityInputs } from "@/lib/forensic-preview";

type Lens = "journey" | "missing" | "actions" | "economics";
type Prompt = "plan" | "sales" | "operations";

const labels: Record<EvidenceStatus, string> = {
  observed: "Observed in archive",
  inferred: "Needs verification",
  unknown: "No internal data",
  disproved: "Disproved",
};

const prompts: Record<Prompt, { label: string; title: string; steps: string[] }> = {
  plan: {
    label: "90-day action plan",
    title: "An investigation plan, not a generic checklist",
    steps: [
      "Days 1–30: Test the actual inquiry path on desktop and mobile. Record the result and the source.",
      "Days 31–60: Confirm one cause with the team. Assign an owner and test one change.",
      "Days 61–90: Compare qualified inquiries and outcomes to the starting baseline.",
    ],
  },
  sales: {
    label: "Sales follow-up",
    title: "A follow-up based on a real handoff",
    steps: [
      "Confirm when the customer made the inquiry and who received it.",
      "Ask what the customer needs next and who owns that response.",
      "Set a clear reply deadline. Review the result before another follow-up.",
    ],
  },
  operations: {
    label: "Team assignment",
    title: "Assign the work before another handoff is lost",
    steps: [
      "Name the part of the process that needs a test.",
      "Give one owner the task, due date, and check method.",
      "Log the result. Keep the finding open if the evidence is not enough.",
    ],
  },
};

/** Noninvasive homepage enhancement. Never runs a scan or writes customer data. */
export function HomepageForensicTools() {
  const [lens, setLens] = useState<Lens>("journey");
  const [stageId, setStageId] = useState(stages[1].id);
  const [hypothesisId, setHypothesisId] = useState(hypotheses[0].id);
  const [prompt, setPrompt] = useState<Prompt>("plan");
  const [inputs, setInputs] = useState<OpportunityInputs>({ monthlyVisits: 2000, currentInquiryPct: 2.5, improvedInquiryPct: 3.5, winPct: 20, contributionPerWin: 1500 });
  const result = useMemo(() => estimateOpportunity(inputs), [inputs]);
  const currency = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
  const updateInput = (key: keyof OpportunityInputs) => (value: string) => setInputs(previous => ({ ...previous, [key]: Math.max(0, Math.min(key.includes("Pct") ? 100 : 10000000, Number(value) || 0)) }));
  const stage = stages.find(item => item.id === stageId) ?? stages[1];
  const hypothesis = hypotheses.find(item => item.id === hypothesisId) ?? hypotheses[0];
  const activePrompt = prompts[prompt];

  return <section className="bfl-forensic" id="forensic-tools" aria-labelledby="bfl-forensic-title">
    <div className="bfl-forensic-shell">
      <div className="bfl-forensic-intro">
        <div>
          <p className="portfolio-kicker">AETHERIS / THE EVIDENCE-TO-ACTION METHOD</p>
          <h2 id="bfl-forensic-title">Find the friction.<span> Prove the cause.</span></h2>
          <p>Follow the work, investigate what is missing, and test what to fix. Start with a sample investigation built from a historical website audit.</p>
        </div>
        <div className="bfl-evidence-mark"><ScanSearch aria-hidden="true"/><strong>DEMO CASE</strong><small>Historical archive · not verified</small></div>
      </div>
      <div className="bfl-lens-tabs" role="group" aria-label="Investigation tools">
        <button type="button" className={lens==="journey"?"active":""} aria-pressed={lens==="journey"} onClick={()=>setLens("journey")}><Workflow size={18}/> BUSINESS X-RAY <span>01</span></button>
        <button type="button" className={lens==="missing"?"active":""} aria-pressed={lens==="missing"} onClick={()=>setLens("missing")}><CircleHelp size={18}/> MISSING INFORMATION <span>02</span></button>
        <button type="button" className={lens==="actions"?"active":""} aria-pressed={lens==="actions"} onClick={()=>setLens("actions")}><ClipboardList size={18}/> ASK THIS REPORT <span>03</span></button>
        <button type="button" className={lens==="economics"?"active":""} aria-pressed={lens==="economics"} onClick={()=>setLens("economics")}><FileSearch size={18}/> ECONOMIC SCENARIO <span>04</span></button>
      </div>

      {lens==="journey" && <div className="bfl-inspection-layout">
        <div className="bfl-step-list" aria-label="Business stages">
          {stages.map((item,index) => <button type="button" key={item.id} onClick={()=>setStageId(item.id)}
            aria-pressed={stageId===item.id} className={stageId===item.id?"selected":""}>
            <span className="bfl-step-count">{String(index+1).padStart(2,"0")}</span>
            <span><strong>{item.name}</strong><small>{item.status==="unknown"?"Not evaluated":item.count+" archive signals"}</small></span>
            <ChevronRight size={18} aria-hidden="true"/>
          </button>)}
        </div>
        <article className="bfl-inspection-detail">
          <span className="bfl-kicker">INSPECT / {stage.name.toUpperCase()}</span>
          <h3>{stage.question}</h3>
          <p>{stage.summary}</p>
          <div className="bfl-evidence-label"><span className={"bfl-status bfl-status-"+stage.status}>{labels[stage.status]}</span><span>{stage.sources.join(" · ")}</span></div>
          <div className="bfl-next"><strong>NEXT REAL-WORLD TEST</strong><p>{stage.nextTest}</p></div>
        </article>
      </div>}

      {lens==="missing" && <div className="bfl-inspection-layout">
        <div className="bfl-step-list" aria-label="Open hypotheses">
          {hypotheses.map((item,index) => <button type="button" key={item.id} onClick={()=>setHypothesisId(item.id)}
            aria-pressed={hypothesisId===item.id} className={hypothesisId===item.id?"selected":""}>
            <span className="bfl-step-count">{String(index+1).padStart(2,"0")}</span>
            <span><strong>{item.title}</strong><small>Unverified hypothesis</small></span>
            <ChevronRight size={18} aria-hidden="true"/>
          </button>)}
        </div>
        <article className="bfl-inspection-detail">
          <span className="bfl-kicker">HYPOTHESIS / REQUIRES TESTING</span>
          <h3>{hypothesis.theory}</h3>
          <p><strong>Clues:</strong> {hypothesis.evidence.join(" ")}</p>
          <div className="bfl-mini-facts">
            <div><strong>ALTERNATIVE EXPLANATION</strong><p>{hypothesis.alternative}</p></div>
            <div><strong>WHAT IS MISSING</strong><p>{hypothesis.missing}</p></div>
            <div><strong>WHAT WOULD DISPROVE IT</strong><p>{hypothesis.wouldDisprove}</p></div>
          </div>
          <div className="bfl-next"><strong>NEXT TEST</strong><p>{hypothesis.test}</p></div>
        </article>
      </div>}

      {lens==="actions" && <div className="bfl-inspection-layout">
        <div className="bfl-step-list" aria-label="Report output samples">
          {(Object.keys(prompts) as Prompt[]).map((key,index) => <button type="button" key={key} onClick={()=>setPrompt(key)}
            aria-pressed={prompt===key} className={prompt===key?"selected":""}>
            <span className="bfl-step-count">{String(index+1).padStart(2,"0")}</span>
            <span><strong>{prompts[key].label}</strong><small>Example output</small></span>
            <Sparkles size={18} aria-hidden="true"/>
          </button>)}
        </div>
        <article className="bfl-inspection-detail">
          <span className="bfl-kicker">ASK THIS REPORT / SAMPLE OUTPUT</span>
          <h3>{activePrompt.title}</h3>
          <ol className="bfl-action-steps">{activePrompt.steps.map(step=><li key={step}>{step}</li>)}</ol>
          <div className="bfl-next"><strong>WHY IT IS A SAMPLE</strong><p>Live AI generation and CRM actions are not connected in this preview. A real report must cite its sources and get approval before it changes anything.</p></div>
        </article>
      </div>}

      {lens==="economics" && <div className="bfl-scenario">
        <div className="bfl-scenario-controls">
          <span className="bfl-kicker">EDIT THE ASSUMPTIONS / DEMONSTRATION ONLY</span>
          <h3>What could a verified improvement be worth?</h3>
          <p>These are sample inputs, not scan results or measured losses. Add your actual numbers when they are available.</p>
          <div className="bfl-scenario-grid">
            {([
              ["monthlyVisits", "Monthly website visits", "visits", 1],
              ["currentInquiryPct", "Current inquiry rate", "%", 0.1],
              ["improvedInquiryPct", "Improved inquiry rate", "%", 0.1],
              ["winPct", "Win rate on added inquiries", "%", 0.1],
              ["contributionPerWin", "Contribution per new win", "USD", 100],
            ] as const).map(([key,label,suffix,step])=><label key={key}>
              <span>{label}</span>
              <span className="bfl-scenario-field"><input aria-label={label} type="number" min={0} max={key.includes("Pct")?100:10000000} step={step} value={inputs[key]} onChange={event=>updateInput(key)(event.target.value)}/><small>{suffix}</small></span>
            </label>)}
          </div>
        </div>
        <div className="bfl-scenario-results" aria-live="polite">
          <span className="bfl-kicker">POTENTIAL ANNUAL CONTRIBUTION / NOT A LOSS CLAIM</span>
          <strong>{currency(result.annualContribution)}</strong>
          <p>Only if the entered conversion improvement and win contribution occur.</p>
          <div><span>Additional inquiries each month</span><b>{result.extraInquiries.toFixed(1)}</b></div>
          <div><span>Additional wins each month</span><b>{result.additionalWins.toFixed(2)}</b></div>
          <p className="bfl-scenario-caution">This value is never added to the verified financial ledger. It does not confirm a financial leak.</p>
        </div>
      </div>}

      <div className="bfl-forensic-footer">
        <div className="bfl-evidence-trust"><ShieldAlert size={19}/><div><strong>Facts, theories, and financial models are separate.</strong><span>The historical archive has {archiveQuality.findings} findings, with {archiveQuality.verified} marked verified. Its {archiveQuality.financialRange} annual loss estimate is unverified. Do not treat it as measured loss.</span></div></div>
        <a href="/investigate" className="bfl-view-full">Explore the full investigation preview <ArrowRight size={18}/></a>
      </div>
      <div className="bfl-bridge">
        <div><FileSearch aria-hidden="true"/><p><strong>See the source.</strong><span>Read the original Golden Reports and the assumptions behind each figure.</span></p></div>
        <a href="#reports">Review original reports <ArrowRight size={17}/></a>
        <div><CheckCircle2 aria-hidden="true"/><p><strong>Choose a next step.</strong><span>Discuss an evidence review, a pilot, or a broader implementation.</span></p></div>
        <a href="#pricing">Compare service options <ArrowRight size={17}/></a>
      </div>
      <p className="bfl-disclaimer"><Info size={14}/> Sample website investigation only. No website scan, data collection, report generation, payment, or customer action occurs here.</p>
    </div>
  </section>;
}

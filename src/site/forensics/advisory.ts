// One source for public advisory offers and AI-readable summaries.
export const auditFee = 1200;
export const auditPrice = "$1,200";
export const auditDuration = "90 minutes";
export const combinedFee = 2000;
export const combinedPrice = "$2,000 flat";
export const combinedSavings = 2 * auditFee - combinedFee;
export const combinedSavingsLabel = "$" + combinedSavings;
export const auditNames = ["AI Business Audit", "AI Setup Audit", "Combined AI Audit"] as const;
const individualAuditOffers = [
  {
    slug: "margin-leak-audit",
    id: "business",
    name: auditNames[0],
    fee: auditFee,
    price: auditPrice,
    duration: auditDuration,
    summary:
      "Find the first problem that limits revenue, capacity or retention. Get a plan for what to change, what to automate and what to leave alone.",
    audience: "Owners and executives who know AI could help but do not know where to start.",
    checks: [
      "Business model and revenue flow",
      "Time and money leaks",
      "Existing software and staff capacity",
      "Found, Chosen, Delivered and Back",
      "Simple process changes before AI",
    ],
    notFor:
      "Custom software builds, live repairs, emergency support or a complete technical security review.",
  },
  {
    slug: "ai-setup-audit",
    id: "setup",
    name: auditNames[1],
    fee: auditFee,
    price: auditPrice,
    duration: auditDuration,
    summary:
      "Find where your AI tools can expose company data, corrupt records or give your team wrong answers. We map inputs, triggers, outputs and permissions.",
    audience: "Founders and teams that already use ChatGPT, Claude, Claude Code or other AI tools.",
    checks: [
      "Prompt libraries and shared instructions",
      "Data flows, triggers and output destinations",
      "Privacy and model-training settings",
      "Tool access and permissions",
      "Broken, unstable or risky configurations",
    ],
    notFor:
      "Live configuration changes, coding, penetration testing, compliance certification or 24/7 support.",
  },
] as const;
export const combinedOffer = {
  slug: "combined-ai-audit",
  id: "combined",
  name: auditNames[2],
  fee: combinedFee,
  price: combinedPrice,
  duration: "Two 90-minute sessions",
  summary:
    "Get the full AI Business Audit and AI Setup Audit in one package. Find the first business problem, map your AI workflows and get one prioritized plan.",
  audience:
    "Owners and teams that want a business-wide AI strategy and a review of the AI systems they already use.",
  checks: [...individualAuditOffers[0].checks, ...individualAuditOffers[1].checks],
  notFor:
    "Custom development, live configuration changes, emergency support, penetration testing or compliance certification.",
} as const;
export const auditOffers = [...individualAuditOffers, combinedOffer] as const;
export type AuditOffer = (typeof auditOffers)[number];

// Page-specific answers are shared between visible FAQs and structured data.
export function auditPageFaq(o: AuditOffer): readonly (readonly [string, string])[] {
  const priceAnswer =
    o.id === "combined"
      ? "The Combined AI Audit costs " +
        o.price +
        " for two full 90-minute sessions. Save " +
        combinedSavingsLabel +
        " compared with booking each audit separately."
      : o.name + " costs " + o.price + " for a 90-minute session. Pay before booking.";
  return [
    ["How much does the " + o.name + " cost?", priceAnswer],
    ["What does the " + o.name + " include?", o.summary],
    ...(o.id === "combined"
      ? [
          [
            "When do I receive the combined resource pack?",
            "We target delivery of one coordinated resource pack within 60 minutes after the final completed session, subject to complete intake, consent and review. It includes the recordings, transcripts, ranked priorities, estimates and a 30, 60 and 90 day plan.",
          ] as const,
        ]
      : [
          [
            "Can I combine the AI Business Audit and AI Setup Audit?",
            "Yes. Both full 90-minute audits cost " +
              combinedPrice +
              ". Save " +
              combinedSavingsLabel +
              " when you book the Combined AI Audit.",
          ] as const,
        ]),
    [
      "Does the " + o.name + " include implementation?",
      "No. We read, map and recommend. Custom builds, live changes and technical support are not included.",
    ],
  ];
}
export const followOns = [
  {
    slug: "founder-training",
    name: "One-on-One AI Training",
    summary:
      "Work with the founder to set up priority workflows. Learn to use prompts, skills and native AI tools. Leave with instructions you can maintain.",
    audience: "Founders and small business owners.",
    deliverables: [
      "Guided hands-on sessions",
      "Prompt and workflow practice",
      "Written operating instructions",
      "Handoff and ownership",
    ],
    pricing: "Custom quote after the audit",
  },
  {
    slug: "enterprise-training",
    name: "Enterprise AI Team Training",
    summary:
      "Teach employees to use AI safely in their actual roles. Build internal capability instead of dependence on an outside developer.",
    audience: "Executives, learning and development teams, and department heads.",
    deliverables: [
      "Role-based workshops, virtual or on-site",
      "Approved tools, permissions and safe data use",
      "Hands-on workflow exercises",
      "Skills assessment and internal operating guides",
    ],
    pricing: "Custom quote based on team size, scope and delivery",
  },
  {
    slug: "strategic-advisory",
    name: "Monthly AI Strategic Advisory",
    summary:
      "Review progress, new AI tools and changes in your business each month. Choose the next priority and help your team maintain ownership.",
    audience: "Leaders who have a roadmap and an internal team to carry it out.",
    deliverables: [
      "Monthly strategic review",
      "Roadmap and priority updates",
      "Risk and tool review",
      "Progress and staff capability checks",
    ],
    pricing: "Custom monthly quote after the audit",
  },
] as const;
export const moneyLeak = [
  [
    "Found",
    "Are enough people finding the business?",
    "Review inquiry volume and discovery before improving downstream work.",
  ],
  [
    "Chosen",
    "Do the people who find you say yes?",
    "Review response times, offer clarity, quotes and conversion.",
  ],
  [
    "Delivered",
    "Can your team do the work without drowning?",
    "Review capacity, handoffs, labor and repeat work.",
  ],
  [
    "Back",
    "Do past clients return, buy again or refer others?",
    "Review retention, repeat sales and referrals.",
  ],
] as const;
export const resourcePack = [
  "Recording and transcript of each completed session",
  "Executive summary and top three ranked priorities",
  "What works now and what to leave alone",
  "Time and money estimates with stated assumptions",
  "Relevant prompts, skills, templates and resources",
  "30, 60 and 90 day action plan",
] as const;
export const auditTerms = [
  "Pay before booking. We confirm payment before we schedule your audit session or sessions.",
  "Give at least 24 hours of notice to reschedule. Missed sessions remain paid; rescheduling follows the written booking terms.",
  "We record each call with the express consent of all participants. We agree on recording and data handling before the session.",
  "We ask for separate permission before processing client information through an AI service. We use approved accounts with model training off and follow the agreed retention policy.",
  "The audit is analysis only. We do not change live systems, write custom code or provide on-call technical support.",
  "We target delivery of the resource pack within 60 minutes after the final completed audit session, subject to complete intake, consent and review. Estimates are not guaranteed savings or recovered cash.",
] as const;
export const advisoryFaq = [
  [
    "What does Aetheris do?",
    "Aetheris is a business forensics firm. We find publicly exposed company data leaks that can cause financial bleed and lead loss, and that competitors can use against you. A scan finds possible leaks in 2 minutes or less. A paid audit proves them with your records.",
  ],
  [
    "What is a business data leak?",
    "A business data leak is any place where company data gets out, goes wrong or gets lost. Examples are a form that sends customer details to the wrong tool, a CRM that everyone can change, tracking that counts false leads, and public complaints with no answer. It does not need a hacker.",
  ],
  [
    "How fast can you find a leak?",
    "In 2 minutes or less for most companies. From June to December 2026, 97% of 1,937 completed scans finished in that time. The scan reads public information only, so its findings are possible leaks until your records prove them.",
  ],
  [
    "What does the free scan check?",
    "It runs 13 checks on your public website and mail records. Examples are form safety, encryption, private notes or keys in page code, tracking near forms and protection from fake mail. It does not sign in, send forms or test your defenses. If it finds nothing, it says so.",
  ],
  [
    "How much can a data leak cost?",
    "The average low-end estimate in our reports is $676,000 a year, across 854 companies. Half of the companies were at about $302,000 or more. These are estimates from public information, not confirmed losses.",
  ],
  [
    "Can competitors use my public data?",
    "Yes. Competitors can read your reviews, job posts, ads, old pages, business listings and public records. They can use a weak spot in their own sales message. We check many of the same places so that you see them first.",
  ],
  [
    "Can AI tools expose my company data?",
    "Yes, they can. Staff can paste private data into an account you do not control. An AI tool with access to your CRM can write wrong records. AI can also give your team a wrong answer that sounds sure. The AI Setup Audit reviews your tools, permissions, data settings and outputs.",
  ],
  [
    "How often do AI tools give wrong answers?",
    "It depends on the tool and the question. In a 2025 EBU and BBC study, 45% of AI news answers had at least one significant problem. OpenAI reported in August 2025 that 11.6% of answers from its standard GPT-5 model, with web access, had a major incorrect claim, and 4.8% from its reasoning model. A University of Melbourne and KPMG study found that 66% of employees relied on AI output without a check.",
  ],
  [
    "Is Aetheris a consultant or a marketing agency?",
    "No. If you want a consultant or a marketer, go to the other guy. We only do forensics: we find the leak, show the evidence and rank what to fix first.",
  ],
  [
    "How much does an AI audit cost?",
    "Each 90-minute AI Business Audit or AI Setup Audit costs $1,200. The Combined AI Audit includes both full audits in two 90-minute sessions for $2,000 flat. You save $400 compared with booking separately. Pay before booking.",
  ],
  [
    "Which audit should I choose?",
    "Choose the AI Business Audit if you need to know where AI or a simpler process change will help. Choose the AI Setup Audit if you already have AI workflows and need to understand their reliability, permissions and risks. Choose the Combined AI Audit if you need both the business strategy and the AI setup review.",
  ],
  [
    "What is the Money Leak Check?",
    "We review four points in order: Found, Chosen, Delivered and Back. We identify the first broken point before selecting a downstream improvement. Then we check whether AI is needed and explain the expected business return in one plain sentence.",
  ],
  [
    "What happens after I pay?",
    "We confirm payment and send booking and intake instructions. The intake covers what you sell, the tools you pay for, the tasks that take the most time, your AI concerns and what you have tried.",
  ],
  [
    "What do I receive?",
    "After the last audit session, we target delivery of the recording(s), transcript(s), executive summary, ranked priorities, ROI assumptions, resources and a 30, 60 and 90 day plan within 60 minutes, subject to complete intake, consent and review.",
  ],
  [
    "Do you build or fix our systems during the audit?",
    "No. We read, map and recommend. We do not change live systems or sell custom builds. You get the evidence and a ranked plan. Your team or your vendor makes the change.",
  ],
  [
    "Can I book a free discovery call?",
    "No. Audits are paid engagements. Send a question through the contact form if you are not sure which audit you need.",
  ],
  [
    "How do you handle private data?",
    "We agree on a secure method before you share records. Do not send passwords or confidential data through the website. We ask for explicit permission before AI processing and use approved accounts with model training off. Read the data security page.",
  ],
  [
    "Do you guarantee savings?",
    "No. We explain the source of each number and its assumptions. Verified historical costs, possible sales and projected savings remain separate. Your results depend on what your team implements and measures.",
  ],
  [
    "What do I keep after the audit?",
    "You keep the full resource pack: the findings, the evidence, the ranked priorities and the 30, 60 and 90 day plan. Your team can act on it without us.",
  ],
  [
    "Who is Aetheris for?",
    "Owners and executives who want to know what their company exposes and what it costs. We have particular experience with commercial trade contractors.",
  ],
] as const;

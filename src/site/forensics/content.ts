export const guides = [
  {
    area: "Sales",
    slug: "missed-call-audit",
    link: "Audit your missed calls",
    title: "How to audit missed sales calls",
    focus: "Find the calls nobody returned.",
    description:
      "Match missed calls to customer records, check response times and estimate the value of unanswered leads. Use this small business sales audit with your own call log.",
    headline: "Your phone rang.<br><em>Their truck pulled in.</em>",
    story:
      "A facilities manager calls about a rooftop unit that failed overnight. The call goes to a project manager on a jobsite. By the time he hears the voicemail, another contractor has a tech on the roof and a quote on the desk.",
    trace:
      "We match each call and bid request to an estimate or a contract. We check who got the message, when they replied and what happened next.",
    result: "Potential sales per month",
    basis:
      "This assumes those leads would close at the rate you select. It measures possible revenue before expenses.",
    example: "4 bid requests × $40,000 × 20% = $32,000",
    intro:
      "Compare the phone log with your sales records for the same period. Look for real buyers who have no recorded reply. Check texts and email before you mark a call as unanswered.",
    question: "How much could unanswered leads be worth?",
    steps: [
      [
        "Choose a full week of calls.",
        "List the time, caller and destination for each missed call. Group repeat calls about the same job. Remove spam, vendor calls and requests for support. Count each buyer once.",
      ],
      [
        "Find the first human reply.",
        "Match the phone number to your customer records. Check the shared inbox, text history and outbound calls. An automatic receipt tells you the system worked. It does not tell you whether a buyer spoke to anyone.",
      ],
      [
        "Find the break in the handoff.",
        "For each inquiry, write down who was responsible and when that person saw it. Check the busiest hour and the first hour after closing. A voicemail that reaches a desk at 5 p.m. may sit there until the next morning.",
      ],
      [
        "Test one change.",
        "Assign one person to each new inquiry and name a backup. Agree on a reply time. Review comparable weeks and track unanswered inquiries, time to first reply and booked jobs.",
      ],
    ],
    interpretation:
      "Multiply the number of qualified bid requests without a reply by the average contract value and your win rate on similar bids. Four requests at an average contract of $40,000 and a 20% win rate suggest $32,000 in possible contract value. The buyers may have chosen someone else even with a fast reply. This estimate does not establish a loss.",
    takeaway:
      "Pick one missed call. Ask the person who answered the next shift to show you where they would find it.",
    media: 0,
  },
  {
    area: "Marketing",
    slug: "ad-spend-to-invoices",
    link: "Trace ad spend to paid invoices",
    title: "How to trace ad spend to paid invoices",
    focus: "Follow one click to a payment.",
    description:
      "Check which campaigns produce paying customers. Match ad leads to invoices, allow for sales delays and investigate missing records before cutting the budget.",
    headline: "The ads look great.<br><em>The calendar is empty.</em>",
    story:
      "Your phone lights up with another lead alert. In the shop, the whiteboard for next week still has five empty spaces.",
    trace:
      "We follow the inquiry from the ad to the quote and the paid invoice. A missing tracking code can make a good campaign look like a bad one.",
    result: "Monthly spend to check",
    basis:
      "This is ad spend without a linked sale. A slow sales cycle or a missing record can explain the gap.",
    example: "$8,000 × 30% = $2,400",
    intro:
      "Match each inquiry to its original campaign, then match that customer to a paid invoice. Allow enough time for a sale to close. Keep unknown sources separate from campaigns with no sales.",
    question: "How much ad spend needs a closer look?",
    steps: [
      [
        "Start with one campaign.",
        "Choose a group of inquiries old enough to have reached payment. If a job usually takes two months to close, last week’s leads cannot give you a fair answer.",
      ],
      [
        "Connect the source to the customer.",
        "Match a lead ID, tracking number or campaign tag to the customer record. Check whether staff enter the same buyer twice. If several ads contributed, keep that fact visible and count the invoice once.",
      ],
      [
        "Check payment status.",
        "Compare the customer ID and job number with the invoice ledger. Separate open quotes, paid jobs, refunds and canceled orders. Trace one paid job backward to see where the campaign name disappeared.",
      ],
      [
        "Test the tracking before changing the budget.",
        "Submit a test inquiry through your own form. Follow it to the sales record. Mark the test clearly and exclude it from the totals. If the campaign disappears, repair the handoff and check again.",
      ],
    ],
    interpretation:
      "Divide spend on campaigns without a linked sale by all spend in the same group. If that share is 30% of an $8,000 budget, review $2,400. This is a tracking question. Missing data alone cannot tell you which ads wasted money.",
    takeaway:
      "Ask someone to pick a paid invoice from last month and show you the exact inquiry that started it.",
    media: 1,
  },
  {
    area: "Operations",
    slug: "duplicate-data-entry-cost",
    link: "Measure the cost of duplicate entry",
    title: "How to calculate the cost of duplicate data entry",
    focus: "Put a price on repeated work.",
    description:
      "Time repeated steps in your order process. Convert minutes into labor hours and monthly costs, then test a fix without losing important quality checks.",
    headline: "One new address.<br><em>Two different screens.</em>",
    story:
      "At six in the morning, the crew pulls up to a dark house. The customer changed the address yesterday. The invoice is right. The dispatch screen is wrong.",
    trace:
      "We watch an order move from the office to the field. We find where someone has to type it twice and test a way to keep both screens in sync.",
    result: "Monthly labor cost",
    basis:
      "This values time spent on repeated entry. Freeing up hours does not automatically reduce payroll.",
    example: "300 work orders × 10 minutes ÷ 60 × $45 = $2,250",
    intro:
      "Multiply the number of orders by the extra minutes per order. Divide by 60 to get hours, then multiply by the hourly labor cost. Time only the repeated step.",
    question: "What does ten minutes per order cost?",
    steps: [
      [
        "Follow one order.",
        "Watch the person who receives it and the person who schedules it. List every place they enter the customer name, address, quantity and due date. Mark which record they trust when the details change.",
      ],
      [
        "Separate verification from copying.",
        "Ask why each step exists. Reading an address back to a customer can prevent a costly trip. Retyping an address that someone already confirmed can introduce a new error. Keep the useful check.",
      ],
      [
        "Measure a mix of orders.",
        "Time several routine jobs and several exceptions. Record only the extra minutes. If only some orders need repeated work, count just those orders in the calculation.",
      ],
      [
        "Run a small test.",
        "Let one team use the confirmed order as the source for dispatch. Check minutes per order, corrections and wrong addresses before expanding the change. Keep a person responsible for exceptions.",
      ],
    ],
    interpretation:
      "For 300 orders each month, ten extra minutes per order take 50 hours. At a loaded cost of $45 per hour, that time costs $2,250. A faster process could return those hours to the team. Actual cash savings depend on staffing and overtime.",
    takeaway:
      "Change the address on one test order. Ask the crew which address appears on the phone they take into the field.",
    media: 2,
  },
] as const;
export const services = [
  [
    "Business forensic assessment",
    "$2,500 to $7,500",
    "Choose one area. We map the work, document the evidence and estimate the cost. You get a report, a process map, a cost model, a ranked list of fixes and a plan for the next 90 days. We review it with you for an hour.",
  ],
  [
    "Pilot project",
    "$10,000 to $25,000",
    "We build one fix with your team. For a missed call, that might mean assigning a person to respond and alerting a backup. We measure response times before and after the change.",
  ],
  [
    "Full implementation",
    "$25,000 to $75,000+",
    "We connect the systems your team uses, extend the tested fix to other teams and train the people who run it. We show them what to check when an exception occurs.",
  ],
  [
    "Ongoing support",
    "$1,500 to $5,000 per month",
    "We monitor the process and maintain the software. If orders start to stall again, we trace the change and adjust the system with your team.",
  ],
] as const;
// These prompts point to reports already in the site's public PDF catalog.
export const reports = [
  {
    area: "Roofing",
    field: "Roofing",
    question: "Can a homeowner find the booking button?",
    summary:
      "Picture water spreading across a ceiling. Open the site on a phone. Count how many taps it takes to request help.",
    alt: "A roofer working on a pitched roof at sunset",
  },
  {
    area: "Professional Services",
    field: "Consulting",
    question: "Can a ready buyer reach a person?",
    summary:
      "Take the buyer’s seat. You have five minutes before a meeting. Can you find a name, a number and a way to book a call?",
    alt: "Consultants reviewing a document by the window",
  },
  {
    area: "Architecture / Engineering",
    field: "Architecture and engineering",
    question: "What does a buyer see in search?",
    summary:
      "Read the search results like a project manager choosing a firm. Which words tell you who can do the job?",
    alt: "Sunset reflected on a glass office tower",
  },
] as const;
export const faq = [
  [
    "What is business forensics?",
    "Business forensics traces a job, sale or customer request through the records and people involved. Aetheris compares what should happen with what actually happened. We identify where the process broke, estimate the impact and recommend a fix.",
  ],
  [
    "What happens on the free call?",
    "Bring one example of work that stalled. In 20 minutes, we will walk through what happened, identify the records that could explain it and suggest a first check. You decide whether to go further.",
  ],
  [
    "What does a business forensic assessment cost?",
    "An Aetheris assessment of one business area costs $2,500 to $7,500. The price depends on the scope. You get written findings, a map of the process, a cost model, a list of priority fixes and a plan for the next 90 days.",
  ],
  [
    "Do I need to share private records?",
    "You can describe the problem on the first call without sharing customer names, passwords or private files. For an assessment, we agree on which records to review. A call log, a sample of orders or a few invoices may be enough to start.",
  ],
  [
    "Can my team use the plan on its own?",
    "Yes. You keep the report and the action plan. Your team can use them directly. If you want help, Aetheris can build and test one change before you invest in a wider rollout.",
  ],
  [
    "How reliable are the dollar estimates?",
    "They depend on the information available and the assumptions in the model. The calculator gives you a starting point. To confirm a change, compare actual sales, hours or expenses before and after the fix.",
  ],
] as const;

// Fixed-scope work a buyer can order without a contract, grouped by the three
// problems owners name most. Each item: [name, description, price, kind, guaranteed target].
// The target is a delivery time or a time-based KPI read from system logs.
// Each price is a display string that starts with "$"; the nudge derives
// "From $X" from these.
export const quickFixes = [
  {
    problem: "It all runs through me",
    category: "Owner bottleneck",
    slug: "owner-bottleneck",
    headline: "You took Friday off and still approved three change orders from the truck.",
    body: "Your PMs text you before they price an add. Your estimators wait for you to sign off on bids. Your best GCs only call your cell. You built a company that does millions a year, and it still cannot make a $5,000 decision without you.",
    tools: ["Your cell phone", "Texts from PMs", "Bid sign-offs", "Change orders", "Purchase orders", "GC calls"],
    fix: "We write down who can approve what, and up to which dollar amount. Then we route each request through the tools your team already uses. Only the calls that need you reach you.",
    cta: ["Get my Owner Dependency Score", "/owner-score"],
    items: [
      ["Company Analytics Snapshot", "Win rate, time to quote, quote-to-close rate and revenue per estimator or crew, built from your own records.", "$2,450", "Analytics", "Delivered within 10 business days of data access."],
      ["Quote Follow-Up Automation", "Every estimate you send gets three timed follow-ups until the buyer replies.", "$1,750", "System build", "95% of logged quotes get a first follow-up within 48 hours, measured for 90 days."],
      ["Missed-Call Text-Back", "When nobody answers, the caller gets a text from your company within a minute. We set it up and test it.", "$1,250 setup", "System build", "95% of missed calls get a text within 60 seconds, measured for 90 days."],
      ["Lead Intake Form", "Every request goes to your CRM or inbox, and a named person gets an alert.", "$950", "System build", "95% of submissions reach your CRM and alert a named person within 5 minutes, measured for 90 days."],
    ],
  },
  {
    problem: "Paying for tools nobody opens",
    category: "Subscription tax",
    slug: "subscription-tax",
    headline: "You bought the CRM to fix follow-up. Two people log in. The office still runs on Excel.",
    body: "Your marketing agency sends a report every month, and nobody can tell you which ad won a job. The outreach tool sends emails that nobody tracks. Every renewal goes through because nobody has time to check it.",
    tools: ["Salesforce", "HubSpot", "Mailchimp", "Google Ads", "Meta Ads", "LinkedIn Sales Navigator", "ZoomInfo", "Apollo", "Outreach", "Zapier", "Excel"],
    fix: "We list every subscription and campaign. We check what your team actually uses and what brings in signed contracts. Then we cut, merge or fix each one.",
    cta: ["Audit my stack", "Software Stack Audit"],
    items: [
      ["Marketing Analytics Audit", "We trace spend by channel to leads and signed contracts. You see which channels pay and which do not.", "$1,950", "Analytics", "Delivered within 10 business days of data access."],
      ["Software Stack Audit", "We list every subscription, what your team actually uses and where people work around it in spreadsheets. You get a keep, cut or fix list.", "$950", "Scan", "Delivered within 7 business days of access."],
      ["Website Leak Scan", "Speed, mobile booking path, broken links, search basics and tracking gaps. You get a one-page findings sheet.", "$495", "Scan", "Delivered within 5 business days."],
      ["Service Page Rewrite", "We rewrite one service page so it speaks to commercial buyers and asks for the next step.", "$650", "Website edit", "Draft within 5 business days. Live within 2 business days of your approval."],
    ],
  },
  {
    problem: "Lost between office and field",
    category: "Broken handoffs",
    slug: "broken-handoffs",
    headline: "The GC says they called twice. Your office says nobody called.",
    body: "The bid request landed in the shared inbox. The estimator thought sales had it. The quote went out a week late, and the GC gave the job to the shop that answered first. Your pipeline report still looks fine.",
    tools: ["The shared inbox", "Salesforce", "HubSpot", "PandaDoc", "ServiceTitan", "Procore", "Text messages"],
    fix: "We trace one real job through every inbox, tool and person it touched, and find where it dropped. Then we connect the tools so the record moves with the job.",
    cta: ["Trace one job", "Missed-Call Scan"],
    items: [
      ["Missed-Call Scan", "We compare your call log with your records and show which bid requests got no reply and what they could be worth.", "$950", "Scan", "Delivered within 7 business days of receiving your call log."],
      ["Golden Report", "Our full diagnostic report on how a buyer finds, judges and contacts your company, with ranked fixes.", "$1,250", "Report", "Delivered within 7 business days."],
      ["Competitor Analytics", "Search rank, ads, reviews, site speed and positioning for your top 3 to 5 competitors, with the gaps you can take.", "$1,250", "Analytics", "Delivered within 7 business days."],
      ["Booking Fix", "We rebuild your contact and quote path so a buyer reaches a person in two taps on a phone.", "$950", "Website edit", "98% of form submissions arrive and alert a named person within 5 minutes, measured for 90 days."],
    ],
  },
] as const satisfies readonly {
  problem: string;
  category: string;
  slug: string;
  headline: string;
  body: string;
  tools: readonly string[];
  fix: string;
  // [label, target]: a path starting with "/" links there; otherwise the
  // name of a quick fix in this group, shown with its price.
  cta: readonly [string, string];
  items: readonly (readonly [string, string, string, string, string])[];
}[];

// Owner Dependency Score. Answers: No = 0, Partly = 1, Yes = 2.
// Each question maps to one of the three problems above.
export const ownerQuestions = [
  ["Could your company run for three months without you and keep revenue steady?", "owner-bottleneck"],
  ["Does someone other than you approve most quotes and bids?", "owner-bottleneck"],
  ["Does a second layer of leaders make day-to-day decisions without you?", "owner-bottleneck"],
  ["Do your key customers have a working relationship with someone besides you?", "owner-bottleneck"],
  ["Could a new hire learn their job without shadowing you?", "owner-bottleneck"],
  ["Are estimating, scheduling and invoicing written down so others can follow them?", "subscription-tax"],
  ["Does your team use most of the features in the software you pay for?", "subscription-tax"],
  ["Can you see pipeline, backlog and cash in one place without asking anyone?", "broken-handoffs"],
  ["When you check a job yourself, does it match what your reports say?", "broken-handoffs"],
  ["Does every new inquiry have one named owner and a backup?", "broken-handoffs"],
] as const;

// Trust has two parts: competence (can they do it?) and warmth (are they on my side?).
// Keep each line true and checkable.
export const trust = {
  competence: [
    ["U.S. Marine Corps veteran", "Deployed to Iraq. Trained to find what broke and fix it under pressure."],
    ["Built and exited two companies", "Ran crews, made payroll and grew a contracting business to 60 people."],
    ["3,000+ businesses reviewed", "Traced marketing and lead flow for more than 3,000 companies before Aetheris."],
    ["300+ systems built, 30+ AI systems in production", "AI and business systems for specialty manufacturing, commercial construction and aerospace."],
  ],
  warmth: [
    ["You keep everything", "Every report, map and plan is yours. Your team can use it without us."],
    ["We show our work", "Each number comes with the records behind it, so you can check it yourself."],
    ["No contract on quick fixes", "Pay for one piece of work. Stop whenever you want."],
    ["Plain answers", "We talk in jobs, quotes and crews, not jargon."],
  ],
} as const;

// Guarantees. Every promise is tied to a delivery time or a time-based KPI
// read from tracking logs, so a claim is settled by data, not opinion.
export const guarantees = [
  {
    name: "Free to start",
    promise: "The 20-minute call and a first-pass Leak Scan cost nothing.",
    detail: "One free scan per company. We look at your website, your booking path and your Owner Score. You see what we see before you pay anything.",
    cta: ["Request a free Leak Scan", "Free Leak Scan"],
  },
  {
    name: "Savings on day one",
    promise: "On day one, we show you money you are losing, in your own records.",
    detail: "On the first business day after we have your records, we show you at least one dollar figure you are losing now, traced line by line to your own files. If we cannot, you can cancel and we refund your full fee.",
    cta: null,
  },
  {
    name: "No leak, no fee",
    promise: "If we do not find a problem worth fixing, you do not pay.",
    detail: "On an assessment or investigation, we calculate yearly leakage from your own records with the formulas shown in the report. If the total is less than three times our fee, we refund our fee. You give us every record on your kickoff checklist.",
    cta: null,
  },
  {
    name: "Results guaranteed",
    promise: "Each fix has a target. Miss it, and you get your money back.",
    detail: "Every quick fix lists its target: a delivery time or a KPI measured over 90 days. Tracking and usage logs are the record. If your team used the system and we still missed the target, and we cannot fix it within 14 days, we refund our fee.",
    cta: null,
  },
] as const;
// Plain-language terms, grouped so a client can find their part fast.
// Fair to the client, and every claim is settled by logs, not opinion.
export const guaranteeTerms = [
  [
    "What we promise",
    [
      "Before work starts, we both sign a one-page agreement with the target, the start date and how we measure it.",
      "We set up tracking before go-live. You can see the logs at any time.",
      "If the logs show we missed the target and you did your part, you get our fee back.",
    ],
  ],
  [
    "What we need from you",
    [
      "Pay the invoice in full and on time.",
      "Give us the access and records on your kickoff checklist within 10 days. If they come late, the clock pauses for the same number of days.",
      "Name one person on your team who answers our questions within 2 business days.",
      "Have the people we train finish the training.",
      "Use the system for at least 90% of the work it covers, as shown in its usage logs.",
      "Keep the system on, with tracking on, for the full 90 days. Tell us before you change any setting.",
    ],
  ],
  [
    "How a claim works",
    [
      "Send a written claim within 14 days after the target date or the end of the 90-day window.",
      "We review the logs with you within 5 business days.",
      "If we missed and you did your part, we get 14 days to fix it. If it is still not met, we refund our fee within 10 business days.",
      "After a refund, we turn off what we built.",
    ],
  ],
  [
    "What the guarantee does not cover",
    [
      "Software, phone number, text message, ad spend and other third-party costs.",
      "Results that depend on things outside the system, such as your pricing, crews, market or staff changes.",
      "Days when a third-party service, such as your phone carrier or CRM, is down. We leave those days out of the measurement.",
      "Days when tracking was off or changed on your side. We leave those days out. If more than 10 days are missing, the guarantee ends.",
      "Changes you ask for after we start. A change sets a new target date, which we agree on in writing.",
      "Day-one savings applies to assessments, investigations and audits. Day one is the first business day after we have every record on your kickoff checklist. It shows a documented dollar figure. It does not promise that the money is already back in your account.",
      "More than the fee you paid for that fix. One free scan and one claim per company. The guarantee cannot be transferred.",
    ],
  ],
] as const;

// Leadership. Family photos on purpose: we run businesses and raise families too.
export const leaders = [
  {
    name: "Joseph Toney",
    role: "Chief Executive Officer",
    photo: "/forensics/leader-joseph.webp",
    alt: "Joseph Toney at home with his wife and three children",
    bio: "Marine Corps veteran. Built and exited two contracting companies. Leads every investigation and the method behind it.",
    story: [
      "I led Marines in Iraq. I ran construction crews, made payroll and built software. I know what it feels like to shut the truck door at the end of the day and still have the whole job in your head.",
      "When a job goes wrong, I ask two people to show me the same order. One sees a sent email. The other sees an empty screen.",
    ],
  },
  {
    name: "Braden",
    role: "Chief Operating Officer",
    photo: "/forensics/leader-braden.webp",
    alt: "Braden with his wife and baby on a farm wagon ride",
    bio: "Runs operations and client delivery, so every fix ships on time and does what we promised.",
  },
  {
    name: "Dean Young",
    role: "Chief of Sales",
    photo: "/forensics/leader-dean.webp",
    alt: "Dean Young, far right, out with friends",
    bio: "Leads sales and the first conversation with every owner. Straight answers, no pitch.",
  },
  {
    name: "Luka Salerno",
    role: "Head of Media",
    photo: "/forensics/leader-luka.webp",
    alt: "Luka Salerno with his family in a park",
    bio: "Runs the podcast, video and content, so owners can see how we think before they ever call us.",
    linkedin: "https://www.linkedin.com/in/lukasalerno/",
  },
] as const;

// "Talk to us before you hire." Rows compare the same four questions for each option.
export const hireCompare = {
  rows: ["What it costs", "Who manages the work", "How fast", "If it misses"],
  options: [
    {
      name: "A full-time hire",
      cells: [
        "Salary plus taxes, benefits, software, a desk and training.",
        "You do.",
        "Weeks to hire. Months to learn your business.",
        "You still pay, and you start over.",
      ],
    },
    {
      name: "A freelance marketplace",
      cells: [
        "About $50 to $200 an hour, with no fixed total.",
        "You do: you write the brief and check the work.",
        "Depends on who you find and when they are free.",
        "The hours are already billed.",
      ],
    },
    {
      name: "Aetheris",
      cells: [
        "One fixed price, from $495. No contract.",
        "We do. You approve the result.",
        "A delivery deadline on every fix, in writing.",
        "You get your fee back under our guarantee.",
      ],
    },
  ],
} as const;

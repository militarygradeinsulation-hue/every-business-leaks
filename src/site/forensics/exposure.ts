// Illustrative examples, not client findings. Keep the "Example" labels until real findings are approved for publication.
export const exposures = [
  {
    area: "Website code",
    title: "Your form sends customer data to the wrong place.",
    found:
      "A form puts the customer's name and email in the web address. Ad and analytics tools on the page can then receive them.",
    cost: "Customer trust, and possible privacy problems.",
  },
  {
    area: "Website code",
    title: "Your page source says too much.",
    found:
      "A private key, an internal note or a hidden page is left in the HTML. Anyone can open the page source and read it.",
    cost: "Access to systems or plans that you did not mean to share.",
  },
  {
    area: "HubSpot and CRM",
    title: "Anyone in the company can change your data.",
    found:
      "Every user has full access. People add wrong data, make duplicate contacts and export lists. No one checks the work.",
    cost: "Money for seats and contacts you do not need. Decisions made from wrong data.",
  },
  {
    area: "Tracking",
    title: "Your reports count leads you never got.",
    found: "Analytics records a lead when the customer opens the form, not when they send it.",
    cost: "Ad money spent on results that are not real.",
  },
  {
    area: "Lead forms",
    title: "Your website says “Thank you.” You get nothing.",
    found: "The quote form shows a success message, but the request does not reach your team.",
    cost: "The customer waits, then calls a competitor.",
  },
  {
    area: "Public data",
    title: "Your bad reviews tell competitors how to beat you.",
    found: "Many public reviews name the same problem, and the company does not answer.",
    cost: "A competitor can build a sales pitch on that weakness.",
  },
] as const;

export const exposureSection = `<section id="exposure" class="wrap scene exposure" aria-labelledby="exposure-heading">
 <div class="tag">Where data leaks</div>
 <h2 id="exposure-heading">Nobody has to hack you <em>to hurt you.</em></h2>
 <p>A data leak is any place where your business data gets out, goes wrong or gets lost. It can be in your website code, your CRM or your public reviews. Competitors can use what they find.</p>
 <ol class="exposure-grid">${exposures
   .map(
     (e, i) =>
       `<li class="glass"><div class="exposure-id"><span>Example ${String(i + 1).padStart(3, "0")}</span><b>${e.area}</b></div><h3>${e.title}</h3><dl><dt>What leaks</dt><dd>${e.found}</dd><dt>What it costs you</dt><dd>${e.cost}</dd></dl></li>`,
   )
   .join("")}</ol>
 <div class="actions"><a class="btn" href="#audit">Find my data leak</a><a class="guideLink" href="#demo">See a published report</a></div>
</section>`;

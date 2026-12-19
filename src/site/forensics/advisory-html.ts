import {
  auditOffers,
  combinedOffer,
  combinedPrice,
  combinedSavingsLabel,
  auditNames,
  followOns,
  auditPrice,
  auditDuration,
  moneyLeak,
  resourcePack,
  auditTerms,
  auditPageFaq,
} from "./advisory";

type Audit = (typeof auditOffers)[number];
type Training = (typeof followOns)[number];
const list = (items: readonly string[]) =>
  "<ul>" + items.map((x) => "<li>" + x + "</li>").join("") + "</ul>";
const card = (title: string, body: string) =>
  '<section class="glass"><h3>' + title + "</h3>" + body + "</section>";
const link = (url: string, label: string, cls = "btn") =>
  '<a class="' + cls + '" href="' + url + '">' + label + "</a>";
const p = (text: string) => "<p>" + text + "</p>";
const grid = (body: string) => '<div class="learngrid">' + body + "</div>";
const section = (id: string, label: string, heading: string, body: string) =>
  '<section id="' +
  id +
  '" class="wrap scene learn"><div class="tag">' +
  label +
  "</div><h2>" +
  heading +
  "</h2>" +
  body +
  "</section>";

export const auditCards =
  '<div class="learngrid audit-options">' +
  auditOffers
    .map(
      (o) =>
        '<section class="glass' +
        (o.id === "combined" ? " audit-combined" : "") +
        '"><h3>' +
        o.name +
        "</h3>" +
        p(o.summary) +
        '<p class="sysprice"><b>' +
        o.price +
        "</b><span>" +
        o.duration +
        "</span></p>" +
        (o.id === "combined"
          ? p("Both full audits. Save " + combinedSavingsLabel + " compared with separate audits.")
          : "") +
        link("/" + o.slug, "See scope and price") +
        "</section>",
    )
    .join("") +
  "</div>";
export const systemSection = section(
  "system",
  "How we work",
  "Diagnose. Teach. <em>Advise.</em>",
  p(
    "Start with a paid audit. We find the first problem that needs attention. Then we teach your team to own the solution.",
  ) +
    grid(
      [
        card(
          "01 · Diagnose",
          p(
            "AI Business Audit or AI Setup Audit. " +
              auditPrice +
              " for " +
              auditDuration +
              ". Both for " +
              combinedPrice +
              ".",
          ) + link("/#audit", "Compare audits", "guideLink"),
        ),
        card(
          "02 · Teach",
          p("One-on-one founder training or enterprise team workshops.") +
            link("/enterprise-training", "Explore training", "guideLink"),
        ),
        card(
          "03 · Advise",
          p("Monthly strategic reviews and roadmap updates.") +
            link("/strategic-advisory", "Explore advisory", "guideLink"),
        ),
      ].join(""),
    ),
);
export const auditSection = section(
  "audit",
  "Three paid audit options",
  "Buy clarity. <em>Not another system.</em>",
  p("We analyze first. We do not write code or change your live systems during an audit.") +
    auditCards,
);
export const moneySection = section(
  "money-leak-check",
  "Our diagnostic method",
  "The Money Leak Check",
  p("Find the first broken point before recommending a downstream change.") +
    grid(
      moneyLeak
        .map(([n, q, d], i) => card("0" + (i + 1) + " · " + n, "<strong>" + q + "</strong>" + p(d)))
        .join(""),
    ) +
    '<div class="glass" style="padding:20px;margin-top:16px"><h3>Two checks before any recommendation</h3><p>Does this problem need AI, or will a simpler process solve it? How will this change make or save money? If we cannot state the return in one plain sentence, it is not the priority.</p></div>',
);
export const trainingSection = section(
  "training",
  "After your audit",
  "Learn to own <em>your systems.</em>",
  grid(
    followOns
      .map((o) =>
        card(
          o.name,
          p(o.summary) + p(o.pricing) + link("/" + o.slug, "See the engagement", "guideLink"),
        ),
      )
      .join(""),
  ) +
    p(
      "We can discuss a referral when a project needs a specialist developer. We do not provide custom builds or 24/7 technical support.",
    ),
);
export const processSection = section(
  "process",
  "Four-step audit process",
  "From payment to a plan.",
  grid(
    [
      card(
        "1. Pay, then book",
        p("Pay the published audit fee. We confirm payment before booking."),
      ),
      card(
        "2. Complete intake",
        p(
          "Tell us what you sell, what tools you pay for, what takes time, your AI concerns and what you have tried.",
        ),
      ),
      card(
        "3. Run the audit",
        p(
          "Meet with an adviser for 90 minutes per audit. Review the first broken point, map your existing AI setup, or do both. We record each session with consent.",
        ),
      ),
      card(
        "4. Receive your resource pack",
        p(
          "We target delivery within 60 minutes after the final completed audit session, subject to complete intake, consent and review.",
        ) + list(resourcePack),
      ),
    ].join(""),
  ),
);
const article = (name: string, label: string, summary: string, body: string) =>
  '<article class="wrap learn scene"><div class="crumbs"><a href="/">Home</a> / ' +
  name +
  '</div><div class="tag">' +
  label +
  "</div><h1>" +
  name +
  '</h1><p class="learnanswer">' +
  summary +
  "</p>" +
  body +
  "</article>";

const auditFaqSection = (o: Audit) =>
  '<section class="wrap learn scene" id="audit-faq"><h2>Frequently asked questions</h2><div class="answers">' +
  auditPageFaq(o)
    .map(([q, a]) => "<details><summary>" + q + "</summary><p>" + a + "</p></details>")
    .join("") +
  "</div></section>";
// Keep the former fragment URL available for existing links and bookmarks.
const combinedSection = section(
  "combined-audit",
  "Business + Setup",
  "Need both reviews?",
  p(combinedOffer.summary) +
    '<p class="sysprice"><b>' +
    combinedOffer.price +
    "</b><span>" +
    combinedOffer.duration +
    " · Save " +
    combinedSavingsLabel +
    "</span></p>" +
    '<div class="actions">' +
    link("/" + combinedOffer.slug, "See the combined audit") +
    link("/audit-payment?type=combined", "Pay and book both", "btn outline") +
    "</div>",
);
export function auditPageBody(o: Audit) {
  const combined = o.id === "combined";
  const checks = combined
    ? card("AI Business Audit", list(auditOffers[0].checks)) +
      card("AI Setup Audit", list(auditOffers[1].checks))
    : card("What we review", list(o.checks));
  return (
    article(
      o.name,
      "Paid diagnostic engagement",
      o.summary,
      '<p class="sysprice"><b>' +
        o.price +
        "</b><span>" +
        o.duration +
        " · Payment before booking</span></p>" +
        (combined
          ? p(
              "Both full audits. Save " +
                combinedSavingsLabel +
                " compared with booking separately.",
            )
          : "") +
        '<div class="actions">' +
        link("/audit-payment?type=" + o.id, combined ? "Pay and book both" : "Pay and book") +
        link("/#audit", "Compare all three audits", "btn outline") +
        "</div>" +
        grid(
          [
            card("Who it is for", p(o.audience) + "<h4>Not included</h4>" + p(o.notFor)),
            checks,
            card(
              "What you receive",
              (combined ? p("One coordinated resource pack covering both full audits.") : "") +
                list(resourcePack),
            ),
            card(
              "Booking and data rules",
              list(auditTerms) + link("/security", "Privacy and data handling", "guideLink"),
            ),
          ].join(""),
        ) +
        p(
          'Already paid? <a href="/audit-intake">Complete your intake</a> after you receive payment confirmation. We verify payment before scheduling. No free discovery call.',
        ) +
        p(
          '<a href="/sample-audit">See a fictional evidence example</a> · <a href="/enterprise-training">Explore team training</a>',
        ) +
        (combined
          ? p(
              '<a href="/margin-leak-audit">Business Audit alone</a> · <a href="/ai-setup-audit">Setup Audit alone</a>',
            )
          : ""),
    ) +
    (combined ? "" : combinedSection) +
    (o.id !== "setup" ? moneySection : "") +
    processSection +
    auditFaqSection(o)
  );
}
export function trainingPageBody(o: Training) {
  return article(
    o.name,
    "Education and advisory",
    o.summary,
    p(o.pricing) +
      grid(
        [
          card("Who it is for", p(o.audience)),
          card("What we cover", list(o.deliverables)),
          card(
            "What we do not provide",
            p(
              "No custom software development, managed IT, emergency support or continuous monitoring. Your team owns its tools and decisions.",
            ),
          ),
          card(
            "How to start",
            p(
              o.slug === "enterprise-training"
                ? "Send your team size, training goals and preferred delivery method. We consider a short introductory call for qualified enterprise engagements."
                : "Start with a paid audit and use its roadmap to agree on the next engagement.",
            ) + link("/margin-leak-audit", "View paid audits", "guideLink"),
          ),
        ].join(""),
      ) +
      '<div class="actions"><a class="btn" href="#contact" data-topic="' +
      o.name +
      '">Ask about ' +
      o.name +
      "</a></div>",
  );
}
export const paymentBody = (selected?: Audit) =>
  article(
    "Arrange your audit payment",
    "Payment before booking",
    selected
      ? "Online checkout is not available at this time. Request a secure invoice for your " +
          selected.name +
          " (" +
          selected.price +
          "). We will verify payment, then send private booking and intake instructions."
      : "Online checkout is not available at this time. Request a secure invoice for your chosen audit. We verify payment before booking.",
    '<div class="actions">' +
      (selected ? [selected] : auditOffers)
        .map(
          (o) =>
            '<a class="btn" href="#contact" data-topic="' +
            o.name +
            '">Request ' +
            o.name +
            " invoice · " +
            o.price +
            "</a>",
        )
        .join("") +
      "</div>" +
      p("Do not send card or bank details through the contact form.") +
      p('<a href="/#audit">Compare all three audits</a>'),
  );
export const intakeBody = article(
  "Paid audit intake",
  "After payment confirmation",
  "Complete this form after payment confirmation. We review the information before your audit session or sessions. Do not enter customer records, credentials, payment card details or other confidential data.",
  '<form class="glass" style="padding:20px" method="post" action="/"><input type="hidden" name="topic" value="Audit intake"><input type="hidden" name="message" value="Paid audit intake">' +
    '<div class="contact-row"><label>Name<input name="name" autocomplete="name" maxlength="100" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label></div>' +
    '<label>Company<input name="company" maxlength="100" required></label><label>Audit type<select name="auditType" required><option value="">Choose one</option>' +
    auditNames.map((name) => "<option>" + name + "</option>").join("") +
    '</select></label><label>Invoice or receipt reference<input name="receipt" maxlength="100" required></label>' +
    [
      ["businessModel", "What do you sell and how do you make money?"],
      ["tools", "Which software and tools do you pay for?"],
      ["timeSinks", "Which weekly tasks take the most hours?"],
      ["aiConcerns", "What concerns do you have about AI?"],
      ["priorAttempts", "What have you already tried?"],
    ]
      .map(
        ([n, q]) =>
          "<label>" +
          q +
          '<textarea name="' +
          n +
          '" maxlength="1000" required></textarea></label>',
      )
      .join("") +
    '<label><input type="checkbox" name="recordConsent" value="yes" required> I agree to a recorded audit session. We will confirm consent from every participant before recording.</label>' +
    '<label><input type="checkbox" name="aiConsent" value="yes"> I give permission to process these intake answers and the call transcript in an approved AI account with model training off, subject to the agreed data terms. If unchecked, do not send my information to an AI service.</label>' +
    '<p>Read our <a href="/security">data handling rules</a>. We verify payment separately. Submitting this form does not book a session.</p><label hidden>Leave empty<input name="fax" tabindex="-1" autocomplete="off"></label><button class="btn" type="submit">Send intake</button></form>',
);

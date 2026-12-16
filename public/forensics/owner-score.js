// Owner Dependency Score: runs in the browser. Nothing is sent unless the visitor emails their results.
const form = document.getElementById("owner-form");
const result = document.getElementById("owner-result");
const fixes = JSON.parse(document.getElementById("owner-fixes").textContent);
const checks = {
  "owner-bottleneck":
    "List the last five decisions that needed you. Choose one your team can make with a written limit.",
  "subscription-tax":
    "Compare your latest software bill with the list of people who used each tool last month.",
  "broken-handoffs":
    "Pick one recent inquiry. Ask who received it, who replied and where the team logged the next step.",
};
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const bands = [
  [
    100,
    "Your team can work independently.",
    "Your answers show no clear gap in these ten areas. Keep your process current when roles change.",
  ],
  [
    70,
    "Built to run without you.",
    "Your company can carry weight without you in the room. The next gains come from tightening the gaps your reports do not show.",
  ],
  [
    40,
    "Part asset, part job.",
    "Some of the company runs on its own. The rest still waits on you. Choose one decision your team can make on its own.",
  ],
  [
    0,
    "Your team relies on you.",
    "Most decisions, customers and knowledge sit with you. If you step away, revenue is at risk. That is the first thing to fix.",
  ],
];
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const items = [...form.querySelectorAll(".oq li")];
  const missing = items.find((li) => !li.querySelector("input:checked"));
  if (missing) {
    missing.classList.add("oqmiss");
    missing.scrollIntoView({ behavior: "smooth", block: "center" });
    missing.querySelector("input").focus({ preventScroll: true });
    return;
  }
  let total = 0;
  const gaps = {};
  for (const li of items) {
    li.classList.remove("oqmiss");
    const v = Number(li.querySelector("input:checked").value);
    total += v;
    const group = (gaps[li.dataset.area] ??= {
      possible: 0,
      lost: 0,
      answers: [],
    });
    group.possible += 2;
    group.lost += 2 - v;
    if (v < 2)
      group.answers.push([
        li.querySelector("legend").textContent,
        v === 0 ? "No" : "Partly",
      ]);
  }
  const score = Math.round((total / (items.length * 2)) * 100);
  const [, band, text] = bands.find(([min]) => score >= min);
  const worst = Math.max(
    ...Object.values(gaps).map((g) => g.lost / g.possible),
  );
  const tied = Object.keys(gaps).filter(
    (key) => worst > 0 && gaps[key].lost / gaps[key].possible === worst,
  );
  const hours = Math.max(0, Number(form.hours.value) || 0);
  const rate = Math.max(0, Number(form.rate.value) || 0);
  document.getElementById("owner-score-value").value = score;
  document.getElementById("owner-band").textContent = band;
  document.getElementById("owner-band-text").textContent = text;
  document.getElementById("owner-cost").textContent =
    hours && rate
      ? `Your time on work someone else could do: ${hours} hours a week × ${money(rate)} × 52 weeks = ${money(hours * rate * 52)} a year.`
      : "";
  const box = document.getElementById("owner-fix");
  box.innerHTML = "";
  result.querySelector(".actions").hidden = score === 100;
  if (tied.length) {
    const note = document.createElement("p");
    note.textContent =
      tied.length > 1
        ? "These areas tied for the largest share of missed points."
        : "This area had the largest share of missed points.";
    box.append(note);
  }
  for (const key of tied) {
    const h = document.createElement("h3");
    h.textContent = fixes[key].category;
    box.append(h);
    for (const [question, answer] of gaps[key].answers.slice(0, 2)) {
      const label = document.createElement("p");
      label.textContent = question + " " + answer + ".";
      box.append(label);
    }
    const first = document.createElement("p");
    first.textContent = checks[key];
    const link = document.createElement("a");
    link.className = "guideLink";
    link.href = "/learn/" + (key === "broken-handoffs" ? "system-disconnect" : key);
    link.textContent = "Explore options for this issue";
    box.append(first, link);
  }
  const summary = [
    `Owner Score: ${score} / 100 (${band})`,
    hours && rate ? `Time on work someone else could do: ${hours} h/week at ${money(rate)} = ${money(hours * rate * 52)} a year` : "",
    tied.length ? "Biggest gap: " + tied.map((k) => fixes[k].category).join(", ") : "",
    ...Object.values(gaps).flatMap((g) => g.answers.map(([q, a]) => `- ${q} ${a}`)),
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 1500);
  document.getElementById("owner-email-message").value = summary;
  result.hidden = false;
  result.focus({ preventScroll: true });
  result.scrollIntoView({ behavior: "smooth", block: "start" });
});
form.addEventListener("change", (e) => {
  e.target.closest("li")?.classList.remove("oqmiss");
  result.hidden = true;
});

// Email my results: sends the score summary to Aetheris, which replies with the full results.
const mail = document.getElementById("owner-email");
if (mail) {
  const status = document.getElementById("owner-email-status");
  const button = mail.querySelector("button");
  mail.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!mail.checkValidity()) return mail.reportValidity();
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const r = await fetch("/", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams(new FormData(mail)),
      });
      const data = await r.json();
      status.textContent = data.message;
      if (r.ok && data.sent) mail.querySelectorAll("input,button").forEach((el) => (el.disabled = true));
    } catch {
      status.textContent = "We could not confirm delivery. Please email aetheris.technology@outlook.com.";
    } finally {
      if (!mail.querySelector("input[name=email]").disabled) button.disabled = false;
    }
  });
}

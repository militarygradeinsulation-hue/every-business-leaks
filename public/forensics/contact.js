const form = document.getElementById("business-form");
const fields = form.querySelector("#request-fields");
const submit = form.querySelector("button[type=submit]");
const caption = submit.querySelector("span");
const topic = form.elements.namedItem("topic");
const feedback = form.querySelector("#request-status");
const fallback = form.querySelector("#request-fallback");
const direct = document.getElementById("direct-email");
const next = form.querySelector("#request-next");
const inbox = direct.href;
function updateTopic() {
  const application = topic.value === "Enterprise AI Team Training";
  form.querySelector("#request-title").textContent = application
    ? "Ask about enterprise training"
    : "Send a request";
  form.querySelector("#message-label").textContent = application
    ? "How many people need training, and what should they learn?"
    : "What would you like us to check?";
  caption.textContent = application ? "Send training inquiry" : "Send request";
}
topic.addEventListener("change", updateTopic);
document.querySelectorAll("a[data-topic]").forEach((link) =>
  link.addEventListener("click", (event) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey ||
      submit.disabled
    )
      return;
    event.preventDefault();
    fields.hidden = false;
    if (next) next.hidden = true;
    topic.value = link.dataset.topic;
    updateTopic();
    feedback.textContent = "";
    fallback.hidden = true;
    if (location.hash !== "#contact") history.pushState(null, "", "#contact");
    form.scrollIntoView({ block: "center" });
    form.elements.namedItem("name").focus({ preventScroll: true });
  }),
);
function draft() {
  const data = new FormData(form);
  const text = ["message", "name", "company", "email"]
    .map((k) => data.get(k))
    .filter(Boolean)
    .join("\n\n");
  return (
    inbox +
    "?subject=" +
    encodeURIComponent("Aetheris | " + topic.value) +
    "&body=" +
    encodeURIComponent(text)
  );
}
for (const link of [fallback, direct])
  link.addEventListener("click", () => {
    link.href = draft();
  });
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled || fields.hidden) return;
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  const body = new URLSearchParams(new FormData(form));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  submit.disabled = true;
  fields.inert = true;
  feedback.textContent = "Sending…";
  fallback.hidden = true;
  try {
    const response = await fetch(form.action, {
      method: "POST",
      signal: controller.signal,
      headers: { Accept: "application/json" },
      body,
    });
    const data = await response.json();
    if (typeof data.message !== "string") throw new Error("Invalid response");
    if (response.ok && data.sent === true) {
      form.querySelector("#request-title").textContent =
        topic.value === "Enterprise AI Team Training"
          ? "Training inquiry sent"
          : "Request sent";
      const who = new FormData(form);
      next?.querySelectorAll('a[href^="https://cal.com/"]').forEach((a) => {
        const u = new URL(a.href);
        u.searchParams.set("name", String(who.get("name") || ""));
        u.searchParams.set("email", String(who.get("email") || ""));
        a.href = u.toString();
      });
      form.reset();
      fields.hidden = true;
      if (next && (data.next === "book" || data.next === "tools")) {
        next.querySelectorAll("[data-next]").forEach((el) => (el.hidden = el.dataset.next !== data.next));
        next.hidden = false;
      }
      direct.href = inbox;
    } else {
      fallback.hidden = false;
    }
    feedback.textContent = data.message;
  } catch {
    feedback.textContent =
      "We could not confirm delivery. Your text is still here. Please email or call us directly.";
    fallback.hidden = false;
  } finally {
    clearTimeout(timer);
    submit.disabled = false;
    fields.inert = false;
    feedback.focus({ preventScroll: true });
    feedback.scrollIntoView({ block: "nearest" });
  }
});

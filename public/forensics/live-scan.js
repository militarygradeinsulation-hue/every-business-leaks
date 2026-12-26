// Runs the visitor's own scan and shows only what the server found.
const form = document.getElementById("scan-form");
const result = document.getElementById("scan-result");
if (form && result) {
  const button = form.querySelector("button");
  const label = button.textContent;
  button.disabled = false;
  const make = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const link = (href, text, cls) => {
    const a = make("a", text, cls);
    a.href = href;
    return a;
  };
  const show = (...nodes) => {
    result.replaceChildren(...nodes);
    result.hidden = false;
  };
  const draw = (d) => {
    const time = make("p", `${d.host} · ${d.checks} checks · ${d.pages === 1 ? "1 page" : d.pages + " pages"} · ${d.seconds === 1 ? "1 second" : d.seconds + " seconds"}`, "scanmeta");
    const actions = make("div", null, "actions");
    if (!d.top) {
      actions.append(link("#audit", "Check the inside", "btn"), link("#ai-leaks", "See AI leaks", "guideLink"));
      show(time, make("h3", "We have no outside leak to show you."), make("p", "That is a good sign, not proof. This scan cannot see your CRM, your AI tools or your records. If a scan sees a possible private key, we email the warning only to an address at that website."), actions);
      return;
    }
    const list = make("dl");
    for (const [name, text] of [["What we saw", d.top.evidence], ["Why it matters", d.top.why], ["What to do", d.top.fix]]) list.append(make("dt", name), make("dd", text));
    actions.append(link("#audit", d.more.length ? "Get the full picture" : "Prove it with an audit", "btn"), link("#contact", "Ask about this result", "guideLink"));
    const nodes = [time, make("p", d.top.area, "scanarea"), make("h3", d.top.title), list];
    if (d.more.length) {
      const areas = [...new Set(d.more)].join(", ");
      nodes.push(make("p", `We found ${d.more.length} more in: ${areas}.`, "scanmore"));
    }
    nodes.push(make("p", "These are possible leaks. Ask the person who runs your website to confirm them.", "exposure-note"), actions);
    show(...nodes);
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    const start = performance.now();
    const clock = make("strong", "0:00", "scantimer");
    clock.setAttribute("aria-hidden", "true");
    show(clock, make("p", "We are reading what the public can see."));
    const tick = setInterval(() => {
      const s = Math.floor((performance.now() - start) / 1000);
      clock.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }, 250);
    try {
      const response = await fetch(form.action, { method: "POST", body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(60000) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "");
      draw(data);
    } catch (error) {
      const known = error instanceof Error && error.name === "Error" && error.message;
      show(make("h3", "No result."), make("p", known || "The scan did not finish. Please try again."), link("#contact", "Ask us to run it", "guideLink"));
    } finally {
      clearInterval(tick);
      button.disabled = false;
      button.textContent = label;
      result.focus({ preventScroll: true });
      result.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  });
}

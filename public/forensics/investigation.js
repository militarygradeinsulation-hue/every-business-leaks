// All case data and progress stay in this tab. The PDF uses the same source records.
const desk = document.querySelector("#case-console");
if (desk) {
  const panes = [...desk.querySelectorAll(".case-pane")];
  const buttons = [...desk.querySelectorAll("[data-record]")];
  const completed = new Set();
  const select = desk.querySelector("#case-select");
  const done = desk.querySelector("#case-done");
  const status = desk.querySelector("#case-live");
  const count = desk.querySelector("#case-count");
  const restart = desk.querySelector("#case-restart");
  const format = (key, value) =>
    key === "time" ? value + " h" : "$" + value.toLocaleString("en-US");
  const jump = (element) => {
    element.focus({ preventScroll: true });
    const r = element.getBoundingClientRect();
    if (r.top < 98 || r.bottom > innerHeight - 24)
      element.scrollIntoView({ block: "start" });
  };
  function update() {
    count.textContent = completed.size + " of " + panes.length + " found";
    restart.disabled = completed.size === 0;
    const totals = {};
    completed.forEach((p) => {
      const key = p.dataset.measure;
      totals[key] = (totals[key] || 0) + Number(p.dataset.amount);
    });
    desk.querySelectorAll("[data-total]").forEach((node) => {
      const key = node.dataset.total;
      const value = format(key, totals[key] || 0);
      if (node.textContent !== value) {
        node.textContent = value;
        if (
          node.animate &&
          !document.body.classList.contains("still") &&
          !matchMedia("(prefers-reduced-motion:reduce)").matches
        ) {
          node.animate(
            [
              { color: "#ff995c", transform: "translateY(-3px)" },
              { color: "#fff", transform: "none" },
            ],
            { duration: 540 },
          );
        }
      }
    });
    const bars = desk.querySelectorAll(".case-progress i");
    panes.forEach((p, i) => {
      const found = completed.has(p);
      const title = buttons[i].textContent.trim().slice(2);
      bars[i].classList.toggle("lit", i < completed.size);
      buttons[i].classList.toggle("checked", found);
      buttons[i].setAttribute("aria-label", title + (found ? ", found" : ""));
      select.options[i + 1].textContent =
        String(i + 1).padStart(2, "0") + " · " + title + (found ? " ✓" : "");
      p.querySelector(".case-task").hidden = found;
      p.querySelector(".case-finding").hidden = !found;
      p.querySelector("[data-next] span").textContent =
        completed.size === panes.length ? "Review findings" : "Next record";
    });
  }
  function show(panel, focus = true) {
    done.hidden = panel !== done;
    panes.forEach((p, i) => {
      p.hidden = p !== panel;
      buttons[i].setAttribute("aria-pressed", String(p === panel));
    });
    select.value = panel === done ? "" : panel.id;
    if (focus) jump(panel);
  }
  function navigate(panel) {
    // Use replaceState so six successive records don't trap the Back button.
    history.replaceState(history.state, "", "#" + panel.id);
    show(panel);
  }
  const practice = document.getElementById("practice");
  const report = document.getElementById("demo");
  const switches = [...document.querySelectorAll(".case-switch a")];
  function switchView(published) {
    report.hidden = !published;
    practice.hidden = published;
    switches.forEach((link) =>
      link.setAttribute(
        "aria-current",
        String(link.hash === (published ? "#demo" : "#investigation")),
      ),
    );
  }
  function followLink() {
    if (location.hash === "#demo" || location.hash === "#investigation") {
      switchView(location.hash === "#demo");
      document
        .getElementById("investigation")
        .scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    const target = panes.find((p) => "#" + p.id === location.hash);
    if (target || location.hash === "#case-done") {
      switchView(false);
      show(
        target || (completed.size === panes.length ? done : panes[0]),
        false,
      );
      desk.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  buttons.forEach((button, i) =>
    button.addEventListener("click", () => navigate(panes[i])),
  );
  select.addEventListener("change", () =>
    navigate(panes[select.selectedIndex - 1]),
  );
  panes.forEach((pane, index) => {
    pane.addEventListener("click", (event) => {
      const choice = event.target.closest("button");
      if (!choice) return;
      if (choice.hasAttribute("data-next")) {
        const next = [...panes.slice(index + 1), ...panes.slice(0, index)].find(
          (p) => !completed.has(p),
        );
        navigate(next || done);
        return;
      }
      if (completed.has(pane)) return;
      if (choice.dataset.answer === "false") {
        pane.querySelector("[role=status]").textContent =
          pane.querySelector("template").content.textContent;
        return;
      }
      completed.add(pane);
      update();
      const key = pane.dataset.measure;
      status.textContent =
        count.textContent +
        ". " +
        desk
          .querySelector('[data-total="' + key + '"]')
          .parentElement.innerText.replace(/\n/g, " ");
      jump(pane.querySelector(".case-finding"));
    });
  });
  restart.addEventListener("click", () => {
    completed.clear();
    desk
      .querySelectorAll(".case-help [role=status]")
      .forEach((n) => (n.textContent = ""));
    update();
    navigate(panes[0]);
    status.textContent = "Investigation restarted";
  });
  window.addEventListener("hashchange", followLink);
  switchView(location.hash === "#demo");
  desk.hidden = false;
  update();
  followLink();
}

// Demo investigation: add up the leaks as each file opens.
{
  const demo = document.querySelector("#demo");
  if (demo) {
    const clues = [...demo.querySelectorAll("details.clue")],
      sum = demo.querySelector(".demosum"),
      meter = demo.querySelector(".demometer i"),
      count = demo.querySelector(".democount span"),
      end = demo.querySelector(".demoend");
    const total = Number(sum.dataset.total) || 1;
    let shown = 0,
      raf = 0;
    const fmt = (n) => "$" + Math.round(n).toLocaleString("en-US");
    const update = () => {
      const open = clues.filter((c) => c.dataset.seen === "1");
      const target = open.reduce((a, c) => a + Number(c.dataset.impact), 0);
      count.textContent = open.length;
      meter.style.width = ((target / total) * 100).toFixed(1) + "%";
      end.hidden = open.length < clues.length;
      cancelAnimationFrame(raf);
      if (
        document.body.classList.contains("still") ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        shown = target;
        sum.textContent = fmt(shown);
        return;
      }
      const from = shown,
        start = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - start) / 700);
        shown = from + (target - from) * (1 - Math.pow(1 - k, 3));
        sum.textContent = fmt(shown);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    clues.forEach((c) =>
      c.addEventListener("toggle", () => {
        if (c.open && c.dataset.seen !== "1") {
          c.dataset.seen = "1";
          update();
        }
      }),
    );
  }
}

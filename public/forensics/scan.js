// Replays one real scan 8 times faster than it ran. Without JavaScript, the finished scan shows.
const box = document.querySelector(".scanbox");
if (box) {
  const total = Number(box.dataset.seconds);
  const face = box.querySelector(".scanclock>span");
  const button = box.querySelector("button");
  const steps = [...box.querySelectorAll("li")];
  let frame = 0;
  const show = (s) => {
    face.textContent = Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
    steps.forEach((li) => li.classList.toggle("on", s >= Number(li.dataset.at)));
  };
  const play = () => {
    cancelAnimationFrame(frame);
    const start = performance.now();
    const tick = (now) => {
      const s = Math.min(total, ((now - start) / 1000) * 8);
      show(s);
      if (s < total) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  button.hidden = false;
  button.addEventListener("click", play);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      play();
    }, { threshold: 0.4 });
    seen.observe(box);
  }
}

/** Independent intro controller.
 * Runs before WebGL initializes, so Android GPU or animation failures
 * can never leave the full-screen intro visible indefinitely.
 */
export const INTRO_MAX_VISIBLE_MS = 3600;
export const INTRO_COUNTER_MS = 1300;

export function initializeIntroController(doc: Document = document): () => void {
  const intro = doc.querySelector<HTMLElement>(".intro");
  if (!intro) return () => {};

  const view = doc.defaultView;
  const skip = intro.querySelector<HTMLButtonElement>(".intro-skip");
  const counter = intro.querySelector<HTMLElement>("#introN");
  const startedAt = Date.now();
  let closed = false;
  let frame = 0;
  let fallback = 0;

  const teardown = () => {
    if (fallback && view) view.clearTimeout(fallback);
    if (frame && view) view.cancelAnimationFrame(frame);
    skip?.removeEventListener("click", onSkip);
    intro.removeEventListener("animationend", onAnimationEnd);
    intro.removeEventListener("animationcancel", onAnimationEnd);
    doc.removeEventListener("visibilitychange", onVisibility);
    doc.removeEventListener("keydown", onKeyDown);
  };

  const dismiss = () => {
    if (closed) return;
    closed = true;
    teardown();
    // Remove the blocking layer entirely rather than relying on clip-path.
    intro.remove();
  };

  const onSkip = (event: MouseEvent) => {
    event.preventDefault();
    dismiss();
  };
  const onAnimationEnd = (event: Event) => {
    if (event.target === intro && (event as AnimationEvent).animationName === "introOut") dismiss();
  };
  const onVisibility = () => {
    if (!doc.hidden && Date.now() - startedAt >= INTRO_MAX_VISIBLE_MS) dismiss();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") dismiss();
  };

  skip?.addEventListener("click", onSkip);
  intro.addEventListener("animationend", onAnimationEnd);
  intro.addEventListener("animationcancel", onAnimationEnd);
  doc.addEventListener("visibilitychange", onVisibility);
  doc.addEventListener("keydown", onKeyDown);

  // Accessibility: no motion for users who request reduced motion.
  if (view?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    dismiss();
    return teardown;
  }

  // The animated 000 -> 100 counter is independent of the Three.js runtime.
  const updateCounter = () => {
    if (closed || !view || !counter) return;
    const fraction = Math.min(1, (Date.now() - startedAt) / INTRO_COUNTER_MS);
    counter.textContent = String(Math.round(fraction * 100)).padStart(3, "0");
    if (fraction < 1) frame = view.requestAnimationFrame(updateCounter);
  };
  if (counter && view?.requestAnimationFrame) frame = view.requestAnimationFrame(updateCounter);

  // Failsafe for stalled CSS animations, throttled Android WebViews, and GPU issues.
  // This timer starts before any heavy WebGL/particle loading.
  if (view) fallback = view.setTimeout(dismiss, INTRO_MAX_VISIBLE_MS);
  else dismiss();

  return () => {
    if (!closed) {
      closed = true;
      teardown();
    }
  };
}

export function initDrawOn(selector = '[data-draw-on]'): () => void {
  const targets = document.querySelectorAll<HTMLElement>(selector);
  if (!targets.length) return () => {};

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach((el) => el.classList.add('is-drawn'));
    return () => {};
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-drawn'));
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-drawn');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.35 },
  );

  targets.forEach((el) => io.observe(el));

  return () => io.disconnect();
}
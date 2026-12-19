export function initCountUp(): () => void {
  const els = document.querySelectorAll<HTMLElement>('[data-count-up]');
  if (!els.length) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setFinal = (el: HTMLElement): void => {
    const target = Number(el.dataset.countUp);
    if (Number.isFinite(target)) el.textContent = String(target);
  };

  if (prefersReduced) {
    els.forEach(setFinal);
    return () => {};
  }

  if (!('IntersectionObserver' in window)) {
    els.forEach(setFinal);
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        const target = Number(el.dataset.countUp);
        if (!Number.isFinite(target)) {
          io.unobserve(el);
          continue;
        }

        const duration = 900;
        const start = performance.now();

        const tick = (now: number): void => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = String(Math.round(eased * target));
          if (t < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
        io.unobserve(el);
      }
    },
    { threshold: 0.4 },
  );

  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
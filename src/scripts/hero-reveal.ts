export function initHeroReveal(): () => void {
  const lines = document.querySelectorAll<HTMLElement>('.hero__line > span');
  if (!lines.length) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    lines.forEach((el) => {
      el.style.transform = 'none';
    });
    return () => {};
  }

  const animations: Animation[] = [];

  const run = (): void => {
    lines.forEach((el, index) => {
      const anim = el.animate(
        [
          { transform: 'translateY(110%)' },
          { transform: 'translateY(0)' },
        ],
        {
          duration: 700,
          delay: index * 60,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'both',
        },
      );
      animations.push(anim);
    });
  };

  // Wait for fonts (capped) so we don't animate while fallback font is measured.
  const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
  if (fonts && fonts.ready) {
    let fired = false;
    const fire = (): void => {
      if (fired) return;
      fired = true;
      run();
    };
    Promise.race([
      fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 700)),
    ]).then(fire);
  } else {
    run();
  }

  return () => {
    animations.forEach((a) => a.cancel());
  };
}
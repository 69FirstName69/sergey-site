import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

let lenisInstance: Lenis | null = null;
let scrollTriggerRegistered = false;

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function ensureScrollTrigger(): void {
  if (scrollTriggerRegistered) return;
  gsap.registerPlugin(ScrollTrigger);
  scrollTriggerRegistered = true;
}

export function initSmoothScroll(): () => void {
  if (lenisInstance) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPointerFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (prefersReduced || !isPointerFine) {
    return () => {};
  }

  ensureScrollTrigger();

  const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  lenisInstance = lenis;

  lenis.on('scroll', ScrollTrigger.update);

  const tickerFn = (time: number): void => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  const anchors = document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
  const handlers: Array<{ el: HTMLAnchorElement; fn: (e: Event) => void }> = [];

  anchors.forEach((a) => {
    const fn = (e: Event): void => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -80 });
    };
    a.addEventListener('click', fn);
    handlers.push({ el: a, fn });
  });

  const cleanup = (): void => {
    gsap.ticker.remove(tickerFn);
    handlers.forEach(({ el, fn }) => el.removeEventListener('click', fn));
    lenis.destroy();
    lenisInstance = null;
  };

  window.addEventListener('beforeunload', cleanup);
  return cleanup;
}
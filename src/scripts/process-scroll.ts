import gsap from 'gsap';
import { ensureScrollTrigger } from './smooth-scroll';

export function initProcessScroll(): () => void {
  const stage = document.querySelector<HTMLElement>('[data-process-stage]');
  if (!stage) return () => {};

  ensureScrollTrigger();

  const mm = gsap.matchMedia();

  // Desktop: pin + scrub. Only when user hasn't asked for reduced motion.
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: '+=250%',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    tl.to('[data-line="1"]', { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);
    tl.to('[data-node="1"]', { opacity: 1, duration: 0.5 }, 0);
    tl.to('[data-step="1"]', { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, 0);

    tl.to('[data-line="2"]', { strokeDashoffset: 0, ease: 'none', duration: 1 }, 1);
    tl.to('[data-node="2"]', { opacity: 1, duration: 0.5 }, 1);
    tl.to('[data-step="2"]', { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, 1);

    tl.to('[data-line="3"]', { strokeDashoffset: 0, ease: 'none', duration: 1 }, 2);
    tl.to('[data-node="3"]', { opacity: 1, duration: 0.5 }, 2);
    tl.to('[data-step="3"]', { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, 2);

    tl.to('[data-node="4"]', { opacity: 1, duration: 0.5 }, 3);
    tl.to('[data-step="4"]', { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, 3);

    return () => {
      tl.kill();
    };
  });

  // Mobile / tablet: sequential reveal via IntersectionObserver, no pin.
  mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    const steps = document.querySelectorAll<HTMLElement>('.step');
    if (!steps.length) return () => {};

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.3 },
    );

    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  });

  return () => {
    mm.revert();
  };
}
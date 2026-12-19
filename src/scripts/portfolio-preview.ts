interface PreviewConfig {
  threshold: number;
  dwellMs: number;
}

const DEFAULT_CONFIG: PreviewConfig = {
  threshold: 0.5,
  dwellMs: 200,
};

export function initPortfolioPreviews(config: Partial<PreviewConfig> = {}): void {
  const { threshold, dwellMs } = { ...DEFAULT_CONFIG, ...config };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cards = document.querySelectorAll<HTMLElement>('[data-preview-url]');
  if (!cards.length) return;

  const mountFor = (card: HTMLElement, url: string): void => {
    if (card.classList.contains('has-iframe')) return;
    card.classList.add('has-iframe');

    const preview = card.querySelector<HTMLElement>('.card__preview');
    if (!preview) return;

    const iframe = document.createElement('iframe');
    iframe.className = 'card__iframe';
    iframe.loading = 'lazy';
    iframe.src = url;
    iframe.title = card.getAttribute('data-preview-title') || 'Превью концепта';
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    iframe.setAttribute('referrerpolicy', 'no-referrer');

    iframe.addEventListener('load', () => {
      requestAnimationFrame(() => {
        iframe.style.opacity = '1';
      });
    });

    preview.appendChild(iframe);
  };

  const observe = (): void => {
    cards.forEach((card) => {
      const url = card.getAttribute('data-preview-url');
      if (!url) return;

      let timer = 0;

      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.intersectionRatio >= threshold) {
              timer = window.setTimeout(() => {
                mountFor(card, url);
              }, dwellMs);
              io.disconnect();
            }
          }
        },
        { threshold: [threshold] },
      );

      io.observe(card);
    });
  };

  const kickoff = (): void => {
    observe();
  };

  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
    .requestIdleCallback;

  if (typeof idle === 'function') {
    idle.call(window, kickoff, { timeout: 2000 });
  } else {
    window.setTimeout(kickoff, 600);
  }
}
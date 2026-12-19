let initialized = false;

export function initFaq(): void {
  if (initialized) return;
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-faq-item]'));
  if (items.length === 0) return;
  initialized = true;

  items.forEach((item) => {
    const btn = item.querySelector<HTMLButtonElement>('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const wasOpen = item.hasAttribute('data-open');
      items.forEach((other) => {
        other.removeAttribute('data-open');
        other.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.setAttribute('data-open', '');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
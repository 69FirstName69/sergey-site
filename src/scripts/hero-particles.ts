interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

const MAX_PARTICLES = 120;
const PIXELS_PER_PARTICLE = 14000;
const DRIFT_FACTOR = 0.06;

export function startHeroParticles(canvasId: string): () => void {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) return () => {};

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let particles: Particle[] = [];
  let rafId = 0;
  let paused = false;
  let lastTime = 0;

  const spawn = () => {
    const area = width * height;
    const count = Math.min(MAX_PARTICLES, Math.max(20, Math.round(area / PIXELS_PER_PARTICLE)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16,
      radius: Math.random() * 1.2 + 0.3,
      alpha: Math.random() * 0.5 + 0.25,
    }));
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    spawn();
  };

  const frame = (now: number) => {
    if (!paused) {
      const delta = Math.min(now - lastTime, 32);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx * delta * DRIFT_FACTOR;
        p.y += p.vy * delta * DRIFT_FACTOR;

        if (p.x < -5) p.x = width + 5;
        if (p.x > width + 5) p.x = -5;
        if (p.y < -5) p.y = height + 5;
        if (p.y > height + 5) p.y = -5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(168, 199, 250, ${p.alpha})`;
        ctx.fill();
      }
    }
    rafId = requestAnimationFrame(frame);
  };

  const onVisibility = () => {
    paused = document.hidden;
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  lastTime = performance.now();
  rafId = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
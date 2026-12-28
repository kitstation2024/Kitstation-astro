export function animateSoftwareStars(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('.sw-stars-canvas');
  const stage = root.querySelector<HTMLElement>('.sw-statement-stage');
  const section = root.querySelector<HTMLElement>('.sw-statement');
  const context = canvas?.getContext('2d');
  if (!canvas || !stage || !section || !context) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const palette = ['0,85,255', '126,49,222', '29,123,240', '0,147,168', '192,133,19', '193,56,163'];
  const stars = Array.from({ length: 160 }, (_, i) => ({
    x: (((i * 73 + 17) % 997) / 997 - .5) * 2.5,
    y: (((i * 137 + 43) % 991) / 991 - .5) * 2.5,
    depth: .15 + ((i * 31) % 157) / 157 * 1.85,
    radius: .55 + (i % 5) * .22,
    phase: i * 1.7,
    color: palette[i % palette.length],
  }));
  let width = 1;
  let height = 1;
  let frame = 0;
  let visible = false;

  const paint = () => {
    frame = 0;
    // Position, depth and brightness depend only on scroll, never on time.
    // Scrolling back restores the same field; stopping freezes every star.
    const bounds = section.getBoundingClientRect();
    const distance = motion.matches ? 0 : Math.max(0, Math.min(bounds.height, window.innerHeight - bounds.top));
    const travel = distance * .0024;
    context.clearRect(0, 0, width, height);
    stars.forEach(star => {
      const depth = .12 + ((star.depth - .12 - travel) % 1.88 + 1.88) % 1.88;
      const x = width * .5 + star.x * width * .52 / depth;
      const y = height * .5 + star.y * height * .52 / depth;
      if (x < -20 || x > width + 20 || y < -20 || y > height + 20) return;
      const edgeFade = Math.min(1, x / 90, (width - x) / 90, y / 70, (height - y) / 70);
      const depthFade = Math.min(1, (2 - depth) * 2);
      const twinkle = motion.matches ? .7 : .65 + Math.sin(distance * .007 + star.phase) * .25;
      const alpha = Math.min(1, Math.max(0, edgeFade * depthFade * twinkle * 1.4));
      const radius = Math.min(3, star.radius / Math.sqrt(depth));
      const rgb = star.color;
      const halo = context.createRadialGradient(x, y, 0, x, y, radius * 5);
      halo.addColorStop(0, `rgba(${rgb},${alpha * .72})`);
      halo.addColorStop(.3, `rgba(${rgb},${alpha * .24})`);
      halo.addColorStop(1, `rgba(${rgb},0)`);
      context.fillStyle = halo;
      context.beginPath();
      context.arc(x, y, radius * 5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = `rgba(${rgb},${alpha})`;
      context.beginPath();
      context.arc(x, y, radius * .65, 0, Math.PI * 2);
      context.fill();
    });
  };
  const sync = () => {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(paint);
  };
  const resize = () => {
    const bounds = stage.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  const visibilityObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  });
  visibilityObserver.observe(stage);
  window.addEventListener('scroll', sync, { passive: true });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  resize();
  stage.classList.add('has-animated-stars');
  if (import.meta.hot) import.meta.hot.dispose(() => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    window.removeEventListener('scroll', sync);
    document.removeEventListener('visibilitychange', sync);
    motion.removeEventListener('change', sync);
  });
}

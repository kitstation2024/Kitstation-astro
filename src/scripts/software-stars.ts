export function animateSoftwareStars(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('.sw-stars-canvas');
  const stage = root.querySelector<HTMLElement>('.sw-statement-stage');
  const context = canvas?.getContext('2d');
  if (!canvas || !stage || !context) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stars = Array.from({ length: 160 }, (_, i) => ({
    x: (((i * 73 + 17) % 997) / 997 - .5) * 2.5,
    y: (((i * 137 + 43) % 991) / 991 - .5) * 2.5,
    depth: .15 + ((i * 31) % 157) / 157 * 1.85,
    radius: .55 + (i % 5) * .22,
    phase: i * 1.7,
    purple: i % 3 === 0,
  }));
  let width = 1;
  let height = 1;
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let visible = false;
  let pointerX = 0;
  let pointerY = 0;
  let offsetX = 0;
  let offsetY = 0;

  const paint = (delta: number) => {
    elapsed += delta;
    context.clearRect(0, 0, width, height);
    offsetX += (pointerX - offsetX) * .04;
    offsetY += (pointerY - offsetY) * .04;
    stars.forEach(star => {
      if (!motion.matches) {
        // Perspective makes the field travel towards the viewer, rather than
        // only blinking in place. Each particle wraps beyond the visible edges.
        star.depth -= delta * .11;
        if (star.depth < .12) star.depth += 1.88;
      }
      const x = width * .5 + star.x * width * .52 / star.depth + offsetX / star.depth;
      const y = height * .5 + star.y * height * .52 / star.depth + offsetY / star.depth;
      if (x < -20 || x > width + 20 || y < -20 || y > height + 20) return;
      const edgeFade = Math.min(1, x / 90, (width - x) / 90, y / 70, (height - y) / 70);
      const depthFade = Math.min(1, (2 - star.depth) * 2);
      const twinkle = motion.matches ? .7 : .65 + Math.sin(elapsed * 1.8 + star.phase) * .25;
      const alpha = Math.max(0, edgeFade * depthFade * twinkle);
      const radius = Math.min(3, star.radius / Math.sqrt(star.depth));
      const rgb = star.purple ? '184,128,225' : '226,224,153';
      const halo = context.createRadialGradient(x, y, 0, x, y, radius * 5);
      halo.addColorStop(0, `rgba(${rgb},${alpha * .55})`);
      halo.addColorStop(.3, `rgba(${rgb},${alpha * .16})`);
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
  const tick = (time: number) => {
    frame = 0;
    if (!visible || document.hidden || motion.matches) return;
    const delta = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
    previousTime = time;
    paint(delta);
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    if (motion.matches) { paint(0); return; }
    if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const resize = () => {
    const bounds = stage.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint(0);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  const visibilityObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  });
  visibilityObserver.observe(stage);
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || motion.matches) return;
    const bounds = stage.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / width - .5) * 28;
    pointerY = ((event.clientY - bounds.top) / height - .5) * 20;
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  resize();
  stage.classList.add('has-animated-stars');
  if (import.meta.hot) import.meta.hot.dispose(() => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', sync);
    motion.removeEventListener('change', sync);
  });
}

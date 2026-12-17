(() => {
  const bay = document.querySelector('.hero .bay');
  const video = bay?.querySelector('video');
  if (!video) return;

  const motion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  const enabled = () => motion.matches && !video.paused && !video.ended && !video.hidden && !document.hidden;
  let frame = null, x, y;

  function tilt(rx, ry) {
    bay.style.setProperty('--rx', rx + 'deg');
    bay.style.setProperty('--ry', ry + 'deg');
  }

  function reset() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    tilt(0, 0);
  }

  function angle(fraction) {
    return Math.max(-4, Math.min(4, (fraction - 0.5) * 8));
  }

  function render() {
    frame = null;
    if (!enabled()) return reset();
    const rect = bay.getBoundingClientRect();
    if (!rect.width || !rect.height) return reset();
    tilt(-angle((y - rect.top) / rect.height), angle((x - rect.left) / rect.width));
  }

  bay.addEventListener('pointermove', event => {
    if (!enabled() || !['mouse', 'pen'].includes(event.pointerType)) return;
    x = event.clientX;
    y = event.clientY;
    if (frame === null) frame = requestAnimationFrame(render);
  }, { passive: true });

  for (const type of ['pointerleave', 'pointercancel']) bay.addEventListener(type, reset);
  for (const type of ['pause', 'ended', 'error', 'emptied']) video.addEventListener(type, reset);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  motion.addEventListener('change', reset);
  reset();
})();

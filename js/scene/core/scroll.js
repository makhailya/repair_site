/** Native scroll geometry, not accumulated wheel deltas. No scroll interception. */
export function clampProgress(value) {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

export function scrollProgress(heroTop, servicesTop) {
  return clampProgress(-heroTop / Math.max(1, servicesTop - heroTop));
}

export function smoothStep(value) {
  const x = clampProgress(value);
  return x*x*(3-2*x);
}

export function createScrollController(hero, services, onChange, onRefresh = null) {
  let progress = 0;
  let disposed = false;
  function refresh() {
    if (disposed) return progress;
    const next = scrollProgress(hero.getBoundingClientRect().top, services.getBoundingClientRect().top);
    if (progress !== next) {
      progress = next;
      onChange(next);
    }
    onRefresh?.();
    return progress;
  }
  window.addEventListener('scroll', refresh, {passive:true});
  window.addEventListener('resize', refresh, {passive:true});
  window.addEventListener('orientationchange', refresh, {passive:true});
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(refresh) : null;
  ro?.observe(hero);
  ro?.observe(services);
  refresh();
  return {
    get progress(){return progress;}, refresh,
    dispose(){
      if(disposed)return;disposed=true;
      window.removeEventListener('scroll',refresh);
      window.removeEventListener('resize',refresh);
      window.removeEventListener('orientationchange',refresh);
      ro?.disconnect();
    }
  };
}

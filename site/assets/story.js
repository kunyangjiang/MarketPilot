/* 故事页：页头底边的阅读进度线；打印时展开收起的资料来源。只读滚动位置，不记录、不上传任何东西。 */
addEventListener('beforeprint', () => document.querySelectorAll('.s-srcd').forEach(d => { d.open = true; }));
(function () {
  const bar = document.querySelector('.s-prog i'), body = document.querySelector('.s-body');
  if (!bar || !body) return;
  let ticking = false;
  function update() {
    ticking = false;
    const r = body.getBoundingClientRect(), h = r.height - innerHeight * 0.6;
    const p = h > 0 ? Math.min(1, Math.max(0, -r.top / h)) : 1;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();

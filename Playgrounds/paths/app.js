// Paths playground — renders the path cards from data.js and makes the
// category buttons selectable. Shared behaviour is in shared/shell.js
(function () {
  const { card, reveal, $, $$ } = window.Skills;
  $('#cards').innerHTML = (window.CARDS || []).map(card).join('');
  reveal();

  // Background shapes turn slowly (one turn every 150s) and a little more as the
  // page scrolls — the live page's ql.animatedPathShapes. The top shape starts at 90°.
  const shapes = $$('.paths-wrapper > .paths-shape');
  if (shapes.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let t0;
    const spin = now => {
      t0 ??= now;
      const deg = window.scrollY * 0.03 + ((now - t0) % 150000) / 150000 * 360;
      shapes.forEach(s => { s.style.transform = `rotate(${deg + (s.classList.contains('top-full') ? 90 : 0)}deg)`; });
      requestAnimationFrame(spin);
    };
    requestAnimationFrame(spin);
  }

  // Categories: one at a time, click again to clear. The live page reloads with
  // ?pathslistid=…; the playground only shows the selected state.
  const blocks = $$('.category-block');
  blocks.forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const on = !b.classList.contains('active');
    blocks.forEach(x => { x.classList.remove('active'); x.removeAttribute('aria-current'); });
    if (on) { b.classList.add('active'); b.setAttribute('aria-current', 'true'); }
  }));
})();

(function () {
  const { esc, $ } = window.Skills;
  const s = Flow.get();
  const { have, learn, total } = analyse(s.role);
  $('#stepper').innerHTML = Flow.stepper(3);
  const hasDocs = Object.keys(s.docs).length;
  $('#summary').innerHTML = `
    <h1>Target role: <span class="role">${esc(s.role)}</span></h1>
    <p class="headline-small">You already show ${have.length} of the ${total} skills employers most often ask for.<br>Here's what to focus on next.</p>
    <p class="body-medium src">${hasDocs ? 'Based on uploaded ' + Object.keys(s.docs).map(k => k.toLowerCase()).join(', ') + '.' : 'Based on a sample profile.'} Missing something?
      <a href="portfolio-upload.html">Add more documents</a> or <a href="goals.html?edit=1">adjust your target role.</a></p>`;

  const tagChip = t => t === 'high' ? '<span class="tag"><span class="ms">local_fire_department</span>High demand</span>'
    : t === 'standout' ? '<span class="tag"><span class="ms">star</span>Stands out</span>' : '';
  $('#learn').innerHTML = learn.map((k, i) => `
    <div class="learn-item${i === 0 ? ' open' : ''}">
      <button class="learn-head" aria-expanded="${i === 0}">
        <span class="rank">#${i + 1}</span><span class="name">${esc(k.name)}</span>${tagChip(k.tag)}
        <span class="ms chev">expand_more</span>
      </button>
      <div class="learn-body"><div class="inner">
        <p class="body-small">${k.pct}% of employers ask for this</p>
        <div class="level"><span class="body-small">Your level:</span>
          <div class="bar" role="progressbar" aria-valuenow="${Math.round(k.lvl * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(k.lvl * 100)}%"></i></div></div>
        <a class="btn btn-tonal btn-small" href="catalog.html">Find ${esc(k.name.split(' (')[0])} courses</a>
      </div></div>
    </div>`).join('');
  document.querySelectorAll('.learn-head').forEach(b => b.addEventListener('click', () => {
    const it = b.parentElement, open = !it.classList.contains('open');
    document.querySelectorAll('.learn-item').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', false); });
    it.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
  }));
  $('#have').innerHTML = have.map(k => `<a class="have-item" href="catalog.html" title="Explore ${esc(k.name)} in the catalog"><span>${esc(k.name)}</span><span class="ms">open_in_new</span></a>`).join('');
})();

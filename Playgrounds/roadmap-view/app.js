// Roadmap view: read-only summary plus an editable gaps table. Progress is the share of gaps marked Done.
(function () {
  const R = window.Roadmaps, esc = R.esc, $ = s => document.querySelector(s);
  if (!R.signedIn()) { location.replace('roadmaps.html'); return; }
  R.storageNotice($('#notices'));
  const id = new URLSearchParams(location.search).get('id');
  const rm = id ? R.get(id) : null;
  const view = $('#view');

  if (!rm) {
    document.title = 'Roadmap not found | Google Skills (playground)';
    view.innerHTML = `<section class="rm-card rm-nf" aria-labelledby="nf-h"><h1 id="nf-h" tabindex="-1">We could not find that roadmap</h1>
      <p class="body-large rm-lede">It may have been deleted, or it was saved in a different browser.</p>
      <a class="btn btn-filled btn-medium" href="roadmaps.html">Back to plans</a></section>`;
    $('#nf-h').focus();
    return;
  }

  const TYPE = { class: 'Class', job: 'Job', other: 'Other' };
  document.title = `${rm.title} | Google Skills (playground)`;
  view.innerHTML = `
    <a class="rm-backlink" href="roadmaps.html"><span class="ms" aria-hidden="true">arrow_back</span>Back to plans</a>
    <h1 id="page-h1" tabindex="-1">${esc(rm.title)}</h1>
    <section class="rm-card rm-sum" aria-labelledby="sum-h">
      <h2 id="sum-h" class="rm-sr">Summary</h2>
      <dl class="rm-dl">
        <div><dt>Target type</dt><dd>${TYPE[rm.targetType] || 'Other'}</dd></div>
        <div><dt>Current stage</dt><dd>${esc(rm.stage)}</dd></div>
        <div><dt>Timeline</dt><dd>${esc(rm.timeline)}</dd></div>
        <div><dt>Last updated</dt><dd>${esc(R.fmtDate(rm.updatedAt))}</dd></div>
        <div class="wide"><dt>Target roles</dt><dd>${rm.roles.map(esc).join(', ') || 'None'}</dd></div>
        <div class="wide"><dt>Uploaded files</dt><dd>${rm.uploads.length ? `<ul>${rm.uploads.map(u => `<li>${esc(u.name)} <span class="rm-kind">(${esc(u.kind)})</span></li>`).join('')}</ul>` : 'None added'}</dd></div>
        ${rm.links.length ? `<div class="wide"><dt>Sources</dt><dd><ul>${rm.links.map(l => `<li class="rm-url">${esc(l)}</li>`).join('')}</ul></dd></div>` : ''}
      </dl>
      <div class="rm-prog">
        <p class="title-medium" id="prog-h">Progress</p>
        <div class="rm-progress"><div class="rm-bar" id="bar" role="progressbar" aria-labelledby="prog-h" aria-valuemin="0" aria-valuemax="100"><i></i></div><span class="rm-pct" id="pct"></span></div>
        <p class="body-small rm-hint" id="prog-note"></p>
      </div>
    </section>
    <div id="gaps" class="rm-gaps"></div>
    <div class="rm-actions rm-bottom">
      <a class="btn btn-filled btn-medium" href="roadmap-new.html?id=${encodeURIComponent(rm.id)}"><span class="ms" aria-hidden="true">edit</span>Edit inputs</a>
      <button type="button" class="btn btn-outlined btn-medium" id="del"><span class="ms" aria-hidden="true">delete</span>Delete</button>
      <a class="btn btn-text btn-medium" href="roadmaps.html">Back to plans</a>
    </div>`;

  function updateProgress() {
    const p = R.progress(rm), done = rm.gaps.filter(g => g.status === 'Done').length;
    $('#bar').setAttribute('aria-valuenow', p); $('#bar i').style.width = p + '%'; $('#pct').textContent = p + '%';
    $('#prog-note').textContent = `${done} of ${rm.gaps.length} skills marked Done. Select a status in the table to update it.`;
  }
  R.renderGaps($('#gaps'), {
    role: rm.roles[0] || rm.title, gaps: rm.gaps,
    onChange: () => { rm.updatedAt = new Date().toISOString(); R.upsert(rm); updateProgress(); },
  });
  updateProgress();

  $('#del').addEventListener('click', async e => {
    if (await R.confirmDelete(rm, e.currentTarget)) { R.remove(rm.id); R.flash(`Deleted ${rm.title}`); location.href = 'roadmaps.html'; }
  });
  $('#page-h1').focus();
})();

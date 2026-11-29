// Portfolio upload: a simulated upload (nothing leaves the browser, files are not read).
(function () {
  const { esc, $, $$ } = window.Skills;
  $('#stepper').innerHTML = Flow.stepper(2);
  const DOCS = [
    { id: 'Resume', desc: 'Resume: work experience and listed skills', req: true },
    { id: 'Transcript', desc: 'Transcript: courses you\'ve taken' },
    { id: 'Syllabi', desc: 'Syllabi: topics and tools covered in your classes' },
    { id: 'Other', desc: 'Other: portfolios, certificates, etc' },
  ];
  const urls = {}; // object URLs for files picked in this page view only
  let pending;
  const input = $('#file-input');

  const row = d => {
    const f = Flow.get().docs[d.id];
    return `<div class="doc-row${f ? ' done' : ''}" data-id="${d.id}">
      <span class="ms check">${f ? 'check_circle' : 'radio_button_unchecked'}</span>
      <span class="doc-desc body-medium">${esc(d.desc)}</span>
      ${f ? `<span class="doc-name">${esc(f)}</span>
        <button class="btn btn-outlined btn-small" data-act="view">View</button>
        <button class="icon-btn" data-act="del" aria-label="Delete ${esc(f)}"><span class="ms">delete</span></button>`
      : `<button class="btn btn-outlined btn-small" data-act="up">Upload</button>`}
    </div>`;
  };
  const render = () => {
    $('#doc-required').innerHTML = DOCS.filter(d => d.req).map(row).join('');
    $('#doc-optional').innerHTML = DOCS.filter(d => !d.req).map(row).join('');
    const ok = !!Flow.get().docs.Resume, next = $('#next');
    next.classList.toggle('is-disabled', !ok); next.setAttribute('aria-disabled', !ok);
    $('#sample').hidden = ok;
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const id = b.closest('.doc-row').dataset.id, act = b.dataset.act;
    if (act === 'up') { pending = id; input.value = ''; input.click(); }
    if (act === 'del') { const d = { ...Flow.get().docs }; delete d[id]; delete urls[id]; Flow.set({ docs: d }); render(); Flow.toast('File removed'); }
    if (act === 'view') urls[id] ? window.open(urls[id], '_blank') : Flow.toast('Preview is not available for this sample file in the prototype');
  });
  input.addEventListener('change', () => {
    const f = input.files[0]; if (!f) return;
    urls[pending] = URL.createObjectURL(f);
    Flow.set({ docs: { ...Flow.get().docs, [pending]: f.name } }); render();
  });
  $('#sample').addEventListener('click', () => { Flow.set({ docs: { ...Flow.get().docs, Resume: 'Resume.pdf' } }); render(); });
  $('#next').addEventListener('click', e => { if ($('#next').classList.contains('is-disabled')) { e.preventDefault(); Flow.toast('Upload your resume to continue'); } });
  render();
})();

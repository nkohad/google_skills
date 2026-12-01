// Plans list: signed-out prompt, empty state, saved roadmap cards and the delete dialog.
(function () {
  const R = window.Roadmaps, $ = s => document.querySelector(s), esc = R.esc;
  const content = $('#content'), newBtn = $('#new-btn'), h1 = $('#page-h1');

  // First visit with empty storage: seed two sample roadmaps
  if (R.load() === null) {
    R.save((window.SEED_ROADMAPS || []).map((r, i) => ({ ...r, id: R.uid(), gaps: r.gaps.map(g => ({ ...g })) })));
  }
  R.storageNotice($('#notices'));

  const TYPE = { class: ['school', 'Class'], job: ['work', 'Job'], other: ['flag', 'Other'] };

  function card(r) {
    const p = R.progress(r), [icon, label] = TYPE[r.targetType] || TYPE.other;
    return `<li class="rm-plan" data-id="${esc(r.id)}">
      <div class="rm-plan-main">
        <h2 class="title-large">${esc(r.title)}</h2>
        <ul class="rm-meta">
          <li><span class="ms" aria-hidden="true">${icon}</span><span class="rm-sr">Target type: </span>${label}</li>
          <li><span class="ms" aria-hidden="true">flag_circle</span><span class="rm-sr">Current stage: </span>${esc(r.stage)}</li>
          <li><span class="ms" aria-hidden="true">schedule</span>Updated${esc(R.fmtDate(r.updatedAt))}</li>
        </ul>
        <div class="rm-progress">
          <div class="rm-bar" role="progressbar" aria-label="Progress for ${esc(r.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><i style="width:${p}%"></i></div>
          <span class="rm-pct">${p}%</span>
        </div>
      </div>
      <div class="rm-plan-actions">
        <a class="btn btn-filled" href="roadmap-view.html?id=${encodeURIComponent(r.id)}" aria-label="Open ${esc(r.title)}">Open</a>
        <button type="button" class="icon-btn rm-del" data-id="${esc(r.id)}" aria-label="Delete ${esc(r.title)}"><span class="ms" aria-hidden="true">delete</span></button>
      </div>
    </li>`;
  }

  function render() {
    const signed = R.signedIn(), list = R.load() || [];
    newBtn.hidden = !signed || !list.length;
    if (!signed) {
      content.innerHTML = `<section class="rm-card rm-empty" aria-labelledby="si-h">
        <span class="ms" aria-hidden="true">lock</span>
        <h2 id="si-h">Sign in to build and save roadmaps</h2>
        <p class="body-large">Your roadmaps are saved to your account, so you can come back and continue later.</p>
        <button type="button" class="btn btn-filled btn-medium" id="signin">Sign in</button></section>`;
    } else if (!list.length) {
      content.innerHTML = `<section class="rm-card rm-empty" aria-labelledby="em-h">
        <span class="ms" aria-hidden="true">route</span>
        <h2 id="em-h">No roadmaps yet</h2>
        <p class="body-large">Start with a class, a job title or any goal. It takes about two minutes.</p>
        <a class="btn btn-filled btn-medium" href="goals.html"><span class="ms" aria-hidden="true">add</span>New roadmap</a></section>`;
    } else {
      content.innerHTML = `<h2 class="rm-sr" id="list-h">Your roadmaps</h2><ul class="rm-plans" aria-labelledby="list-h">${list.map(card).join('')}</ul>`;
    }
    const t = $('#toggle-sign');
    if (t) t.textContent = `Toggle sign in (now ${signed ? 'signed in' : 'signed out'})`;
  }

  content.addEventListener('click', async e => {
    if (e.target.closest('#signin')) { R.setSignedIn(true); render(); R.say('Signed in (prototype)'); (newBtn.hidden ? h1 : newBtn).focus(); return; }
    const del = e.target.closest('.rm-del');
    if (!del) return;
    const item = R.get(del.dataset.id); if (!item) return;
    if (await R.confirmDelete(item, del)) {
      R.remove(item.id); render();
      R.say(`Deleted ${item.title}`);
      h1.focus(); // the delete button is gone, so land on the page heading
    }
  });

  // Prototype control in the footer: flips the mock sign-in flag
  $('#footer').insertAdjacentHTML('beforeend', `<p class="rm-proto body-small">Prototype control: <button type="button" class="rm-linkbtn" id="toggle-sign"></button></p>`);
  $('#toggle-sign').addEventListener('click', () => { R.setSignedIn(!R.signedIn()); render(); R.say(R.signedIn() ? 'Signed in (prototype)' : 'Signed out (prototype)'); });

  render();
  const flash = R.takeFlash(); if (flash) R.say(flash);
})();

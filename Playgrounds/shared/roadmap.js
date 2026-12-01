// Google Skills playgrounds: Build a Roadmap, shared logic
//
// Used by roadmaps.html, roadmap-new.html and roadmap-view.html. It holds
//   Roadmaps.load / save / get / upsert / remove   roadmaps kept in localStorage
//   Roadmaps.signedIn / setSignedIn                 the mock sign-in flag
//   Roadmaps.confirmDelete                          the accessible delete dialog
//   Roadmaps.renderGaps                             the gaps table with editable status
//   Roadmaps.say                                    screen reader message plus toast
//
// Storage keys: "roadmap.items" (the list) and "roadmap.signedIn" ("true" or "false").
// All storage access is wrapped in try/catch. If the browser blocks storage, the
// helpers fall back to memory and Roadmaps.storageOk turns false so pages can warn.
//
// A saved roadmap:
//   { id, title, targetType: "class"|"job"|"other", roles: [], stage, timeline,
//     links: [], uploads: [{ name, kind }], gaps: [{ skill, demand, status, source, touched? }], updatedAt }
// Roadmaps from the goals flow also carry flowAt, pathId, currentModule and badges (read by Launchpad).
// "touched" is an extra flag set when the learner changes a status by hand, so the
// mock transcript behaviour never overwrites their choice.
(function () {
  const KEY = 'roadmap.items', SIGN = 'roadmap.signedIn', FLASH = 'roadmap.flash';
  const mem = {};
  let storageOk = true;
  const rd = (k, area) => { try { return (area || localStorage).getItem(k); } catch (e) { storageOk = false; return k in mem ? mem[k] : null; } };
  const wr = (k, v, area) => { try { (area || localStorage).setItem(k, v); } catch (e) { storageOk = false; mem[k] = v; } };
  const rm = (k, area) => { try { (area || localStorage).removeItem(k); } catch (e) { storageOk = false; delete mem[k]; } };
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const R = {
    esc,
    get storageOk() { return storageOk; },

    // null when nothing has been saved yet (first visit), otherwise an array
    load() {
      const raw = rd(KEY);
      if (raw == null) return null;
      try { const a = JSON.parse(raw); return Array.isArray(a) ? a : null; } catch (e) { return null; }
    },
    save(list) { wr(KEY, JSON.stringify(list)); },
    get(id) { return (R.load() || []).find(r => r.id === id) || null; },
    upsert(item) {
      const list = R.load() || [];
      const i = list.findIndex(r => r.id === item.id);
      if (i >= 0) list[i] = item; else list.unshift(item);
      R.save(list);
    },
    remove(id) { R.save((R.load() || []).filter(r => r.id !== id)); },

    uid() {
      try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
      return 'rm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    },
    fmtDate(iso) {
      const d = new Date(iso);
      return isNaN(d) ? '' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    },
    progress(r) {
      const g = r.gaps || [];
      return g.length ? Math.round(g.filter(x => x.status === 'Done').length / g.length * 100) : 0;
    },

    // Mock sign-in. Signed in unless the flag was set to "false".
    signedIn() { return rd(SIGN) !== 'false'; },
    setSignedIn(v) { wr(SIGN, v ? 'true' : 'false'); },
    // One-off message to show on the next page (for example after saving)
    flash(msg) { wr(FLASH, msg, sessionStorage); },
    takeFlash() { const m = rd(FLASH, sessionStorage); if (m) rm(FLASH, sessionStorage); return m; },

    /* ---------- Screen reader message and toast ---------- */
    say(msg, opts = {}) {
      let live = document.getElementById('rm-live');
      if (!live) { live = document.createElement('div'); live.id = 'rm-live'; live.className = 'rm-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); document.body.appendChild(live); }
      live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30);
      if (opts.toast === false) return;
      let t = document.querySelector('.rm-toast');
      if (!t) { t = document.createElement('div'); t.className = 'rm-toast'; t.setAttribute('aria-hidden', 'true'); document.body.appendChild(t); }
      t.textContent = msg; t.classList.add('show');
      clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3000);
    },

    // Shown at the top of a page when the browser blocks storage
    storageNotice(into) {
      if (storageOk) return;
      into.insertAdjacentHTML('afterbegin', '<div class="rm-notice" role="alert"><span class="ms" aria-hidden="true">warning</span><span>This browser is blocking saved data. Your roadmaps will be lost when you leave this page. Try a normal (not private) window.</span></div>');
    },

    /* ---------- Delete dialog ----------
       Native <dialog>: focus moves in, Tab stays inside, Escape closes.
       Focus returns to the button that opened it. Resolves true when deleted. */
    confirmDelete(item, trigger) {
      return new Promise(resolve => {
        const d = document.createElement('dialog');
        d.className = 'rm-dialog';
        d.setAttribute('aria-labelledby', 'rm-del-h');
        d.setAttribute('aria-describedby', 'rm-del-p');
        d.innerHTML = `<h2 id="rm-del-h" class="title-large">Delete this roadmap?</h2>
          <p id="rm-del-p" class="body-medium">"${esc(item.title)}" and its saved progress will be removed from this browser. You can't undo this.</p>
          <div class="rm-dialog-actions">
            <button type="button" class="btn btn-text" data-v="cancel" autofocus>Cancel</button>
            <button type="button" class="btn rm-danger" data-v="delete">Delete</button>
          </div>`;
        document.body.appendChild(d);
        // finish() runs once, whichever way the dialog ends (buttons, backdrop, Escape)
        let done = false;
        const finish = ok => {
          if (done) return; done = true;
          if (d.open && d.close) d.close();
          d.remove();
          if (!ok && trigger && document.contains(trigger)) trigger.focus();
          resolve(ok);
        };
        d.addEventListener('click', e => {
          const b = e.target.closest('[data-v]');
          if (b) finish(b.dataset.v === 'delete');
          else if (e.target === d) finish(false); // click on the backdrop
        });
        d.addEventListener('cancel', e => { e.preventDefault(); finish(false); }); // Escape
        d.addEventListener('close', () => finish(false));
        if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
        d.querySelector('[data-v="cancel"]').focus();
      });
    },

    /* ---------- Gaps table ----------
       o: { role, gaps, onChange(gaps) }  Status buttons cycle To learn > Partial > Done. */
    renderGaps(el, o) {
      const STATUS = [['To learn', 'radio_button_unchecked', 's-learn'], ['Partial', 'timelapse', 's-partial'], ['Done', 'check_circle', 's-done']];
      const info = s => STATUS.find(x => x[0] === s) || STATUS[0];
      const lvl = d => d >= 70 ? ['high', 'High demand'] : d >= 40 ? ['medium', 'Medium demand'] : ['low', 'Lower demand'];
      const statusBtn = (g, i) => { const [label, icon, cls] = info(g.status);
        return `<button type="button" class="rm-status ${cls}" data-i="${i}" aria-label="${esc(g.skill)}: ${label}. Activate to change.">
          <span class="ms" aria-hidden="true">${icon}</span>${label}</button>`; };
      el.innerHTML = `<div class="rm-table-wrap" role="region" aria-label="Gaps table. Scrolls sideways on small screens." tabindex="0">
        <table class="rm-table"><caption>Gaps identified for ${esc(o.role)} role</caption>
        <thead><tr><th scope="col">Skill</th><th scope="col">Employers who ask for it</th><th scope="col">Status</th><th scope="col">Source</th></tr></thead>
        <tbody>${o.gaps.map((g, i) => { const [k, t] = lvl(g.demand), n = typeof g.demand === 'number'; return `<tr>
          <th scope="row">${esc(g.skill)}</th>
          <td><div class="rm-demand"><div class="rm-dbar ${k}" aria-hidden="true"><i style="width:${n ? g.demand : 0}%"></i></div><span class="rm-dtext">${n ? `${g.demand}%, ${t}` : 'Flagged by mentor'}</span></div></td>
          <td>${statusBtn(g, i)}</td>
          <td><button type="button" class="rm-src" data-src="${esc(g.source)}" aria-label="Open source: ${esc(g.source)}">${esc(g.source)}<span class="ms" aria-hidden="true">open_in_new</span></button></td></tr>`; }).join('')}</tbody></table></div>`;
      el.onclick = e => {
        const sb = e.target.closest('.rm-status');
        if (sb) {
          const g = o.gaps[+sb.dataset.i];
          g.status = STATUS[(STATUS.findIndex(x => x[0] === g.status) + 1) % 3][0];
          g.touched = true;
          const [label, icon, cls] = info(g.status);
          sb.className = 'rm-status ' + cls;
          sb.innerHTML = `<span class="ms" aria-hidden="true">${icon}</span>${label}`;
          sb.setAttribute('aria-label', `${g.skill}: ${label}. Activate to change.`);
          R.say(`${g.skill} set to ${label}`, { toast: false });
          o.onChange && o.onChange(o.gaps);
          return;
        }
        const sr = e.target.closest('.rm-src');
        if (sr) R.say(`Source preview is not part of this prototype (${sr.dataset.src}).`);
      };
    },
  };
  window.Roadmaps = R;
})();

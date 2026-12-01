// Google Skills playgrounds: personalised roadmap flow
// Remembers what the student did across the flow pages (upload, strengths-gaps, goals)
// in sessionStorage, so the prototype can be clicked through end to end.
// Pages read and write it through Flow.get() / Flow.set().
(function () {
  const KEY = 'skills-flow-v1';
  const DEFAULTS = { docs: {}, role: 'Cloud Engineer', timeline: '1 month', hours: '' };
  const read = () => { try { return { ...DEFAULTS, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS }; } };
  const write = s => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  window.Flow = {
    get: read,
    set(patch) { const s = { ...read(), ...patch }; write(s); return s; },
    reset() { try { sessionStorage.removeItem(KEY); } catch {} },
    toast(msg) {
      let t = document.querySelector('.flow-toast');
      if (!t) { t = document.createElement('div'); t.className = 'flow-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
      t.textContent = msg; t.classList.add('show');
      clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
    },
    // Four-step indicator shown above each flow page. step: 1 | 2 | 3 | 4
    stepper(step) {
      const steps = [['Goals and timeline', 'goals.html'], ['Your documents', 'portfolio-upload.html'], ['Strengths and gaps', 'strengths-gaps.html'], ['Roadmap', 'roadmap.html']];
      return `<ol class="flow-steps" aria-label="Progress">${steps.map(([l, h], i) => {
        const n = i + 1, st = n < step ? 'done' : n === step ? 'current' : '';
        return `<li class="${st}"${n === step ? ' aria-current="step"' : ''}><a href="${h}"><span class="dot">${n < step ? '<span class="ms" aria-hidden="true">check</span><span class="rm-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Completed: </span>' : n}</span>${l}</a></li>`;
      }).join('')}</ol>`;
    },
  };
})();

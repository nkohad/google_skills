// For students: "Start the lab" asks for sign-in only at this point (mock, nothing is stored).
(function () {
  const R = window.Roadmaps, btn = document.getElementById('start-lab');
  btn.addEventListener('click', () => {
    const d = document.createElement('dialog');
    d.className = 'rm-dialog';
    d.setAttribute('aria-labelledby', 'si-h'); d.setAttribute('aria-describedby', 'si-p');
    d.innerHTML = `<h2 id="si-h" class="title-large">Sign in to start this lab</h2>
      <p id="si-p" class="body-medium">You can keep looking around without an account. We only need you to sign in to launch the lab and save your progress.</p>
      <div class="rm-dialog-actions"><button type="button" class="btn btn-text" data-v="no" autofocus>Not now</button><button type="button" class="btn btn-filled" data-v="yes">Sign in</button></div>`;
    document.body.appendChild(d);
    let done = false;
    const finish = yes => {
      if (done) return; done = true;
      if (d.open && d.close) d.close();
      d.remove(); btn.focus();
      if (yes) R.say('Sign-in is not part of this prototype. The lab would start here.');
    };
    d.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) finish(b.dataset.v === 'yes'); else if (e.target === d) finish(false); });
    d.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
    d.addEventListener('close', () => finish(false));
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    d.querySelector('[data-v="no"]').focus();
  });
})();

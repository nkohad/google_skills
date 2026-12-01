(() => {
  const Lens = window.InterviewLens;
  const practice = new URLSearchParams(location.search).get('practice');
  const lab = InterviewLabs.find(entry => entry.id === practice);
  const handoff = Lens.handoffs().at(-1);
  const card = document.getElementById('handoff');
  if (lab) card.innerHTML = '<h2>Peer practice</h2><p>' + Lens.escape(lab.skill) + ' · ' + Lens.escape(lab.title) + '</p>';
  else if (handoff) card.innerHTML = '<h2>Help requested for ' + Lens.escape(handoff.studentName) + '</h2>' + Lens.summary(handoff);
  else card.textContent = 'No skills have been sent to Launchpad yet.';
  document.getElementById('return-plan').href = Lens.roadmap.href;
})();

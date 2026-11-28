// Organizations playground — renders the offer cards from data.js and
// lets the events banner be dismissed. Shared behaviour is in shared/shell.js
(function () {
  const { esc, reveal, $ } = window.Skills;

  // The live offer card is ql-activity-card type="offer": tag chips, title,
  // description, a details block (cost, seats, languages), then the usual
  // footer with the duration and arrow button.
  const offerHTML = o => `
    <a class="activity-card offer-card reveal" href="#">
      <div class="card-text">
        <div class="offer-labels">${o.tags.map(t => `<span class="offer-tag">${esc(t)}</span>`).join('')}</div>
        <h3>${esc(o.title)}</h3>
        <p class="card-desc">${esc(o.description)}</p>
        <div class="offer-details">
          <ul class="specs">
            <li class="icon-label"><span class="ms">credit_card</span><span>${esc(o.cost)}</span></li>
            <li class="icon-label"><span class="ms">group</span><span>${esc(o.seats)}</span></li>
          </ul>
          <div class="languages">
            <div class="icon-label"><span class="ms">language</span><span>${esc(o.languageLabel)}</span></div>
            ${o.languages.length ? `<div class="detailed-lang">${esc(o.languages.join(', '))}</div>` : ''}
          </div>
        </div>
      </div>
      <div class="card-foot">
        <div class="foot-left"><span class="duration"><span class="ms">pace</span>${esc(o.duration)}</span></div>
        <span class="card-go" aria-hidden="true"><span class="ms">arrow_right_alt</span></span>
      </div>
    </a>`;

  $('#offers').innerHTML = (window.OFFERS || []).map(offerHTML).join('');
  reveal();

  $('.offers-explore-banner .close-icon').addEventListener('click', e => e.currentTarget.closest('aside').remove());
})();

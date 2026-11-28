// AI Boost Bites playground — renders the featured cards from data.js.
// Shared behaviour (nav, menus, accordion, video) is in shared/shell.js
(function () {
  const { card, reveal, $ } = window.Skills;
  $('#cards').innerHTML = (window.CARDS || []).map(card).join('');
  reveal();
})();

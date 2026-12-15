(() => {
  const section = document.getElementById('izdvajamo');
  if (!section) return;
  const tabs = section.querySelector('.dg-pick-tabs');
  const buttons = tabs.querySelectorAll('button');
  const cards = section.querySelectorAll('.dg-pick');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const pages = button.dataset.pages;
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      for (const card of cards) card.hidden = pages !== 'all' && card.dataset.pages !== pages;
    });
  }
  tabs.hidden = false;
})();

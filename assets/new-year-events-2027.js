// All entries are readable even when JavaScript is unavailable.
(() => {
  const root = document.getElementById('kosai-events');
  const chooser = root.querySelector('#choose');
  const days = [...chooser.querySelectorAll('[data-day]')];
  const genres = [...chooser.querySelectorAll('[data-genre]')];
  const list = root.querySelector('.ev-list');
  const cards = [...list.querySelectorAll('article')];
  const heading = root.querySelector('#ev-results');
  const empty = root.querySelector('#ev-empty');
  const url = new URL(location.href);
  const selected = (group, key) => group.find(el => el.dataset[key] === url.searchParams.get(key)) || group[0];
  let day = selected(days, 'day');
  let genre = selected(genres, 'genre');

  function show() {
    for (const el of days) el.setAttribute('aria-pressed', String(el === day));
    for (const el of genres) el.setAttribute('aria-pressed', String(el === genre));
    const date = day.dataset.day;
    const kind = genre.dataset.genre;
    const ordered = date === 'all' ? cards :
      [...cards].sort((a,b) => Number(a.dataset.order) - Number(b.dataset.order));
    let count = 0;
    for (const card of ordered) {
      card.hidden = !(date === 'all' || card.dataset.days.split(' ').includes(date)) ||
                    !(kind === 'all' || card.dataset.kind === kind);
      if (!card.hidden) count++;
    }
    list.replaceChildren(...ordered);
    const text = date === 'all' ? '催しと見どころ' : day.getAttribute('aria-label');
    const num = document.createElement('span');
    num.textContent = count + '件';
    heading.replaceChildren(text + ' ', num);
    empty.hidden = count > 0;
  }

  function choose(nextDay, nextGenre) {
    day = nextDay;
    genre = nextGenre;
    show();
    for (const [key, value] of [['day',day.dataset.day],['genre',genre.dataset.genre]]) {
      if (value === 'all') url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    url.hash = '';
    history.replaceState(history.state, '', url);
  }
  for (const el of days) el.addEventListener('click', () => choose(el === day ? days[0] : el, genre));
  for (const el of genres) el.addEventListener('click', () => choose(day, el === genre ? genres[0] : el));
  root.querySelector('#ev-reset').addEventListener('click', () => {
    choose(days[0], genres[0]);
    days[0].focus();
  });
  function updatePeriod() {
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Tokyo' }).format(new Date());
    root.querySelector('#ev-ended').hidden = today < '2027-01-12';
    for (const el of days.slice(1)) {
      const d = el.dataset.day;
      const iso = (Number(d) > 11 ? '2026-12-' : '2027-01-') + d.padStart(2,'0');
      if (iso === today) el.setAttribute('aria-current','date');
      else el.removeAttribute('aria-current');
    }
  }
  updatePeriod();
  window.addEventListener('pageshow', updatePeriod);
  document.addEventListener('visibilitychange', updatePeriod);
  show();
  chooser.hidden = false;
})();

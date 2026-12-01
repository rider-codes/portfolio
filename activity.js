// ---- GitHub activity graph
// Renders from the snapshot embedded in the page, then refreshes from the public
// contributions API. If the API can't be reached, the snapshot stays.
(function () {
  const root = document.getElementById('gh');
  const snap = document.getElementById('gh-data');
  if (!root || !snap) return;

  const grid = root.querySelector('.gh__grid');
  const months = root.querySelector('.gh__months');
  const scroller = root.querySelector('.gh__scroll');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmt = (iso) => { const d = new Date(iso + 'T00:00:00'); return MON[d.getMonth()] + ' ' + d.getDate(); };

  function stats(days) {
    let total = 0, best = 0, bestDay = '', streak = 0, longest = 0, active = 0;
    days.forEach(([date, n]) => {
      total += n;
      if (n > 0) { active++; streak++; longest = Math.max(longest, streak); } else streak = 0;
      if (n > best) { best = n; bestDay = date; }
    });
    return { total, best, bestDay, longest, active };
  }

  function render(data) {
    const all = data.days;
    // data-weeks on the card limits the graph to the most recent N weeks (stats still use the full year)
    const weeks = parseInt(root.dataset.weeks, 10);
    let days = all;
    if (weeks > 0) {
      const lastDow = new Date(all[all.length - 1][0] + 'T00:00:00').getDay();
      days = all.slice(-((weeks - 1) * 7 + lastDow + 1));
    }
    // pad the front so the first column starts on a Sunday, like GitHub
    const lead = new Date(days[0][0] + 'T00:00:00').getDay();
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<i class="gh__pad"></i>');
    days.forEach(([date, n, lvl], i) => {
      const label = (n === 0 ? 'No' : n) + ' contribution' + (n === 1 ? '' : 's') + ' on ' + fmt(date);
      cells.push('<i class="l' + lvl + '" style="--c:' + Math.floor((i + lead) / 7) + '" title="' + label + '"></i>');
    });
    grid.innerHTML = cells.join('');
    const cols = Math.ceil((days.length + lead) / 7);
    root.style.setProperty('--cols', cols);

    // month labels sit above the column where each month starts
    const labels = [];
    let last = -1;
    days.forEach(([date], i) => {
      const d = new Date(date + 'T00:00:00');
      const col = Math.floor((i + lead) / 7);
      if (d.getDate() <= 7 && d.getMonth() !== last && (weeks > 0 || (col > 0 && col < cols - 1))) {
        last = d.getMonth();
        labels.push('<span style="grid-column:' + (col + 1) + '">' + MON[d.getMonth()] + '</span>');
      }
    });
    months.innerHTML = labels.join('');

    const s = stats(all);
    const set = (k, v) => { const el = root.querySelector('[data-gh="' + k + '"]'); if (el) el.textContent = v; };
    set('total', s.total.toLocaleString('en-US'));
    set('active', s.active);
    set('streak', s.longest);
    set('best', s.best);
    set('bestDay', s.bestDay ? fmt(s.bestDay) : '');

    // phones: start scrolled to the most recent weeks
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }

  let data;
  try { data = JSON.parse(snap.textContent); } catch (e) { return; }
  render(data);

  // cells sweep in left to right the first time the graph is on screen
  if (reduced || !('IntersectionObserver' in window)) root.classList.add('in');
  else {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { root.classList.add('in'); io.unobserve(root); } });
    }, { threshold: 0.25 });
    io.observe(root);
  }

  fetch('https://github-contributions-api.jogruber.de/v4/' + data.user + '?y=last')
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((j) => {
      if (!j || !Array.isArray(j.contributions) || !j.contributions.length) return;
      render({ user: data.user, days: j.contributions.map((c) => [c.date, c.count, c.level]) });
    })
    .catch(() => { /* keep the snapshot */ });
})();

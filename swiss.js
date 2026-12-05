// Colour waves for the Swiss preview. Remembers the pick in this browser.
(function waves() {
  const WAVES = [
    ['red', '#e5301f'], ['cobalt', '#1f3cff'], ['acid', '#ffe600'],
    ['mint', '#00a86b'], ['orange', '#ff6a00'], ['pink', '#ff4fa3']
  ];
  const BGS = [
    ['white', '#ffffff', 0], ['paper', '#f4efe6', 0], ['grey', '#e9ecef', 0], ['butter', '#fff6d6', 0], ['mint', '#e3f5ec', 0],
    ['blush', '#ffe8ee', 0], ['black', '#0d0d0d', 1], ['navy', '#0b1230', 1], ['forest', '#0f2a1f', 1], ['plum', '#241233', 1]
  ];
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const read = (key, list, fallback) => {
    let v = params.get(key === 'rs-wave' ? 'wave' : 'bg');
    if (!v) { try { v = localStorage.getItem(key); } catch (e) { /* ignore */ } }
    return list.some((x) => x[0] === v) ? v : fallback;
  };
  const savedWave = read('rs-wave', WAVES, 'mint');
  const savedBg = read('rs-bg', BGS, 'grey');

  const bar = document.createElement('div');
  bar.className = 'waves';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Colour controls');

  function row(label, list, onPick, extra) {
    const r = document.createElement('div');
    r.className = 'waves__row';
    r.innerHTML = '<span>' + label + '</span>';
    const btns = list.map((item) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.setProperty('--w', item[1]);
      b.setAttribute('aria-label', label + ' ' + item[0]);
      b.title = item[0];
      if (extra) b.classList.add(extra);
      b.addEventListener('click', () => onPick(item));
      r.appendChild(b);
      return [item[0], b];
    });
    bar.appendChild(r);
    return btns;
  }

  const waveBtns = row('Wave', WAVES, (it) => setWave(it[0]));
  const bgBtns = row('Page', BGS, (it) => setBg(it[0]), 'is-bg');

  function setWave(name) {
    root.dataset.wave = name;
    waveBtns.forEach(([n, b]) => b.setAttribute('aria-pressed', String(n === name)));
    try { localStorage.setItem('rs-wave', name); } catch (e) { /* ignore */ }
  }
  function setBg(name) {
    const it = BGS.find((x) => x[0] === name);
    root.dataset.bg = name;
    root.dataset.tone = it && it[2] ? 'dark' : 'light';
    bgBtns.forEach(([n, b]) => b.setAttribute('aria-pressed', String(n === name)));
    try { localStorage.setItem('rs-bg', name); } catch (e) { /* ignore */ }
  }
  setWave(savedWave);
  setBg(savedBg);
  // The colour picker is a preview tool: visitors only see it on ?colors
  if (params.has('colors')) document.body.appendChild(bar);
})();

// ---- Nav: no link is "current" while you are still on the hero
(function navTop() {
  const links = [...document.querySelectorAll('.nav__links a')];
  const first = document.getElementById('about');
  if (!links.length || !first) return;
  const check = () => {
    if (first.getBoundingClientRect().top > window.innerHeight * 0.55) links.forEach((a) => a.classList.remove('is-current'));
  };
  window.addEventListener('scroll', check, { passive: true });
  check();
})();

// ---- Dashboard: the big numbers count up when they scroll into view
(function kpiCount() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  const nums = [...document.querySelectorAll('.bl__kpis li:not(:last-child) b')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const node = e.target.firstChild;
      if (!node || node.nodeType !== 3) return;
      const end = parseInt(node.textContent.replace(/[^0-9]/g, ''), 10);
      if (!end) return;
      const suffix = node.textContent.replace(/[0-9,.\s]/g, '');
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min((now - t0) / 1200, 1);
        node.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  nums.forEach((n) => io.observe(n));
})();

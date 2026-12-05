const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Footer year
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// ---- Intro loader: counts 0 to 100, then wipes up. Once per tab.
(function loader() {
  const el = document.getElementById('loader');
  const ready = () => root.classList.add('ready');
  if (!el) { ready(); return; }

  let seen = false;
  try { seen = sessionStorage.getItem('rs-intro') === '1'; } catch (e) { /* ignore */ }
  if (new URLSearchParams(location.search).has('intro')) seen = false;
  if (reduced || seen) { el.remove(); ready(); return; }

  const countEl = document.getElementById('loaderCount');
  const barEl = document.getElementById('loaderBar');
  const wordEl = document.getElementById('loaderWord');
  const WORDS = ['Warming up', 'Loading projects', 'Wiring agents', 'Almost there'];
  document.body.classList.add('loading');

  const start = performance.now();
  const duration = 1500;
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    if (countEl) countEl.textContent = '100';
    if (wordEl) wordEl.textContent = 'Ready';
    if (barEl) barEl.style.width = '100%';
    el.classList.add('is-done');
    document.body.classList.remove('loading');
    try { sessionStorage.setItem('rs-intro', '1'); } catch (e) { /* ignore */ }
    window.setTimeout(ready, 350);
    window.setTimeout(() => el.remove(), 1000);
  }

  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const value = Math.round((1 - Math.pow(1 - p, 3)) * 100);
    if (countEl) countEl.textContent = String(value).padStart(3, '0');
    if (wordEl) wordEl.textContent = WORDS[Math.min(WORDS.length - 1, Math.floor(p * WORDS.length))];
    if (barEl) barEl.style.width = value + '%';
    if (p < 1) requestAnimationFrame(step); else finish();
  }

  // never trap the page behind the loader
  window.setTimeout(finish, 4000);
  requestAnimationFrame(step);
})();

// ---- Toolkit: the selected group becomes the blue spotlight, the rest stay dark
const kit = document.getElementById('kit');
if (kit) {
  const cards = kit.querySelectorAll('.kit__card');
  cards.forEach((card, i) => {
    card.style.viewTransitionName = 'kit-' + i;
    card.querySelector('.kit__tab').addEventListener('click', () => {
      const swap = () => cards.forEach((c) => {
        const on = c === card;
        c.classList.toggle('is-active', on);
        c.querySelector('.kit__tab').setAttribute('aria-pressed', String(on));
      });
      if (document.startViewTransition && !reduced) document.startViewTransition(swap);
      else swap();
    });
  });
}

// ---- Scroll reveal
const revealSel = '.sec__head, .stat, .about__lead, .about__grid > div, .case, .xp__card, .edu__card, .kit__card, .cap__card, .viz, .faq details, .cta, .featured';
const items = [...document.querySelectorAll(revealSel)];
items.forEach((el) => {
  el.classList.add('reveal');
  const sibs = [...el.parentElement.children].filter((n) => items.includes(n));
  el.style.setProperty('--i', Math.min(sibs.indexOf(el), 5));
});

// ---- Count-up for stats
function countUp(b) {
  const node = b && b.firstChild;
  if (!node || node.nodeType !== 3) return;
  const target = parseInt(node.textContent.replace(/[^0-9]/g, ''), 10);
  if (!target || reduced) return;
  const dur = 1300;
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min((now - t0) / dur, 1);
    node.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
    if (p < 1) requestAnimationFrame(tick);
  };
  node.textContent = '0';
  requestAnimationFrame(tick);
}

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    const delay = (parseInt(el.style.getPropertyValue('--i'), 10) || 0) * 80;
    setTimeout(() => el.classList.add('done'), 800 + delay);
    if (el.classList.contains('stat')) countUp(el.querySelector('b'));
    io.unobserve(el);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
items.forEach((el) => (reduced ? el.classList.add('in', 'done') : io.observe(el)));

// ---- Nav: highlight the section in view
const links = [...document.querySelectorAll('.nav__links a')];
const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
const secObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.remove('is-current'));
    const a = map.get(e.target.id);
    if (a) a.classList.add('is-current');
  });
}, { rootMargin: '-35% 0px -60% 0px' });
map.forEach((_, id) => { const s = document.getElementById(id); if (s) secObs.observe(s); });

// ---- Featured card: the agent run plays on a loop
const steps = [...document.querySelectorAll('.trace li')];
if (steps.length && !reduced) {
  const label = { ok: 'ok', run: 'running', q: 'queued' };
  let step = 0;
  const paint = () => {
    steps.forEach((li, i) => {
      const s = i < step ? 'ok' : i === step ? 'run' : 'q';
      li.classList.toggle('run', s === 'run');
      li.classList.toggle('q', s === 'q');
      const b = li.querySelector('b');
      b.textContent = label[s];
      b.classList.toggle('ok', s === 'ok');
    });
  };
  paint();
  setInterval(() => {
    step = step >= steps.length ? 0 : step + 1;
    paint();
  }, 1300);
}

// ---- Book a call: opens Cal.com as a pop-up. The embed loads only on first click;
// if it can't load, the link just opens Cal.com in a new tab.
const book = document.getElementById('book');
if (book) {
  const calLink = new URL(book.href).pathname.slice(1);
  let started = false;
  const startCal = () => {
    if (started) return;
    started = true;
    (function (C, A, L) {
      const p = function (a, ar) { a.q.push(ar); };
      const d = C.document;
      C.Cal = C.Cal || function () {
        const cal = C.Cal;
        const ar = arguments;
        if (!cal.loaded) {
          cal.ns = {};
          cal.q = cal.q || [];
          const sc = d.head.appendChild(d.createElement('script'));
          sc.src = A;
          sc.onerror = () => window.open(book.href, '_blank', 'noopener');
          cal.loaded = true;
        }
        if (ar[0] === L) {
          const api = function () { p(api, arguments); };
          const namespace = ar[1];
          api.q = api.q || [];
          if (typeof namespace === 'string') {
            cal.ns[namespace] = cal.ns[namespace] || api;
            p(cal.ns[namespace], ar);
            p(cal, ['initNamespace', namespace]);
          } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, 'https://app.cal.com/embed/embed.js', 'init');
    window.Cal('init', { origin: 'https://app.cal.com' });
  };
  book.addEventListener('mouseenter', startCal, { once: true });
  book.addEventListener('click', (e) => {
    e.preventDefault();
    startCal();
    window.Cal('modal', { calLink, config: { layout: 'month_view' } });
  });
}


// ---- Hero: hover the name and a tool call shows up next to the cursor
(function heroChip() {
  const name = document.querySelector('.hero__name');
  if (!name || !window.matchMedia('(hover: hover)').matches) return;
  const chip = document.createElement('div');
  chip.className = 'chip';
  chip.setAttribute('aria-hidden', 'true');
  chip.innerHTML = 'Hi, I\'m Rahul <b>nice to meet you</b>';
  document.body.appendChild(chip);
  name.addEventListener('mouseenter', () => chip.classList.add('on'));
  name.addEventListener('mouseleave', () => chip.classList.remove('on'));
  name.addEventListener('mousemove', (e) => { chip.style.left = e.clientX + 'px'; chip.style.top = e.clientY + 'px'; });
})();

// ---- Project "Try it": short simulated runs, nothing is fetched.
// [text, status, optional 'gate' = pause until you press Approve]
const TRIES = {
  doorknock: [
    ['Read 214 job boards', 'done'],
    ['Scored 38 matches, each with a reason', 'done'],
    ['Found the hiring manager', 'done'],
    ['Checked the email: 3 of 3 quotes found', 'done'],
    ['Saved as a draft, not sent', 'done']
  ],
  jury: [
    ['Read the code and opened the demo', 'done'],
    ['Six reviewers each give their view', 'done'],
    ['They debate, 40% of the spending cap used', 'done'],
    ['Checked claims: 1 removed, quote not found', 'done'],
    ['Verdict: 4 useful, 1 unsure, 1 not useful', 'done']
  ],
  taskwrite: [
    ['Read the assignment, 7 requirements listed', 'done'],
    ['Made a plan: 5 steps, 12 actions at most', 'done'],
    ['Plan ready for you', 'Approve', 'gate'],
    ['Did steps 1 to 5', 'done'],
    ['Saved the email as a Gmail draft only', 'done']
  ],
  ledgerline: [
    ['Question: "How much did I spend on food in October?"', 'done'],
    ['Found the 20 most relevant transactions', 'done'],
    ['Added them up with code, not the AI', 'done'],
    ['Answered, showing the rows it used', 'done']
  ]
};
document.querySelectorAll('.try').forEach((box) => {
  const steps = TRIES[box.dataset.try];
  const log = box.querySelector('.try__log');
  const btn = box.querySelector('.try__btn');
  if (!steps || !log || !btn) return;
  let token = 0;
  const run = () => {
    const mine = ++token;
    log.innerHTML = '';
    btn.disabled = true;
    let i = 0;
    const next = () => {
      if (mine !== token) return;
      if (i >= steps.length) { btn.disabled = false; btn.textContent = 'Run again'; return; }
      const [text, status, kind] = steps[i++];
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.textContent = text;
      li.appendChild(span);
      if (kind === 'gate') {
        li.className = 'gate';
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = status;
        b.addEventListener('click', () => { b.replaceWith(Object.assign(document.createElement('b'), { textContent: 'approved' })); setTimeout(next, 450); }, { once: true });
        li.appendChild(b);
        log.appendChild(li);
        b.focus({ preventScroll: true });
        return;
      }
      const b = document.createElement('b');
      b.textContent = status;
      li.appendChild(b);
      log.appendChild(li);
      setTimeout(next, reduced ? 0 : 520);
    };
    next();
  };
  btn.addEventListener('click', run);
});

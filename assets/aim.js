// Universal Design for AI-Mediated (AIM) Activities: small enhancements.
// Every page works without this script. It stores only the reader's display
// choices (text size, light or dark, colours) in this browser (localStorage);
// nothing is sent.
(() => {
  const root = document.documentElement;

  // Theme: follow the system, or the reader's choice.
  const btn = document.querySelector('.theme');
  if (btn) {
    const order = ['system', 'light', 'dark'];
    const names = { system: 'System', light: 'Light', dark: 'Dark' };
    let cur = 'system';
    try { cur = localStorage.getItem('aim-theme') || 'system'; } catch (e) {}
    const show = () => {
      if (cur === 'system') delete root.dataset.theme; else root.dataset.theme = cur;
      btn.querySelector('span').textContent = names[cur];
    };
    btn.hidden = false;
    btn.addEventListener('click', () => {
      cur = order[(order.indexOf(cur) + 1) % order.length];
      try { cur === 'system' ? localStorage.removeItem('aim-theme') : localStorage.setItem('aim-theme', cur); } catch (e) {}
      show();
    });
    show();
  }

  // Display panel: text size, light or dark, and colour scheme. Each choice
  // sets a data attribute on <html> (read by site.css) and is kept in this
  // browser only; the default for each is no attribute and nothing stored.
  // The panel is a disclosure: the button shows and hides it; Escape, a click
  // outside it or moving focus out of it closes it.
  const display = document.querySelector('.display');
  if (display) {
    const btn = display.querySelector('.display-btn');
    const panel = display.querySelector('.display-panel');
    const keys = { text: 'aim-text', theme: 'aim-theme', scheme: 'aim-scheme' };
    const radios = g => [...panel.querySelectorAll(`input[name="dp-${g}"]`)];
    const apply = (g, v) => {
      if (v) root.dataset[g] = v; else delete root.dataset[g];
      try { v ? localStorage.setItem(keys[g], v) : localStorage.removeItem(keys[g]); } catch (e) {}
    };
    const sync = () => {
      for (const g in keys) {
        const rs = radios(g);
        (rs.find(r => r.value === (root.dataset[g] || '')) || rs[0]).checked = true;
      }
    };
    // A stored value this version does not offer falls back to the default.
    for (const g in keys) if (root.dataset[g] && !radios(g).some(r => r.value === root.dataset[g])) apply(g, '');
    sync();
    panel.addEventListener('change', e => {
      const g = e.target.name && e.target.name.slice(3);
      if (g in keys) apply(g, e.target.value);
    });
    panel.querySelector('.dp-reset').addEventListener('click', () => { for (const g in keys) apply(g, ''); sync(); });
    const open = on => { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); };
    btn.addEventListener('click', () => open(panel.hidden));
    display.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); open(false); btn.focus(); }
    });
    document.addEventListener('click', e => { if (!panel.hidden && !display.contains(e.target)) open(false); });
    display.addEventListener('focusout', e => { if (!panel.hidden && e.relatedTarget && !display.contains(e.relatedTarget)) open(false); });
    display.hidden = false;
  }

  // The AIM Diamond page. Without this script every part is shown in full.
  // With it, one part shows at a time: chosen from the picture or the list,
  // or all of them with "Show everything". The address keeps the part, so
  // links from other pages (diamond/#q-4) open it.
  const explorer = document.querySelector('.explorer');
  if (explorer) {
    const parts = [...explorer.querySelectorAll('.part')];
    const picks = [...explorer.querySelectorAll('.pick')];
    const svg = explorer.querySelector('svg.ad');
    const all = explorer.querySelector('.showall');
    const status = explorer.querySelector('.status');
    const said = s => /[.?!]$/.test(s) ? s : s + '.';
    const wide = () => matchMedia('(min-width: 1100px)').matches && explorer.classList.contains('dx');
    let showAll = false;
    const light = id => {
      for (const p of picks) p.removeAttribute('aria-current');
      const pk = picks.find(x => x.dataset.part === id); if (pk) pk.setAttribute('aria-current', 'true');
      if (svg) {
        const sel = svg.querySelector(`[data-part="${id}"]`);
        const rel = sel && sel.dataset.rel ? sel.dataset.rel.split(' ') : [];
        for (const g of svg.querySelectorAll('[data-part]')) { g.classList.toggle('on', g.dataset.part === id); g.classList.toggle('rel', rel.includes(g.dataset.part)); }
      }
    };
    const intro = explorer.querySelector('#one-minute');
    const sel = explorer.querySelector('#partsel');
    // "Read the Diamond in One Minute": the introduction, with no part chosen.
    const openIntro = ({ focus = false } = {}) => {
      if (!intro) return;
      if (showAll) setAll(false);
      for (const p of parts) p.hidden = true;
      intro.hidden = false;
      light('');
      if (sel) sel.value = 'one-minute';
      status.textContent = 'Showing: Read the Diamond in One Minute.';
      if (focus) { intro.setAttribute('tabindex', '-1'); intro.focus({ preventScroll: true }); }
    };
    const open = (id, { focus = false, scroll = true } = {}) => {
      if (id === 'one-minute') { openIntro({ focus }); return; }
      const target = parts.find(p => p.id === id);
      if (!target) return;
      if (!showAll) { for (const p of parts) p.hidden = p !== target; if (intro) intro.hidden = true; }
      if (sel) sel.value = id;
      light(id);
      const no = target.querySelector('.partno');
      status.textContent = showAll ? '' : `Showing ${no ? no.textContent.toLowerCase() + ': ' : ''}${said(target.querySelector('h2').textContent)}`;
      if (scroll) { const r = target.getBoundingClientRect(); if (!wide() || r.top < 0 || r.top > innerHeight * 0.6) target.scrollIntoView({ block: 'start' }); }
      if (focus) target.focus({ preventScroll: true });
    };
    const setAll = on => {
      showAll = on;
      all.setAttribute('aria-pressed', String(on));
      all.textContent = on ? 'Show one part at a time' : 'Show everything';
      const cur = picks.find(p => p.getAttribute('aria-current') === 'true');
      for (const p of parts) p.hidden = on ? false : (cur ? p.id !== cur.dataset.part : true);
      if (intro) intro.hidden = on ? false : !!cur;
      status.textContent = on ? `Showing all ${parts.length} parts.` : (cur ? `Showing: ${said(parts.find(p => p.id === cur.dataset.part).querySelector('h2').textContent)}` : 'Choose a part to read about it.');
    };
    all.hidden = false;
    all.addEventListener('click', () => setAll(!showAll));
    for (const p of picks) p.addEventListener('click', e => {
      e.preventDefault();
      history.replaceState(null, '', '#' + p.dataset.part);
      open(p.dataset.part, { focus: true });
    });
    if (svg) for (const g of svg.querySelectorAll('[data-part]')) {
      if (!g.closest('a')) g.addEventListener('click', () => { history.replaceState(null, '', '#' + g.dataset.part); open(g.dataset.part, { focus: true }); });
      g.addEventListener('mouseenter', () => g.classList.add('on'));
      g.addEventListener('mouseleave', () => { const cur = picks.find(p => p.getAttribute('aria-current') === 'true'); g.classList.toggle('on', !!cur && cur.dataset.part === g.dataset.part); });
    }
    // Links inside the explorer to a part (picture, chips, Previous and Next)
    // open it in place; "Back to the picture" returns focus to the picture.
    explorer.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('pick')) return;
      const id = a.getAttribute('href').slice(1);
      if (a.classList.contains('backpic')) { e.preventDefault(); const cur = picks.find(p => p.getAttribute('aria-current') === 'true'); const pl = cur && svg && svg.querySelector(`a[href="#${cur.dataset.part}"]`); explorer.querySelector('.dia-pick').scrollIntoView({ block: 'start' }); (pl || explorer.querySelector('.dia-pick')).focus({ preventScroll: true }); return; }
      if (parts.some(p => p.id === id)) { e.preventDefault(); history.replaceState(null, '', '#' + id); open(id, { focus: true }); }
    });
    // Proposal B: the Go to list, and Previous / Next. Focus stays on the
    // control, so either can be used again straight away; the status line
    // says which part is showing.
    if (sel) {
      sel.closest('.dxsel').hidden = false;
      sel.addEventListener('change', () => { if (!sel.value) return; history.replaceState(null, '', '#' + sel.value); if (sel.value === 'one-minute') openIntro(); else open(sel.value, { scroll: !wide() }); });
      const step = explorer.querySelector('.dxstep'); step.hidden = false;
      const curIdx = () => { const c = picks.find(p => p.getAttribute('aria-current') === 'true'); return c ? parts.findIndex(p => p.id === c.dataset.part) : -1; };
      const go = d => { const i = curIdx() + d; if (i < 0 || i >= parts.length) { status.textContent = d > 0 ? 'That was the last part.' : 'That was the first part.'; return; }
        history.replaceState(null, '', '#' + parts[i].id); open(parts[i].id, { scroll: !wide() }); };
      step.querySelector('.prevpart').addEventListener('click', () => go(-1));
      step.querySelector('.nextpart').addEventListener('click', () => go(1));
    }
    const walk = explorer.querySelector('.walkstart');
    if (walk) { walk.hidden = false; walk.addEventListener('click', () => { if (showAll) setAll(false); history.replaceState(null, '', '#' + parts[0].id); open(parts[0].id, { focus: true }); }); }
    const fromHash = () => {
      let id = decodeURIComponent(location.hash.slice(1));
      if (id === 'one-minute') { openIntro(); return; }
      if (id && !parts.some(p => p.id === id) && id !== 'questions' && !/^check-\d$/.test(id) && document.getElementById(id)) { if (!picks.some(p => p.getAttribute('aria-current') === 'true')) { for (const p of parts) p.hidden = true; status.textContent = 'Choose a part to read about it.'; } return; }
      if (id === 'questions') { for (const p of parts) p.hidden = true; status.textContent = 'Choose a question to read about it.'; return; }
      if (/^check-\d$/.test(id)) id = 'checks';
      if (parts.some(p => p.id === id)) open(id, { focus: true }); else { for (const p of parts) p.hidden = true; if (intro) intro.hidden = false; status.textContent = intro ? '' : 'Choose a part to read about it.'; }
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  // Proposal B: from a step in a path to the Diamond and back. Links to the
  // Diamond inside a step carry ?from=<path>-<n>; the Diamond page then offers
  // one link back to that step. Nothing shows when the page is reached any other way.
  const PATHS = { planning: ['Plan', 'step'], fixing: ['Fix', 'step'], participating: ['Participate', 'question'] };
  const seg = (location.pathname.match(/\/(planning|fixing|participating)\/(?:index\.html)?$/) || [])[1];
  if (seg) {
    for (const a of document.querySelectorAll('main a[href*="diamond/"]')) {
      const box = a.closest('[id^="step-"],[id^="pq-"]'); if (!box) continue;
      const n = box.id.split('-')[1], h = a.getAttribute('href'), i = h.indexOf('#');
      a.setAttribute('href', (i < 0 ? h : h.slice(0, i)) + '?from=' + seg + '-' + n + (i < 0 ? '' : h.slice(i)));
    }
  }
  const back = document.querySelector('.backto');
  const from = (new URLSearchParams(location.search).get('from') || '').match(/^(planning|fixing|participating)-([1-9])$/);
  if (back && from) {
    const [name, unit] = PATHS[from[1]];
    back.querySelector('a').setAttribute('href', `../${from[1]}/${/index\.html$/.test(location.pathname) ? 'index.html' : ''}#${unit === 'step' ? 'step' : 'pq'}-${from[2]}`);
    back.querySelector('.backto-t').textContent = `Back to ${name}, ${unit} ${from[2]}`;
    back.hidden = false;
  }

  // Proposal B: arriving by a connection chip. The target gets a visible
  // "Linked here" label and an outline, and stays marked until the next one.
  // Proposal B: the top menu. Without this script each group's links show
  // in full. With it, each group name becomes a button that shows or hides
  // its links (a disclosure, not an application menu): Escape closes it and
  // returns focus, and so does moving focus or clicking elsewhere.
  const topnav = document.querySelector('.topnav');
  if (topnav) {
    const groups = [...topnav.querySelectorAll('.dd')].map(li => {
      const t = li.querySelector('.dd-t'), m = li.querySelector('.dd-m');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'dd-b'; b.id = t.id; b.innerHTML = t.innerHTML;
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', m.id);
      t.replaceWith(b); m.hidden = true;
      return { li, b, m };
    });
    const close = (g, refocus) => { g.b.setAttribute('aria-expanded', 'false'); g.m.hidden = true; if (refocus) g.b.focus(); };
    for (const g of groups) {
      g.b.addEventListener('click', () => {
        const open = g.b.getAttribute('aria-expanded') !== 'true';
        for (const o of groups) if (o !== g) close(o);
        g.b.setAttribute('aria-expanded', String(open)); g.m.hidden = !open;
      });
      g.li.addEventListener('keydown', e => { if (e.key === 'Escape' && !g.m.hidden) { e.stopPropagation(); close(g, true); } });
      g.li.addEventListener('focusout', e => { if (!g.li.contains(e.relatedTarget)) close(g); });
    }
    document.addEventListener('click', e => { for (const g of groups) if (!g.li.contains(e.target)) close(g); });
    // Small screens: one Menu button shows or hides the whole menu.
    const tog = document.querySelector('.navtoggle');
    if (tog) {
      tog.hidden = false;
      tog.addEventListener('click', () => { const open = tog.getAttribute('aria-expanded') !== 'true'; tog.setAttribute('aria-expanded', String(open)); topnav.classList.toggle('open', open); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && topnav.classList.contains('open') && !groups.some(g => !g.m.hidden)) { tog.setAttribute('aria-expanded', 'false'); topnav.classList.remove('open'); tog.focus(); } });
    }
  }

  if (document.querySelector('.nhead')) {
    const mark = () => {
      for (const o of document.querySelectorAll('.arrived')) o.classList.remove('arrived');
      for (const t of document.querySelectorAll('.arrived-tag')) t.remove();
      const id = decodeURIComponent(location.hash.slice(1));
      const el = id && document.getElementById(id);
      if (!el || /^(main|questions)$/.test(id) || el.closest('.explorer')) return;
      el.classList.add('arrived');
      const tag = document.createElement('span');
      tag.className = 'arrived-tag'; tag.textContent = 'Linked here';
      const head = el.matches('h1,h2,h3,h4') ? null : el.querySelector('h2,h3,h4');
      if (head) head.before(tag); else if (el.matches('tr') && el.cells.length) el.cells[0].prepend(tag); else el.prepend(tag);
    };
    window.addEventListener('hashchange', mark);
    mark();
  }

  // Path steps: each step folds up as an accordion (WAI-ARIA APG pattern: a
  // button inside the step's heading, aria-expanded, aria-controls). Without
  // this script every step stays open. A step opens when a link or the address
  // points into it, and when the browser's find-in-page lands inside it.
  const stepSecs = [...document.querySelectorAll('section.step')];
  if (stepSecs.length) {
    const until = 'onbeforematch' in document.body;
    const setOpen = (sec, open) => {
      const b = sec.querySelector('.step-toggle'), p = sec.querySelector('.step-panel');
      b.setAttribute('aria-expanded', String(open));
      if (open) p.removeAttribute('hidden'); else p.setAttribute('hidden', until ? 'until-found' : '');
      sec.classList.toggle('open', open);
    };
    // One step open at a time: opening a step closes the others. "Open all
    // steps" still opens every step, for reading or printing the whole path.
    const only = sec => { for (const o of stepSecs) if (o !== sec) setOpen(o, false); setOpen(sec, true); };
    for (const sec of stepSecs) {
      const h = sec.querySelector('h3');
      const panel = document.createElement('div');
      panel.className = 'step-panel'; panel.id = sec.id + '-panel';
      let n = h.nextSibling;
      while (n) { const nx = n.nextSibling; panel.appendChild(n); n = nx; }
      sec.appendChild(panel);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'step-toggle'; b.setAttribute('aria-controls', panel.id);
      while (h.firstChild) b.appendChild(h.firstChild);
      b.insertAdjacentHTML('beforeend', '<svg class="chev" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      h.appendChild(b);
      b.addEventListener('click', () => {
        const opening = b.getAttribute('aria-expanded') !== 'true';
        // Keep the button where it is on screen while steps above it close.
        const y = b.getBoundingClientRect().top;
        if (opening) only(sec); else setOpen(sec, false);
        window.scrollBy(0, b.getBoundingClientRect().top - y);
      });
      panel.addEventListener('beforematch', () => only(sec));
      setOpen(sec, false);
    }
    const all = document.createElement('div');
    all.className = 'acc-all';
    all.innerHTML = '<button type="button" class="btn" data-open="1">Open all steps</button><button type="button" class="btn" data-open="0">Close all steps</button>';
    for (const b of all.querySelectorAll('button')) b.addEventListener('click', () => { for (const sec of stepSecs) setOpen(sec, b.dataset.open === '1'); });
    const top = document.getElementById('steps-list');
    if (top) top.append(all); else stepSecs[0].before(all);
    const openFor = id => { const t = id && document.getElementById(id); const sec = t && t.closest('section.step'); if (sec) only(sec); return sec; };
    // Links to a step: open it before the browser scrolls to it.
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href*="#"]'); if (!a || a.pathname !== location.pathname) return;
      openFor(decodeURIComponent(a.hash.slice(1)));
    }, true);
    window.addEventListener('hashchange', () => openFor(decodeURIComponent(location.hash.slice(1))));
    const first = openFor(decodeURIComponent(location.hash.slice(1)));
    if (first) first.scrollIntoView();
  }
})();

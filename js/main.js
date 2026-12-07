/* Portfólio — Luís Fernando Moura
   JavaScript puro, sem dependências. Cada bloco é independente e falha em silêncio. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function sstore(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ------------------------------------------------------------------ idioma */
  var ptCache = new WeakMap();
  var ATTRS = [['data-en-aria', 'aria-label'], ['data-en-title', 'title'], ['data-en-alt', 'alt']];
  var lang = store('lang') === 'en' ? 'en' : 'pt';
  var TITLES = {
    pt: 'Luís Fernando Moura — Desenvolvedor Fullstack Júnior · IA aplicada · Blue Team',
    en: 'Luís Fernando Moura — Junior Fullstack Developer · Applied AI · Blue Team'
  };
  var ROLES = {
    pt: ['Desenvolvedor Fullstack Júnior', 'React · TypeScript · Node', 'Python · IA aplicada (RAG, LLMs)', 'Blue Team · segurança defensiva'],
    en: ['Junior Fullstack Developer', 'React · TypeScript · Node', 'Python · Applied AI (RAG, LLMs)', 'Blue Team · defensive security']
  };

  function setLang(next, persist) {
    lang = next === 'en' ? 'en' : 'pt';
    root.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title = TITLES[lang];
    $$('[data-en]').forEach(function (el) {
      if (!ptCache.has(el)) ptCache.set(el, el.innerHTML);
      el.innerHTML = lang === 'en' ? el.getAttribute('data-en') : ptCache.get(el);
    });
    ATTRS.forEach(function (pair) {
      $$('[' + pair[0] + ']').forEach(function (el) {
        var key = pair[0];
        var cache = el.__attrPt || (el.__attrPt = {});
        if (!(key in cache)) cache[key] = el.getAttribute(pair[1]) || '';
        el.setAttribute(pair[1], lang === 'en' ? el.getAttribute(key) : cache[key]);
      });
    });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    if (persist) store('lang', lang);
    typedRestart();
    renderGh();
  }

  /* ------------------------------------------------------------------ typed */
  var typedEl = $('#typed');
  var typedTimer = null, tIdx = 0, tPos = 0, tDir = 1, tHold = 0;
  function typedRestart() {
    if (!typedEl) return;
    clearTimeout(typedTimer);
    tIdx = 0; tPos = 0; tDir = 1; tHold = 0;
    if (reduceMotion) { typedEl.textContent = ROLES[lang][0]; return; }
    typedEl.textContent = '';
    typedTick();
  }
  function typedTick() {
    var full = ROLES[lang][tIdx % ROLES[lang].length];
    if (tDir === 1) {
      if (tPos < full.length) { tPos++; }
      else if (tHold++ > 28) { tDir = -1; tHold = 0; }
    } else {
      if (tPos > 0) { tPos--; }
      else { tDir = 1; tIdx++; }
    }
    typedEl.textContent = full.slice(0, tPos);
    typedTimer = setTimeout(typedTick, tDir === 1 ? 55 : 28);
  }

  /* ------------------------------------------------------------------ nav + HUD */
  var nav = $('#nav'), menuBtn = $('#menu-btn');
  function closeMenu() { if (!nav) return; nav.classList.remove('open'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  $$('.nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('click', function (e) { if (nav && nav.classList.contains('open') && !nav.contains(e.target) && e.target !== menuBtn && !menuBtn.contains(e.target)) closeMenu(); });
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });

  var sections = $$('main section[id]');
  var links = {};
  $$('.nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var lvEl = $('#lv'), xpEl = $('#xp'), toast = $('#toast'), toastTimer = null;
  var currentId = null, firstPaint = true;

  function showToast(sec) {
    if (!toast || reduceMotion || firstPaint) return;
    var name = lang === 'en' ? (sec.getAttribute('data-area-en') || sec.getAttribute('data-area')) : sec.getAttribute('data-area');
    toast.innerHTML = (lang === 'en' ? 'Area' : 'Área') + ' <b>▸</b> ' + name;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1700);
  }

  function setCurrent(id) {
    if (id === currentId) return;
    currentId = id;
    Object.keys(links).forEach(function (k) {
      if (k === id) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current');
    });
    var idx = sections.findIndex(function (s) { return s.id === id; });
    if (lvEl && idx >= 0) lvEl.textContent = 'LV ' + (idx + 1);
    if (idx >= 0) showToast(sections[idx]);
  }

  function updateScroll() {
    var h = root.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (xpEl) xpEl.style.width = (p * 100).toFixed(1) + '%';
    // seção ativa: última cuja parte de cima já passou de ~35% da altura da janela
    var line = window.innerHeight * 0.35, cur = sections[0];
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= line) cur = s; });
    if (p > 0.995) cur = sections[sections.length - 1];
    setCurrent(cur.id);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { updateScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', updateScroll);

  /* ------------------------------------------------------------------ reveal */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = ((i % 4) * 60) + 'ms'; io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ------------------------------------------------------------------ filtros de projetos */
  var filterBtns = $$('.filter'), cards = $$('.project');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var grid = $('#projects'); if (grid) grid.classList.toggle('filtered', f !== 'all');
      cards.forEach(function (c) {
        var show = f === 'all' || c.getAttribute('data-group') === f;
        c.hidden = !show;
        if (show) c.classList.add('in');
      });
    });
  });

  /* ------------------------------------------------------------------ GitHub (números e atividade reais) */
  var GH_USER = 'lumoura0';
  var ghData = null;
  function renderGh() {
    if (!ghData) return;
    if (ghData.user) {
      var r = $('[data-gh="repos"]'), f = $('[data-gh="followers"]');
      if (r && typeof ghData.user.public_repos === 'number') r.textContent = ghData.user.public_repos;
      if (f && typeof ghData.user.followers === 'number') f.textContent = ghData.user.followers;
    }
  }
  function loadGh() {
    var cached = null;
    try { cached = JSON.parse(sstore('gh-cache') || 'null'); } catch (e) { cached = null; }
    if (cached && Date.now() - cached.t < 10 * 60 * 1000) { ghData = cached.d; renderGh(); return; }
    if (!window.fetch) return;
    fetch('https://api.github.com/users/' + GH_USER)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (user) {
        if (!user) return;
        ghData = { user: user };
        sstore('gh-cache', JSON.stringify({ t: Date.now(), d: { user: { public_repos: user.public_repos, followers: user.followers } } }));
        renderGh();
      }).catch(function () { /* mantém os números estáticos do HTML */ });
  }

  /* ------------------------------------------------------------------ tela de inicialização */
  function boot() {
    var el = $('#boot');
    if (!el || !root.classList.contains('booting')) return;
    var logEl = $('#boot-log'), bar = $('#boot-bar');
    var lines = lang === 'en'
      ? ['> connecting to server...', '> syncing profile lumoura0... OK', '> loading projects... OK', '> session started']
      : ['> conectando ao servidor...', '> sincronizando perfil lumoura0... OK', '> carregando projetos... OK', '> sessão iniciada'];
    var i = 0, done = false;
    function finish() {
      if (done) return; done = true;
      sstore('booted', '1');
      root.classList.add('boot-out');
      setTimeout(function () { root.classList.remove('booting'); root.classList.remove('boot-out'); }, 450);
    }
    function step() {
      if (done) return;
      if (i < lines.length) {
        logEl.textContent += (i ? '\n' : '') + lines[i];
        i++;
        if (bar) bar.style.width = Math.round((i / lines.length) * 100) + '%';
        setTimeout(step, 300);
      } else setTimeout(finish, 350);
    }
    el.addEventListener('click', finish);
    document.addEventListener('keydown', finish, { once: true });
    step();
  }

  /* ------------------------------------------------------------------ init */
  setLang(lang, false);
  updateScroll();
  firstPaint = false;
  boot();
  loadGh();
})();

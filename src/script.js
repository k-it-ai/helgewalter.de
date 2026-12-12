// helgewalter.de — small helpers, no libraries

(function () {
  // Year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Header: transparent over the hero, solid afterwards
  var header = document.querySelector('.site-header');
  var hero = document.querySelector('.hero');
  if (header && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      header.classList.toggle('is-solid', !entries[0].isIntersecting);
    }, { rootMargin: '-64px 0px 0px 0px' }).observe(hero);
  }

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  if (toggle && header) {
    var setOpen = function (open) {
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    };
    toggle.addEventListener('click', function () { setOpen(!header.classList.contains('is-open')); });
    document.querySelectorAll('#site-nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    // tap outside the open menu closes it
    document.addEventListener('click', function (e) {
      if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
    });
  }

  // Active nav link: a house becomes "current" once the divider line above it
  // reaches the bottom of the header
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if (links.length && targets.every(Boolean)) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var line = header ? header.getBoundingClientRect().bottom + 24 : 90;
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      var active = -1;
      targets.forEach(function (el, i) {
        if (el.getBoundingClientRect().top <= line) active = i;
      });
      if (atBottom && active > -1) active = targets.length - 1;
      links.forEach(function (a, i) {
        if (i === active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Galleries: scroll-snap track + arrows + dots
  var arrowSvg = function (d) {
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' + d + '"/></svg>';
  };
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var track = g.querySelector('.gallery-track');
    var slides = track.querySelectorAll('img');
    if (slides.length < 2) return;

    var ui = document.createElement('div');
    ui.className = 'gallery-ui';
    var dots = document.createElement('div');
    dots.className = 'dots';
    var arrows = document.createElement('div');
    arrows.className = 'arrows';
    arrows.innerHTML =
      '<button type="button" data-dir="-1" aria-label="Vorheriges Bild">' + arrowSvg('M10 3L5 8l5 5') + '</button>' +
      '<button type="button" data-dir="1" aria-label="Nächstes Bild">' + arrowSvg('M6 3l5 5-5 5') + '</button>';
    slides.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Bild ' + (i + 1) + ' von ' + slides.length);
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    ui.appendChild(dots);
    ui.appendChild(arrows);
    g.appendChild(ui);

    var current = 0;
    function go(i) {
      current = (i + slides.length) % slides.length;
      track.scrollTo({ left: current * track.clientWidth });
    }
    function mark() {
      current = Math.round(track.scrollLeft / track.clientWidth);
      dots.querySelectorAll('button').forEach(function (b, i) {
        if (i === current) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
    arrows.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) go(current + Number(b.dataset.dir));
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    });
    var t;
    track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(mark, 60); }, { passive: true });
    mark();
  });
})();

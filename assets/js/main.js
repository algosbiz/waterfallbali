(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header: solid background once the page is scrolled
  var header = document.querySelector('[data-header]');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal elements as they scroll into view
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Count-up numbers in the hero
  if (!reduce) {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var end = parseInt(el.getAttribute('data-count'), 10) || 0, start = null;
      function step(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / 1200, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      el.textContent = '0';
      setTimeout(function () { requestAnimationFrame(step); }, 600);
    });
  }

  // Region filter on the waterfalls page
  var bar = document.querySelector('[data-filters]');
  var grid = document.querySelector('[data-filter-grid]');
  if (bar && grid) {
    var empty = document.querySelector('[data-filter-empty]');
    var fee = parseInt(new URLSearchParams(window.location.search).get('fee'), 10) || 0;
    var current = 'all';
    var note = document.querySelector('[data-fee-note]');
    function lowest(card) {
      var m = (card.getAttribute('data-ticket') || '').match(/IDR ([\d,]+)/);
      return m ? parseInt(m[1].replace(/,/g, ''), 10) : Infinity;
    }
    function apply(region) {
      var shown = 0;
      current = region;
      if (note) {
        note.hidden = !fee;
        note.querySelector('span').textContent = 'Showing waterfalls with tickets up to IDR ' + fee.toLocaleString('en-GB') + '.';
      }
      bar.querySelectorAll('.filter').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-filter') === region);
      });
      grid.querySelectorAll('.card').forEach(function (c) {
        var ok = (region === 'all' || c.getAttribute('data-region') === region) && (!fee || lowest(c) <= fee);
        c.hidden = !ok;
        if (ok) { shown++; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
      });
      if (empty) empty.hidden = shown > 0;
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.filter');
      if (!b) return;
      var r = b.getAttribute('data-filter');
      apply(r);
      var url = new URL(window.location.href);
      if (r === 'all') url.searchParams.delete('region'); else url.searchParams.set('region', r);
      history.replaceState(null, '', url);
    });
    var initial = new URLSearchParams(window.location.search).get('region');
    if (initial && bar.querySelector('[data-filter="' + initial + '"]')) apply(initial);
    else if (fee) apply('all');
    if (note) note.querySelector('[data-fee-clear]').addEventListener('click', function () {
      fee = 0;
      var url = new URL(window.location.href);
      url.searchParams.delete('fee');
      history.replaceState(null, '', url);
      apply(current);
    });
  }

  // Search card: a chosen waterfall opens its guide, otherwise the list is filtered
  var finder = document.querySelector('[data-finder]');
  if (finder) {
    finder.addEventListener('submit', function (e) {
      e.preventDefault();
      var guide = finder.elements.guide.value;
      if (guide) { window.location.href = guide; return; }
      var q = new URLSearchParams();
      ['region', 'fee'].forEach(function (k) { if (finder.elements[k].value) q.set(k, finder.elements[k].value); });
      window.location.href = finder.getAttribute('action') + (q.toString() ? '?' + q : '');
    });
  }

  // Question cards: arrows scroll one card at a time
  var track = document.querySelector('[data-track]');
  if (track) {
    var prev = document.querySelector('[data-track-prev]'), next = document.querySelector('[data-track-next]');
    var move = function (dir) {
      track.scrollBy({ left: dir * (track.firstElementChild.offsetWidth + 20), behavior: reduce ? 'auto' : 'smooth' });
    };
    var ends = function () {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    prev.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });
    track.addEventListener('scroll', ends, { passive: true });
    window.addEventListener('resize', ends);
    ends();
  }

  // Big hero word sinks a little behind the traveller while scrolling
  var word = document.querySelector('[data-hero-word]');
  if (word && !reduce) {
    window.addEventListener('scroll', function () {
      if (window.scrollY < window.innerHeight) word.style.translate = '0 ' + (window.scrollY * 0.18).toFixed(1) + 'px';
    }, { passive: true });
  }

  // Sekumpul video: smaller file on phones. Phones only autoplay muted inline video, and
  // some (iPhone Low Power Mode, data saver) block autoplay until the first touch,
  // so we try again on the first tap or scroll. The photo stays underneath until it plays.
  var heroVideo = document.querySelector('[data-hero-video]');
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.setAttribute('muted', '');
    heroVideo.setAttribute('playsinline', '');
    heroVideo.setAttribute('webkit-playsinline', '');
    heroVideo.preload = 'auto';
    heroVideo.src = window.innerWidth <= 860 ? heroVideo.dataset.srcSm : heroVideo.dataset.srcLg;
    heroVideo.addEventListener('playing', function () { heroVideo.classList.add('is-playing'); });
    var playHero = function () {
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () {});
    };
    heroVideo.load();
    playHero();
    heroVideo.addEventListener('canplay', playHero, { once: true });
    var kick = function () {
      if (heroVideo.paused) playHero();
      ['touchstart', 'click', 'scroll'].forEach(function (ev) { window.removeEventListener(ev, kick); });
    };
    ['touchstart', 'click', 'scroll'].forEach(function (ev) { window.addEventListener(ev, kick, { passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && heroVideo.paused) playHero(); });
  }

  // Day / night switch
  var root = document.documentElement;
  var themeBtn = document.querySelector('[data-theme-toggle]');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var animTimer;
  function syncThemeUi() {
    var night = root.getAttribute('data-theme') === 'night';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', night ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', night ? 'Switch to day mode' : 'Switch to night mode');
    }
    if (themeMeta) themeMeta.setAttribute('content', night ? '#0e1110' : '#161817');
  }
  syncThemeUi();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'night' ? 'day' : 'night';
      if (!reduce) {
        root.classList.add('theme-anim');
        clearTimeout(animTimer);
        animTimer = setTimeout(function () { root.classList.remove('theme-anim'); }, 2200);
      }
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('wb-theme', next); } catch (e) {}
      syncThemeUi();
    });
  }

  // Close the mobile menu after choosing a link
  var toggle = document.getElementById('nav-toggle');
  document.querySelectorAll('.nav a').forEach(function (a) {
    a.addEventListener('click', function () { if (toggle) toggle.checked = false; });
  });
})();

// Gallery lightbox (native <dialog>)
(function () {
  var dlg = document.querySelector('[data-lightbox-dialog]');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  var img = dlg.querySelector('img'), cap = dlg.querySelector('figcaption'), idx = 0;
  function show(i) {
    idx = (i + links.length) % links.length;
    img.src = links[idx].getAttribute('href');
    img.alt = cap.textContent = links[idx].getAttribute('data-caption') || '';
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) { e.preventDefault(); show(i); dlg.showModal(); });
  });
  dlg.querySelector('[data-lb-close]').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('[data-lb-prev]').addEventListener('click', function () { show(idx - 1); });
  dlg.querySelector('[data-lb-next]').addEventListener('click', function () { show(idx + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.tagName === 'FIGURE') dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();

/* YouTube video: swap the thumbnail for the player on click */
document.querySelectorAll("a[data-yt]").forEach(function (link) {
  link.addEventListener("click", function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var box = document.createElement("div");
    box.className = "yt-box";
    var frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + link.dataset.yt + "?autoplay=1&rel=0&playsinline=1";
    frame.title = link.dataset.title;
    frame.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    box.appendChild(frame);
    link.replaceWith(box);
    frame.focus();
  });
});

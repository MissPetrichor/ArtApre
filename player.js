// Mini music player (bottom-right). Starts playing automatically when the site is
// opened (or on the first tap/click if the browser blocks autoplay), shuffles by
// default, remembers track / position / volume between pages, and steps aside
// when a video is played.
(function () {
  var PLAYLIST = [
    { title: 'About You', artist: 'The 1975', src: 'assets/music/vidssave.com The 1975 - About You (Official) 128KBPS.mp3' },
    { title: 'Backburner', artist: 'NIKI', src: 'assets/music/NIKI_-_Backburner_Official_Lyric_Video.mp3' },
    { title: 'Inner Child', artist: 'TONEEJAY', src: 'assets/music/TONEEJAY_-_Inner_Child_Official_Lyric_Video.mp3' },
    { title: 'Last Night on Earth', artist: 'Green Day', src: 'assets/music/Last_Night_on_Earth_-_Green_Day_Lyrics.mp3' },
    { title: 'I Thought I Saw Your Face Today', artist: 'She & Him', src: 'assets/music/She_Him_-_I_Thought_I_Saw_Your_Face_Today_Official_Lyric_Video.mp3' },
    { title: 'Happiness', artist: 'Rex Orange County', src: 'assets/music/Rex_Orange_County_-_Happiness_Official_Audio.mp3' },
    { title: 'Merry Christmas, Please Don\u2019t Call', artist: 'Bleachers', src: 'assets/music/vidssave.com Bleachers - Merry Christmas, Please Don\'t Call (Lyrics) 256KBPS.mp3' }
  ];
  var KEY = 'sixCuratorsPlayer';

  /* ---------- saved state ---------- */
  var state = { i: 0, t: 0, playing: false, vol: 0.7, muted: false, open: null, shuffle: true, order: null, pos: 0 };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') for (var k in state) if (k in saved) state[k] = saved[k];
  } catch (e) {}
  if (!(state.i >= 0 && state.i < PLAYLIST.length)) state.i = 0;
  state.shuffle = state.shuffle !== false; // shuffle is ON unless the visitor turned it off

  // A new visit (first page of a browser session) starts the music by itself.
  var freshVisit = true;
  try {
    freshVisit = !sessionStorage.getItem(KEY + ':session');
    sessionStorage.setItem(KEY + ':session', '1');
  } catch (e) {}

  /* ---------- shuffle order ---------- */
  function makeOrder(first) {
    var a = [], n = PLAYLIST.length, j, tmp;
    for (var x = 0; x < n; x++) if (x !== first) a.push(x);
    for (var y = a.length - 1; y > 0; y--) {
      j = Math.floor(Math.random() * (y + 1)); tmp = a[y]; a[y] = a[j]; a[j] = tmp;
    }
    return first == null ? a : [first].concat(a);
  }
  function validOrder(o) {
    if (!Array.isArray(o) || o.length !== PLAYLIST.length) return false;
    var seen = {};
    for (var x = 0; x < o.length; x++) {
      if (!(o[x] >= 0 && o[x] < PLAYLIST.length) || seen[o[x]]) return false;
      seen[o[x]] = 1;
    }
    return true;
  }
  if (freshVisit && state.shuffle) {
    // pick a random song to open with
    state.i = Math.floor(Math.random() * PLAYLIST.length);
    state.t = 0;
    state.order = makeOrder(state.i);
    state.pos = 0;
  }
  if (!validOrder(state.order) || state.order[state.pos] !== state.i) {
    state.order = makeOrder(state.i);
    state.pos = 0;
  }
  var wide = window.matchMedia('(min-width: 821px)').matches;
  var isOpen = state.open === null ? wide : !!state.open; // first visit: open on desktop, closed on phones

  function save() {
    try {
      if (audio.readyState > 0) state.t = audio.currentTime || 0;
      state.playing = !audio.paused;
      state.vol = audio.volume;
      state.muted = audio.muted;
      state.open = isOpen;
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
  }

  /* ---------- audio ---------- */
  var audio = new Audio();
  audio.preload = 'metadata';
  audio.volume = Math.min(1, Math.max(0, state.vol));
  audio.muted = !!state.muted;

  /* ---------- markup ---------- */
  var ICON = {
    note: '<svg viewBox="-2 0 24 19" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M9 3v11.55A4 4 0 1 0 11 18V8h6V3H9z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zM9.5 12 18 18V6z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M10.59 9.17 5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12z"/></svg>',
    mute: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 10l5 5 5-5z"/></svg>'
  };

  var root = document.createElement('div');
  root.className = 'mp';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Music player');
  root.innerHTML =
    '<button type="button" class="mp-fab" aria-label="Open music player" aria-expanded="false">' +
      '<span class="mp-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<span class="mp-note">' + ICON.note + '</span>' +
    '</button>' +
    '<div class="mp-panel">' +
      '<div class="mp-top">' +
        '<div class="mp-info"><div class="mp-title"></div><div class="mp-artist"></div></div>' +
        '<button type="button" class="mp-btn mp-collapse" aria-label="Minimize music player">' + ICON.close + '</button>' +
      '</div>' +
      '<div class="mp-seek"><span class="mp-cur">0:00</span>' +
        '<input type="range" class="mp-bar" min="0" max="1000" value="0" step="1" aria-label="Seek">' +
        '<span class="mp-dur">0:00</span></div>' +
      '<div class="mp-controls">' +
        '<button type="button" class="mp-btn mp-prev" aria-label="Previous track">' + ICON.prev + '</button>' +
        '<button type="button" class="mp-btn mp-play" aria-label="Play">' + ICON.play + '</button>' +
        '<button type="button" class="mp-btn mp-next" aria-label="Next track">' + ICON.next + '</button>' +
        '<button type="button" class="mp-btn mp-shuffle" aria-label="Shuffle" aria-pressed="true" title="Shuffle">' + ICON.shuffle + '</button>' +
        '<span class="mp-spacer"></span>' +
        '<button type="button" class="mp-btn mp-mute" aria-label="Mute">' + ICON.vol + '</button>' +
        '<input type="range" class="mp-vol" min="0" max="100" value="70" aria-label="Volume">' +
      '</div>' +
    '</div>';
  document.body.appendChild(root);

  function $(s) { return root.querySelector(s); }
  var fab = $('.mp-fab'), titleEl = $('.mp-title'), artistEl = $('.mp-artist');
  var shuffleBtn = $('.mp-shuffle'), playBtn = $('.mp-play'), prevBtn = $('.mp-prev'), nextBtn = $('.mp-next');
  var muteBtn = $('.mp-mute'), vol = $('.mp-vol'), bar = $('.mp-bar');
  var curEl = $('.mp-cur'), durEl = $('.mp-dur');

  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function renderOpen() {
    root.classList.toggle('open', isOpen);
    fab.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function renderPlaying() {
    var playing = !audio.paused;
    root.classList.toggle('playing', playing);
    playBtn.innerHTML = playing ? ICON.pause : ICON.play;
    playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }

  function renderShuffle() {
    shuffleBtn.classList.toggle('on', state.shuffle);
    shuffleBtn.setAttribute('aria-pressed', state.shuffle ? 'true' : 'false');
    shuffleBtn.title = state.shuffle ? 'Shuffle: on' : 'Shuffle: off';
  }

  // Index of the track `dir` steps away (+1 next, -1 previous), honouring shuffle.
  function step(dir) {
    if (!state.shuffle) return (state.i + dir + PLAYLIST.length) % PLAYLIST.length;
    var pos = state.pos + dir;
    if (pos >= state.order.length) { state.order = makeOrder(null); // new round, avoid repeating the current song first
      if (state.order[0] === state.i && state.order.length > 1) state.order.push(state.order.shift());
      pos = 0; }
    else if (pos < 0) pos = state.order.length - 1;
    state.pos = pos;
    return state.order[pos];
  }

  function renderVolume() {
    vol.value = Math.round(audio.volume * 100);
    muteBtn.innerHTML = (audio.muted || audio.volume === 0) ? ICON.mute : ICON.vol;
    muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
  }

  function loadTrack(i, startAt) {
    state.i = (i + PLAYLIST.length) % PLAYLIST.length;
    var t = PLAYLIST[state.i];
    audio.src = t.src;
    titleEl.textContent = t.title;
    artistEl.textContent = t.artist + '  \u00b7  ' + (state.i + 1) + '/' + PLAYLIST.length;
    titleEl.title = t.title + ' \u2014 ' + t.artist;
    bar.value = 0; curEl.textContent = '0:00'; durEl.textContent = '0:00';
    if (startAt > 0) {
      audio.addEventListener('loadedmetadata', function once() {
        audio.removeEventListener('loadedmetadata', once);
        try { audio.currentTime = Math.min(startAt, Math.max(0, audio.duration - 1)); } catch (e) {}
      });
    }
    if ('mediaSession' in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist });
    }
  }

  function pauseVideos() {
    Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) { v.pause(); });
  }

  function play() {
    pauseVideos();
    var p = audio.play();
    if (p && p.catch) p.catch(function () { renderPlaying(); });
  }

  function toggle() { audio.paused ? play() : audio.pause(); }
  function go(i, keepPlaying) {
    loadTrack(i, 0);
    if (keepPlaying) play();
    save();
  }

  /* ---------- events ---------- */
  fab.addEventListener('click', function () { isOpen = true; renderOpen(); save(); });
  $('.mp-collapse').addEventListener('click', function () { isOpen = false; renderOpen(); save(); fab.focus(); });
  playBtn.addEventListener('click', toggle);
  prevBtn.addEventListener('click', function () {
    if (audio.currentTime > 3) { audio.currentTime = 0; } else { go(step(-1), !audio.paused); }
  });
  nextBtn.addEventListener('click', function () { go(step(1), !audio.paused); });
  shuffleBtn.addEventListener('click', function () {
    state.shuffle = !state.shuffle;
    if (state.shuffle) { state.order = makeOrder(state.i); state.pos = 0; }
    renderShuffle(); save();
  });
  muteBtn.addEventListener('click', function () { audio.muted = !audio.muted; renderVolume(); save(); });
  vol.addEventListener('input', function () {
    audio.volume = vol.value / 100;
    audio.muted = false;
    renderVolume();
  });
  vol.addEventListener('change', save);

  var seeking = false;
  bar.addEventListener('input', function () {
    seeking = true;
    if (audio.duration) curEl.textContent = fmt(audio.duration * bar.value / 1000);
  });
  bar.addEventListener('change', function () {
    if (audio.duration) audio.currentTime = audio.duration * bar.value / 1000;
    seeking = false;
    save();
  });

  var lastSave = 0;
  audio.addEventListener('timeupdate', function () {
    if (!seeking && audio.duration) {
      bar.value = Math.round(audio.currentTime / audio.duration * 1000);
      curEl.textContent = fmt(audio.currentTime);
    }
    var now = Date.now();
    if (now - lastSave > 1000) { lastSave = now; save(); }
  });
  audio.addEventListener('loadedmetadata', function () { durEl.textContent = fmt(audio.duration); });
  audio.addEventListener('play', function () { renderPlaying(); save(); });
  audio.addEventListener('pause', function () { renderPlaying(); save(); });
  audio.addEventListener('ended', function () { go(step(1), true); });
  audio.addEventListener('volumechange', renderVolume);

  // A video starting takes priority; the music does not resume by itself afterwards.
  document.addEventListener('play', function (e) {
    if (e.target && e.target.tagName === 'VIDEO' && !audio.paused) audio.pause();
  }, true);

  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', play);
      navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { go(step(-1), !audio.paused); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { go(step(1), !audio.paused); });
    } catch (e) {}
  }

  /* ---------- start ---------- */
  // Auto-start on a new visit; between pages, carry on only if it was playing.
  var wantPlay = freshVisit || state.playing;
  loadTrack(state.i, state.t);
  renderOpen();
  renderVolume();
  renderShuffle();
  renderPlaying();

  if (wantPlay) {
    var p = audio.play();
    if (p && p.catch) p.catch(function () {
      // Browsers block sound until the visitor interacts with the page,
      // so start on the very first tap / click / key press instead.
      renderPlaying();
      var evs = ['pointerdown', 'click', 'touchend', 'keydown'];
      function kick() {
        evs.forEach(function (n) { document.removeEventListener(n, kick, true); });
        if (audio.paused && wantPlay) play();
      }
      evs.forEach(function (n) { document.addEventListener(n, kick, true); });
    });
  }
})();

/* ------------------------------------------------------------------
   Keep the music playing between pages.
   A normal link click reloads the page, which destroys the <audio> element
   (a gap on desktop, a fade-out / fade-in on iPhones). Instead, clicks on the
   site's own pages fetch the next page and swap its content in, so the player
   and its audio are never torn down. If anything goes wrong we fall back to a
   normal page load.
------------------------------------------------------------------ */
(function () {
  if (!window.fetch || !window.DOMParser || !window.URL || !history.pushState) return;
  if (location.protocol === 'file:') return; // fetch() cannot read local files

  var recorded = [];          // listeners added by the current page's inline scripts
  var token = 0;              // ignores out-of-date loads when links are clicked quickly
  var current = location.pathname + location.search;
  try { history.scrollRestoration = 'manual'; } catch (e) {}

  function persistent(el) {
    if (el.tagName === 'NAV' || (el.tagName === 'SCRIPT' && el.src)) return true;
    var c = el.classList;
    return !!c && (c.contains('nav-drawer') || c.contains('nav-scrim') || c.contains('mp'));
  }

  function syncNav(doc) {
    var wrap = document.querySelector('nav .wrap');
    var fresh = doc.querySelector('nav .wrap');
    if (!wrap || !fresh) return;
    var items = Array.prototype.filter.call(fresh.children, function (el) {
      return el.tagName === 'A' || el.tagName === 'SPAN';
    });
    Array.prototype.slice.call(wrap.children).forEach(function (el) {
      if (el.tagName === 'A' || el.tagName === 'SPAN') wrap.removeChild(el);
    });
    items.forEach(function (el) { wrap.appendChild(document.importNode(el, true)); });
    var drawer = document.querySelector('.nav-drawer');
    if (drawer) {
      drawer.innerHTML = '';
      items.forEach(function (el) { drawer.appendChild(document.importNode(el, true)); });
    }
  }

  function runScripts(list) {
    var docAdd = document.addEventListener, winAdd = window.addEventListener;
    document.addEventListener = function (t, f, o) { recorded.push([document, t, f, o]); return docAdd.call(document, t, f, o); };
    window.addEventListener = function (t, f, o) { recorded.push([window, t, f, o]); return winAdd.call(window, t, f, o); };
    try {
      list.forEach(function (text) {
        var s = document.createElement('script');
        s.textContent = text;
        document.body.appendChild(s);
        document.body.removeChild(s);
      });
    } finally {
      delete document.addEventListener;
      delete window.addEventListener;
    }
  }

  function render(doc, y) {
    // forget the old page's global listeners so they don't pile up
    recorded.forEach(function (r) { r[0].removeEventListener(r[1], r[2], r[3]); });
    recorded = [];

    var open = document.querySelector('.nav-drawer.open');
    if (open) { var tg = document.querySelector('.nav-toggle'); if (tg) tg.click(); }
    document.body.style.overflow = '';

    Array.prototype.slice.call(document.body.children).forEach(function (el) {
      if (!persistent(el)) document.body.removeChild(el);
    });

    var frag = document.createDocumentFragment(), scripts = [];
    Array.prototype.slice.call(doc.body.children).forEach(function (el) {
      if (persistent(el)) return;
      if (el.tagName === 'SCRIPT') { scripts.push(el.textContent); return; }
      var copy = document.importNode(el, true);
      Array.prototype.forEach.call(copy.querySelectorAll('script'), function (sc) {
        scripts.push(sc.textContent); sc.parentNode.removeChild(sc);
      });
      frag.appendChild(copy);
    });
    var nav = document.querySelector('nav');
    nav.parentNode.insertBefore(frag, nav.nextSibling);

    document.title = doc.title;
    syncNav(doc);
    runScripts(scripts);
    current = location.pathname + location.search;

    if (location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))) {
      document.getElementById(decodeURIComponent(location.hash.slice(1))).scrollIntoView();
    } else {
      window.scrollTo(0, y || 0);
    }
  }

  function load(url, push, y) {
    var mine = ++token;
    fetch(url, { credentials: 'same-origin' }).then(function (r) {
      var type = r.headers.get('content-type') || '';
      if (!r.ok || type.indexOf('text/html') < 0) throw new Error('not html');
      return r.text();
    }).then(function (html) {
      if (mine !== token) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      if (!doc.body || !document.querySelector('nav')) throw new Error('bad page');
      try { history.replaceState({ y: window.pageYOffset }, ''); } catch (e) {}
      if (push) history.pushState({ y: 0 }, '', url);
      render(doc, y);
    }).catch(function () {
      if (mine === token) location.href = url;
    });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || !/(\.html?|\/)$/.test(u.pathname)) return;
    if (u.pathname + u.search === location.pathname + location.search) return; // same page or #anchor
    e.preventDefault();
    load(u.href, true, 0);
  });

  window.addEventListener('popstate', function (e) {
    if (location.pathname + location.search === current) return; // only the #hash changed
    load(location.href, false, e.state && e.state.y);
  });
})();
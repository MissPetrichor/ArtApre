// Navigation behaviour:
//  - mobile: hamburger button opens a right-hand drawer over a blurred backdrop
//  - all sizes: the bar is sticky, slides away shortly after scrolling stops,
//    and slides back as soon as the page scrolls again
(function () {
  var nav = document.querySelector('nav');
  if (!nav) return;
  var wrap = nav.querySelector('.wrap');
  var brand = wrap && wrap.querySelector('b');
  if (!brand) return;

  var HIDE_DELAY = 1500;   // ms of stillness before the bar slides up
  var TOP_ZONE = 10;       // px from page top where the bar always stays visible
  var root = document.documentElement;

  /* ---------- hamburger button, drawer and backdrop ---------- */
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-toggle';
  btn.setAttribute('aria-label', 'Toggle navigation menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'nav-drawer');
  btn.innerHTML = '<span></span><span></span><span></span>';
  brand.after(btn);
  nav.classList.add('js-nav');

  var drawer = document.createElement('div');
  drawer.className = 'nav-drawer';
  drawer.id = 'nav-drawer';
  drawer.setAttribute('aria-label', 'Site menu');
  Array.prototype.forEach.call(wrap.children, function (el) {
    if (el === brand || el === btn) return;
    if (el.tagName === 'A' || el.tagName === 'SPAN') drawer.appendChild(el.cloneNode(true));
  });
  var scrim = document.createElement('div');
  scrim.className = 'nav-scrim';
  document.body.appendChild(scrim);
  document.body.appendChild(drawer);

  function menuOpen() { return drawer.classList.contains('open'); }

  function setMenu(open) {
    drawer.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    nav.classList.toggle('open', open);
    document.body.classList.toggle('nav-locked', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { showNav(); clearTimeout(timer); } else { scheduleHide(); }
  }

  btn.addEventListener('click', function () { setMenu(!menuOpen()); });
  scrim.addEventListener('click', function () { setMenu(false); });
  drawer.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen()) { setMenu(false); btn.focus(); }
  });

  var mq = window.matchMedia('(min-width: 821px)');
  var onMq = function (e) { if (e.matches && menuOpen()) setMenu(false); };
  if (mq.addEventListener) mq.addEventListener('change', onMq);
  else if (mq.addListener) mq.addListener(onMq);

  // The drawer starts just below the bar, so keep its height in a CSS variable.
  function measure() { root.style.setProperty('--nav-h', nav.offsetHeight + 'px'); }
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(nav);

  /* ---------- hide when scrolling stops, show when it resumes ---------- */
  var timer = null;
  var hovering = false;

  function showNav() { nav.classList.remove('nav-hidden'); }

  function scheduleHide() {
    clearTimeout(timer);
    if (menuOpen() || hovering || window.pageYOffset <= TOP_ZONE) return;
    timer = setTimeout(function () {
      if (!menuOpen() && !hovering && window.pageYOffset > TOP_ZONE) {
        nav.classList.add('nav-hidden');
      }
    }, HIDE_DELAY);
  }

  window.addEventListener('scroll', function () {
    showNav();
    scheduleHide();
  }, { passive: true });

  // Hover only counts on devices with a real pointer (touch taps would "stick").
  var canHover = window.matchMedia('(hover: hover)').matches;
  if (canHover) {
    nav.addEventListener('mouseenter', function () { hovering = true; showNav(); clearTimeout(timer); });
    nav.addEventListener('mouseleave', function () { hovering = false; scheduleHide(); });
  }
  // Keyboard focus keeps the bar visible; a tap-focused button should not.
  nav.addEventListener('focusin', function (e) {
    if (e.target.matches && e.target.matches(':focus-visible')) {
      hovering = true; showNav(); clearTimeout(timer);
    }
  });
  nav.addEventListener('focusout', function () { hovering = false; scheduleHide(); });

  // Desktop: moving the mouse to the top edge brings the bar back.
  document.addEventListener('mousemove', function (e) {
    if (e.clientY <= 40 && nav.classList.contains('nav-hidden')) {
      showNav();
      scheduleHide();
    }
  }, { passive: true });

  scheduleHide(); // page restored mid-scroll: start the countdown
})();
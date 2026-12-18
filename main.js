(function () {
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var cur = root.dataset.theme || "dark";
    var next = cur === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("wyrzak-theme", next); } catch (e) {}
  });
  var q = document.getElementById("q");
  var srchBtn = document.getElementById("srch");
  if (srchBtn && q) srchBtn.addEventListener("click", function () { q.scrollIntoView({ block: "center" }); q.focus(); });
  // Filtre simple des articles de la page courante
  function filter() {
    var v = q.value.trim().toLowerCase();
    document.querySelectorAll("#main article").forEach(function (a) {
      a.classList.toggle("hide", v && a.textContent.toLowerCase().indexOf(v) < 0);
    });
  }
  if (q) { q.addEventListener("input", filter); if (q.form) q.form.addEventListener("submit", function (e) { e.preventDefault(); filter(); }); }
})();

// Carrousel "Trending now" : boucle + autoplay (pause au survol / focus)
(function () {
  var list = document.querySelector(".tt");
  if (!list) return;
  var prev = document.getElementById("tprev"), next = document.getElementById("tnext");
  var timer = null, DELAY = 3500;
  function step() { var li = list.querySelector("li"); return li ? li.getBoundingClientRect().width + 32 : 300; }
  function atEnd() { return list.scrollLeft + list.clientWidth >= list.scrollWidth - 4; }
  function go(dir) {
    if (dir > 0) { atEnd() ? list.scrollTo({ left: 0 }) : list.scrollBy({ left: step() }); }
    else { list.scrollLeft <= 2 ? list.scrollTo({ left: list.scrollWidth }) : list.scrollBy({ left: -step() }); }
  }
  function stop() { clearInterval(timer); timer = null; }
  function start() {
    if (timer || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = setInterval(function () { go(1); }, DELAY);
  }
  prev.addEventListener("click", function () { go(-1); });
  next.addEventListener("click", function () { go(1); });
  var box = list.closest(".trending");
  box.addEventListener("mouseenter", stop);
  box.addEventListener("mouseleave", start);
  box.addEventListener("focusin", stop);
  box.addEventListener("focusout", start);
  box.addEventListener("touchstart", stop, { passive: true });
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  start();
})();

// Les placeholders d’articles restent statiques : aucun tilt ni animation au survol.

// Hauteur du header -> le hero des pages internes remplit exactement le reste de l'écran
(function () {
  var h = document.querySelector("header");
  function set() { if (h) document.documentElement.style.setProperty("--hh", h.offsetHeight + "px"); }
  set(); addEventListener("resize", set); addEventListener("load", set);
})();


// Cookie consent: essential by default, optional categories only with explicit choice.
(function () {
  var banner = document.getElementById('cookieBanner');
  var panel = document.getElementById('cookieSettingsPanel');
  if (!banner || !panel) return;
  var KEY = 'wyrzak-cookie-consent-v1';
  var analytics = document.getElementById('cookieAnalytics');
  var marketing = document.getElementById('cookieMarketing');
  var previousFocus = null;
  function readChoice() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function storeChoice(choice) {
    var record = { essential: true, analytics: !!choice.analytics, marketing: !!choice.marketing, savedAt: new Date().toISOString(), version: 1 };
    try { localStorage.setItem(KEY, JSON.stringify(record)); } catch (e) {}
    banner.hidden = true; panel.hidden = true;
  }
  function openSettings() {
    previousFocus = document.activeElement;
    var choice = readChoice() || {};
    analytics.checked = !!choice.analytics; marketing.checked = !!choice.marketing;
    panel.hidden = false; document.getElementById('cookieClose').focus();
  }
  function closeSettings() { panel.hidden = true; if (previousFocus && previousFocus.focus) previousFocus.focus(); }
  var saved = readChoice();
  if (!saved) banner.hidden = false;
  document.getElementById('cookieAccept').addEventListener('click', function () { storeChoice({ analytics: true, marketing: true }); });
  document.getElementById('cookieReject').addEventListener('click', function () { storeChoice({ analytics: false, marketing: false }); });
  document.getElementById('cookieSettings').addEventListener('click', openSettings);
  document.getElementById('cookieClose').addEventListener('click', closeSettings);
  document.getElementById('cookieCancel').addEventListener('click', closeSettings);
  document.getElementById('cookieSave').addEventListener('click', function () { storeChoice({ analytics: analytics.checked, marketing: marketing.checked }); });
  panel.addEventListener('click', function (e) { if (e.target === panel) closeSettings(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closeSettings(); });
  var policy = document.getElementById('cookiePolicyLink');
  if (policy) policy.addEventListener('click', function (e) { e.preventDefault(); openSettings(); });
})();

// Back-to-top control
(function () {
  var button = document.getElementById('backToTop');
  if (!button) return;
  function update() { button.classList.toggle('is-visible', window.scrollY > 420); }
  window.addEventListener('scroll', update, { passive: true });
  update();
  button.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
})();



// Home hero — Featured games strip: seamless autoplay, swipe / drag, next arrow
(function () {
  var track = document.getElementById("hhTrack");
  if (!track) return;
  var set = track.querySelector(".hh-set");
  var next = document.getElementById("hhNext");
  var clone = set.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  clone.querySelectorAll("a").forEach(function (a) { a.tabIndex = -1; });
  track.appendChild(clone);
  track.addEventListener("dragstart", function (e) { e.preventDefault(); });
  track.style.display = "flex";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pos = 0, last = 0, holdUntil = 0, hover = false, vis = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(track);
  function w() { return set.offsetWidth; }
  function wrap() { var W = w(); if (W && track.scrollLeft >= W) track.scrollLeft -= W; else if (W && track.scrollLeft <= 0) track.scrollLeft += W; }
  function hold(ms) { holdUntil = performance.now() + ms; }
  function frame(t) {
    var dt = Math.min(64, t - last) / 1000; last = t;
    if (t < holdUntil) { pos = track.scrollLeft; }
    else if (!document.hidden && vis) {
      pos += (hover ? 14 : 38) * dt;
      var W = w(); if (W && pos >= W) pos -= W;
      track.scrollLeft = pos;
    }
    requestAnimationFrame(frame);
  }
  ["pointerdown", "wheel", "touchstart", "keydown"].forEach(function (e) { track.addEventListener(e, function () { hold(3000); }, { passive: true }); });
  track.addEventListener("scroll", function () { if (performance.now() < holdUntil) wrap(); }, { passive: true });
  track.addEventListener("mouseenter", function () { hover = true; });
  track.addEventListener("mouseleave", function () { hover = false; });
  track.addEventListener("focusin", function () { hold(4000); });
  var prev = document.getElementById("hhPrev");
  function nudge(dir) {
    hold(2500);
    var li = set.querySelector("li"), step = (li ? li.getBoundingClientRect().width + 14 : 220) * 2 * dir;
    if (track.scrollLeft + step < 0) track.scrollLeft += w();
    track.style.scrollBehavior = "smooth"; track.scrollBy({ left: step });
    setTimeout(function () { track.style.scrollBehavior = "auto"; wrap(); pos = track.scrollLeft; }, 650);
  }
  if (prev) prev.addEventListener("click", function () { nudge(-1); });
  if (next) next.addEventListener("click", function () {
    hold(2500);
    var li = set.querySelector("li"), step = (li ? li.getBoundingClientRect().width + 14 : 220) * 2;
    track.style.scrollBehavior = "smooth"; track.scrollBy({ left: step });
    setTimeout(function () { track.style.scrollBehavior = "auto"; wrap(); pos = track.scrollLeft; }, 650);
  });
  // drag à la souris
  var down = false, sx = 0, sl = 0;
  var dragged = false;
  track.addEventListener("mousedown", function (e) { down = true; dragged = false; sx = e.pageX; sl = track.scrollLeft; });
  addEventListener("mouseup", function () { down = false; });
  addEventListener("mousemove", function (e) { if (!down) return; if (Math.abs(e.pageX - sx) > 5) dragged = true; hold(3000); track.scrollLeft = sl - (e.pageX - sx); wrap(); });
  // un glissement ne doit pas ouvrir la landing page du jeu
  track.addEventListener("click", function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  var dots = document.querySelectorAll("#hhDots li");
  function updDots() {
    var W = w(); if (!W || !dots.length) return;
    var i = Math.floor((track.scrollLeft % W) / W * dots.length);
    dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
  }
  track.addEventListener("scroll", updDots, { passive: true });
  if (!reduce) requestAnimationFrame(function (t) { last = t; frame(t); });
})();

// Hero : vidéo de fond — chargée seulement après le "load", sur grand écran et connexion correcte
// (jamais sur mobile / économie de données / mouvement réduit : l'affiche CSS suffit)
(function () {
  var v = document.querySelector(".hero-video");
  if (!v) return;
  var c = navigator.connection || {};
  var slow = c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || "");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || slow || !matchMedia("(min-width: 761px)").matches) { v.remove(); return; }
  function mark() { if (!v.paused && v.currentTime > 0) { v.classList.add("is-playing"); v.removeEventListener("timeupdate", mark); } }
  function start() {
    [["webm", "video/webm"], ["mp4", "video/mp4"]].forEach(function (s) {
      var el = document.createElement("source"); el.src = v.dataset[s[0]]; el.type = s[1]; v.appendChild(el);
    });
    v.muted = true; v.load();
    v.addEventListener("playing", mark); v.addEventListener("timeupdate", mark);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    document.addEventListener("visibilitychange", function () { if (document.hidden) v.pause(); else v.play().catch(function () {}); });
  }
  function go() { (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(start, { timeout: 3000 }); }
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();

// Menu mobile (sandwich) : ouverture/fermeture, Échap, clic hors du menu, retour au bureau
(function () {
  var root = document.documentElement;
  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("mainnav");
  if (!btn || !nav) return;
  var mq = window.matchMedia("(max-width: 980px)");
  function set(open, restoreFocus) {
    root.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (!open && restoreFocus) btn.focus();
  }
  btn.addEventListener("click", function () { set(!root.classList.contains("menu-open")); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("menu-open")) set(false, true);
  });
  // clic sur le voile ou en dehors de l'en-tête
  document.addEventListener("click", function (e) {
    if (!root.classList.contains("menu-open")) return;
    if (!e.target.closest("header")) set(false);
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  var srch = document.getElementById("srch");
  if (srch) srch.addEventListener("click", function () { set(false); });
  var onChange = function (e) { if (!e.matches) set(false); };
  if (mq.addEventListener) mq.addEventListener("change", onChange); else mq.addListener(onChange);
})();

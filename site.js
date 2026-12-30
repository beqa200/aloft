// Aloft's website: the island at the top of the page, which works, and the few other
// things on the page that answer a press. No library, and nothing fetched. One
// thing is kept in the browser: whether the page was asked for by day or by night.
// One thing is sent: a note to Aloft's own service that a page was opened (see "Counting
// visits" below), with no cookie and nothing that could name whoever opened it.
//
// The island here is a small model of the real one. It has the same three states (closed,
// the glance, open), the same news, and one made-up working day behind it, so that what
// it says stays true to itself: allow Claude in a banner and the reading beside the notch,
// the glance's sentence and the Claude page all change with it.
(function () {
  'use strict';

  var doc = document;
  function $(id) { return doc.getElementById(id); }
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------ Small drawings

  var drawn = {
    clock: '<circle cx="6" cy="6" r="4.6"/><path d="M6 3.5V6l1.7 1.1"/>',
    rings: '<circle cx="6" cy="6" r="4.8" opacity=".3"/><path d="M6 1.2a4.8 4.8 0 0 1 4.2 7.1"/><circle cx="6" cy="6" r="2.3" opacity=".3"/><path d="M6 3.7a2.3 2.3 0 0 1 0 4.6"/>',
    cross: '<path d="M3 3l6 6M9 3l-6 6"/>',
    check: '<path d="M2.4 6.5l2.4 2.4 4.8-5.4"/>',
    pr: '<circle cx="3" cy="2.8" r="1.3"/><circle cx="3" cy="9.2" r="1.3"/><path d="M3 4.1v3.8"/><circle cx="9" cy="9.2" r="1.3"/><path d="M9 7.9V5.2a1.6 1.6 0 0 0-1.6-1.6H6.2"/>',
    issue: '<rect x="1.8" y="1.8" width="8.4" height="8.4" rx="2.2"/><path d="M4.2 6.2l1.3 1.3 2.4-2.8"/>',
    camera: '<rect x="1.4" y="3.2" width="9.2" height="6.6" rx="1.8"/><circle cx="6" cy="6.5" r="1.7"/><path d="M4.4 3.2l.6-1.2h2l.6 1.2"/>',
    chat: '<path d="M2 3.4a1.6 1.6 0 0 1 1.6-1.6h4.8A1.6 1.6 0 0 1 10 3.4v3.2a1.6 1.6 0 0 1-1.6 1.6H5.6L3.4 10V8.2A1.6 1.6 0 0 1 2 6.6z"/>',
    mail: '<rect x="1.4" y="2.6" width="9.2" height="6.8" rx="1.6"/><path d="M1.8 3.6L6 6.6l4.2-3"/>',
    music: '<path d="M4.4 8.6V2.8l5-1v5.8"/><circle cx="3.2" cy="8.8" r="1.2"/><circle cx="8.2" cy="7.8" r="1.2"/>',
    tray: '<path d="M1.6 6.6l1.6-4h5.6l1.6 4v2.6a.8.8 0 0 1-.8.8H2.4a.8.8 0 0 1-.8-.8z"/><path d="M1.6 6.6h2.6l.7 1.4h2.2l.7-1.4h2.6"/>',
    clip: '<rect x="2.6" y="2.2" width="6.8" height="8.2" rx="1.4"/><path d="M4.6 2.2v-.6h2.8v.6M4.4 5.4h3.2M4.4 7.4h2.2"/>',
    sum: '<path d="M8.8 2.6H3.2L6.4 6 3.2 9.4h5.6"/>',
    timer: '<circle cx="6" cy="6.6" r="3.9"/><path d="M6 4.4v2.2M4.8 1.4h2.4"/>',
    home: '<path d="M2 5.6L6 2.2l4 3.4v3.8a.6.6 0 0 1-.6.6H2.6a.6.6 0 0 1-.6-.6z"/>',
    apps: '<rect x="1.8" y="1.8" width="3.4" height="3.4" rx="1"/><rect x="6.8" y="1.8" width="3.4" height="3.4" rx="1"/><rect x="1.8" y="6.8" width="3.4" height="3.4" rx="1"/><rect x="6.8" y="6.8" width="3.4" height="3.4" rx="1"/>',
    terminal: '<rect x="1.4" y="2.2" width="9.2" height="7.6" rx="1.6"/><path d="M3.6 5l1.5 1.2L3.6 7.4M6.4 7.6h2"/>',
    calendar: '<rect x="1.6" y="2.4" width="8.8" height="7.8" rx="1.6"/><path d="M1.6 5h8.8M4 1.4v2M8 1.4v2"/>',
    todo: '<circle cx="3" cy="3.2" r="1.5" fill="currentColor"/><path d="M6.4 3.2h4"/><circle cx="3" cy="8.8" r="1.5"/><path d="M6.4 8.8h4"/>',
    note: '<path d="M2.6 1.8h5l1.8 1.8v6.2a.6.6 0 0 1-.6.6H2.6a.6.6 0 0 1-.6-.6V2.4a.6.6 0 0 1 .6-.6z"/><path d="M4 5.4h4M4 7.4h2.6"/>',
    hash: '<path d="M4.5 1.8l-.9 8.4M8.4 1.8l-.9 8.4M1.9 4.4h8.5M1.6 7.6h8.5"/>',
    people: '<circle cx="4.6" cy="4" r="1.9"/><path d="M1.2 10a3.4 3.4 0 0 1 6.8 0"/><path d="M7.9 2.4a1.9 1.9 0 0 1 0 3.3M9 7.3A3.4 3.4 0 0 1 10.8 10"/>',
    plane: '<path d="M10.4 1.8L1.6 5.3l3.2 1.3 1.3 3.4z"/><path d="M10.4 1.8L4.8 6.6"/>',
    page: '<rect x="2.2" y="1.6" width="7.6" height="8.8" rx="1.6"/><path d="M4.2 4.2h3.6M4.2 6.2h3.6M4.2 8.2h2"/>',
    stack: '<path d="M6 1.6l4.6 2.3L6 6.2 1.4 3.9z"/><path d="M1.4 6.1L6 8.4l4.6-2.3M1.4 8.2L6 10.5l4.6-2.3"/>',
    bubbles: '<path d="M1.6 3a1.2 1.2 0 0 1 1.2-1.2h4A1.2 1.2 0 0 1 8 3v2.4a1.2 1.2 0 0 1-1.2 1.2H4.2L2.6 8V6.6a1.2 1.2 0 0 1-1-1.2z"/><path d="M9.3 4.6a1.1 1.1 0 0 1 1.1 1.1v1.9a1.1 1.1 0 0 1-1 1.1v1.2L8 8.7H6.2"/>',
    folder: '<path d="M1.6 3.4a.8.8 0 0 1 .8-.8h2.2l1 1.2h4a.8.8 0 0 1 .8.8v4.4a.8.8 0 0 1-.8.8H2.4a.8.8 0 0 1-.8-.8z"/>',
    plug: '<path d="M4.2 1.6v2.6M7.8 1.6v2.6M2.8 4.2h6.4v1.6a3.2 3.2 0 0 1-6.4 0zM6 9v1.6"/>',
    cpu: '<rect x="3" y="3" width="6" height="6" rx="1.2"/><path d="M4.8 1.4V3M7.2 1.4V3M4.8 9v1.6M7.2 9v1.6M1.4 4.8H3M1.4 7.2H3M9 4.8h1.6M9 7.2h1.6"/>',
    down: '<circle cx="6" cy="6" r="4.6"/><path d="M6 3.6V8M4.2 6.4L6 8.2l1.8-1.8"/>',
    robot: '<rect x="2" y="3.2" width="8" height="6.4" rx="2"/><path d="M6 1.5v1.7M4.6 5.6v1.4M7.4 5.6v1.4"/>',
    lock: '<rect x="2.4" y="5.2" width="7.2" height="5" rx="1.4"/><path d="M4 5.2V3.8a2 2 0 0 1 4 0v1.4"/>',
    key: '<circle cx="4" cy="8" r="2.2"/><path d="M5.6 6.4l4.6-4.6M8.4 3.6l1.4 1.4"/>',
    eyeoff: '<path d="M1.4 6s1.7-3 4.6-3 4.6 3 4.6 3-1.7 3-4.6 3-4.6-3-4.6-3z"/><path d="M2.2 10.2l7.6-8.4"/>',
    sun: '<circle cx="6" cy="6" r="2.2"/><path d="M6 1v1.3M6 9.7V11M1 6h1.3M9.7 6H11M2.5 2.5l.9.9M8.6 8.6l.9.9M2.5 9.5l.9-.9M8.6 3.4l.9-.9"/>',
    moon: '<path d="M9.8 7.4A4.4 4.4 0 0 1 4.6 2.2a4.4 4.4 0 1 0 5.2 5.2z"/>',
    wifi: '<path d="M1.6 4.9a6.3 6.3 0 0 1 8.8 0M3.3 6.7a3.9 3.9 0 0 1 5.4 0M6 8.7h.01"/>',
    battery: '<rect x="1" y="3.6" width="8.6" height="4.8" rx="1.4"/><path d="M11 5.3v1.4M2.6 6h4.2" />',
    again: '<path d="M2.3 6a3.7 3.7 0 1 0 1.2-2.7"/><path d="M2.1 1.7v2.7h2.7"/>',
    wide: '<path d="M2 4.6V2h2.6M10 4.6V2H7.4M2 7.4V10h2.6M10 7.4V10H7.4"/>'
  };
  var solid = {
    hand: '<rect x="2.1" y="3" width="1.6" height="5" rx=".8"/><rect x="4.2" y="1.2" width="1.6" height="6" rx=".8"/><rect x="6.3" y="1.6" width="1.6" height="6" rx=".8"/><rect x="8.4" y="3.2" width="1.6" height="5" rx=".8"/><rect x="2.1" y="5.6" width="7.9" height="5.2" rx="2.4"/>',
    spark: '<path d="M6 .9l1.25 3.5 3.5 1.25-3.5 1.25L6 10.4 4.75 6.9 1.25 5.65l3.5-1.25z"/>',
    play: '<path d="M3.9 2.5v7a.6.6 0 0 0 .92.5l5.4-3.5a.6.6 0 0 0 0-1L4.82 2a.6.6 0 0 0-.92.5z"/>',
    pause: '<rect x="2.7" y="2.2" width="2.4" height="7.6" rx=".9"/><rect x="6.9" y="2.2" width="2.4" height="7.6" rx=".9"/>'
  };

  function icon(name) {
    if (solid[name]) return '<svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">' + solid[name] + '</svg>';
    return '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (drawn[name] || '') + '</svg>';
  }
  var DOTS = '<span class="dots"><i></i><i></i><i></i></span>';

  // The drawings the page itself asks for.
  Array.prototype.forEach.call(doc.querySelectorAll('[data-icon]'), function (place) {
    place.innerHTML = icon(place.getAttribute('data-icon'));
  });

  // ------------------------------------------------------------------ Day and night

  // The page comes by day. The button in the header shows it by night, and the browser
  // remembers which, so the privacy page and the next visit come the same way. (The first
  // line of each page reads that before anything is drawn.)
  var mode = $('mode');
  function night() { return doc.documentElement.getAttribute('data-theme') === 'dark'; }
  function dress() {
    mode.firstElementChild.innerHTML = icon(night() ? 'sun' : 'moon');
    mode.setAttribute('aria-label', night() ? 'Show the page by day' : 'Show the page by night');
    var tint = $('tint');
    if (tint) tint.setAttribute('content', night() ? '#0a0b0e' : '#eef1f4');
  }
  if (mode) {
    dress();
    mode.addEventListener('click', function () {
      var was = night();
      if (was) doc.documentElement.removeAttribute('data-theme'); else doc.documentElement.setAttribute('data-theme', 'dark');
      try { window.localStorage.setItem('aloft-theme', was ? 'day' : 'night'); } catch (error) { /* then it is for this page only */ }
      dress();
    });
  }

  // ------------------------------------------------------------------ The robot's eyes

  // Every pair of eyes on the page looks toward the pointer: the pair in the notch, the
  // pairs on the buttons, the large ones. Each moves by its own size. And they blink when
  // something is pressed.
  if (!still) {
    var eyeing = false;
    var seenAt = null;
    var eye = function () {
      eyeing = false;
      if (!seenAt) return;
      Array.prototype.forEach.call(doc.querySelectorAll('.eyes'), function (eyes) {
        if (!eyes.offsetParent && getComputedStyle(eyes).position !== 'fixed') return;
        var box = eyes.getBoundingClientRect();
        if (box.bottom < -200 || box.top > window.innerHeight + 200) return;
        var dx = seenAt.x - (box.left + box.width / 2);
        var dy = seenAt.y - (box.top + box.height / 2);
        var far = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        var pull = Math.min(1, far / 300);
        var tall = box.height || 10;
        eyes.style.setProperty('--lx', (dx / far * tall * 0.26 * pull).toFixed(2) + 'px');
        var held = eyes.closest('[data-looks]') || (eyes.closest('[data-mood]') || eyes).getAttribute('data-mood') === 'working';
        if (held) eyes.style.removeProperty('--ly'); else eyes.style.setProperty('--ly', (dy / far * tall * 0.2 * pull).toFixed(2) + 'px');
      });
    };
    window.addEventListener('pointermove', function (event) {
      seenAt = { x: event.clientX, y: event.clientY };
      if (!eyeing) { eyeing = true; requestAnimationFrame(eye); }
    }, { passive: true });
    window.addEventListener('pointerdown', function () {
      doc.documentElement.classList.add('wink');
      setTimeout(function () { doc.documentElement.classList.remove('wink'); }, 150);
    }, { passive: true });
  }

  // ------------------------------------------------------------------ Counting visits

  // One short note to Aloft's own service when a page opens: which page, the name of the
  // site that linked here, the browser's language and time zone, and a campaign word if the
  // link carried one (?ref=...). The service adds the kind of device and browser from what
  // every request says anyway, and keeps all of it as daily totals only. No cookie, nothing
  // kept in the browser, and nothing sent at all when the browser asks not to be tracked.
  // The service's address is written into the page when it is published; a copy opened
  // from a folder has none and stays silent.
  var service = (doc.querySelector('meta[name="aloft-service"]') || {}).content || '';
  function tally(what) {
    if (service.indexOf('https://') !== 0) return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl) return;
    // A browser driven by a program says so. That is a scanner or a test, not a visitor.
    if (navigator.webdriver) return;
    // A page opened at GitHub's old address is on its way to the site's own domain, and
    // is counted there, not twice.
    try {
      var canon = doc.querySelector('link[rel="canonical"]');
      if (canon && /github\.io$/.test(location.hostname) && new URL(canon.href).hostname !== location.hostname) return;
    } catch (error) { /* an address that can't be read changes nothing */ }
    var said = { what: what, page: $('island') ? 'home' : (doc.documentElement.getAttribute('data-page') || 'privacy') };
    if (what === 'view') {
      try { if (doc.referrer) said.from = new URL(doc.referrer).hostname; } catch (error) { said.from = ''; }
      if (said.from === location.hostname) said.from = '';
      said.lang = String(navigator.language || '').slice(0, 2).toLowerCase();
      try { said.zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (error) { said.zone = ''; }
      try {
        var asked = new URLSearchParams(location.search);
        said.tag = String(asked.get('ref') || asked.get('utm_source') || '').toLowerCase().slice(0, 40);
      } catch (error) { said.tag = ''; }
      // An iPad says it is a Mac. A Mac with a touch screen is an iPad.
      said.pad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    }
    // A download says the time zone once more, so that downloads can be counted by place.
    if (what === 'copy') {
      try { said.zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (error) { said.zone = ''; }
    }
    var note = JSON.stringify(said);
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(service + '/v1/visit', note);
      } else {
        fetch(service + '/v1/visit', { method: 'POST', body: note, mode: 'no-cors', keepalive: true });
      }
    } catch (error) { /* counting is never worth an error on the page */ }
  }
  // A scanner opens a page and is gone; a person moves the pointer, scrolls, taps, or
  // stays. The visit is told at the first of those, or after ten seconds with the page
  // in view, so that the count is of people.
  var arrived = false;
  function arrive() {
    if (arrived) return;
    arrived = true;
    tally('view');
  }
  ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown', 'touchstart'].forEach(function (kind) {
    window.addEventListener(kind, arrive, { once: true, passive: true });
  });
  setTimeout(function () { if (doc.visibilityState === 'visible') arrive(); }, 10000);

  // The privacy page has the menu bar and the eyes, and nothing else of this.
  if (!$('island')) return;

  // ------------------------------------------------------------------ The made-up day

  var day = {
    claude: still ? 'waiting' : 'working',   // working, waiting, allowed, done
    merged: false,
    joined: false,
    accepted: '',
    started: false,
    briefed: false,
    folded: false,
    ticked: [],
    shelved: false
  };

  var screen = $('screen');
  var island = $('island');
  var strip = $('strip');
  var left = $('left');
  var right = $('right');
  var news = $('news');
  var glance = $('glance');
  var tabs = $('tabs');
  var pane = $('pane');
  var bubble = $('bubble');

  var state = 'closed';
  var tab = 'home';
  var over = false;      // the pointer is on the island
  var held = false;      // the glance was asked for by a button, so it waits for the pointer
  var touched = false;   // the visitor has done something with the island
  var caption = $('caption');
  var feeling = '';      // a mood for a moment, over the day's own

  // The assistant's card further down the page, and what it is showing.
  var asked = $('asked');
  var answer = $('answer');
  var askTimer = 0;
  var showing = '';
  var gaze = $('gaze');

  function greeting() {
    var hour = new Date().getHours();
    return hour < 5 ? 'Still up.' : hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
  }

  function where() {
    var meeting = day.joined ? 'You are in Standup.' : 'Standup starts in 12 minutes.';
    if (day.claude === 'waiting') return 'Claude is waiting for you in aloft. ' + meeting;
    if (day.claude === 'working' || day.claude === 'allowed') return 'Claude is working in aloft. ' + meeting;
    return 'Nothing needs you but two failing checks in api. ' + meeting;
  }

  // ------------------------------------------------------------------ Closed

  function reading(kind, glyph, words) {
    return '<span class="reading ' + kind + '">' + glyph + words + '</span>';
  }

  function mood() {
    var own = day.claude === 'waiting' ? 'alert' : (day.claude === 'working' || day.claude === 'allowed') ? 'working' : 'calm';
    island.setAttribute('data-mood', feeling || own);
  }

  // The first thing the visitor does with the island ends what it was doing by itself.
  // It is also counted, once: someone tried the island. Copying the install line ends
  // the tour too, but is not trying the island, so it says so.
  var tried = false;
  function used(quietly) {
    if (!tried && !quietly) {
      tried = true;
      tally('demo');
    }
    touched = true;
    screen.classList.add('used');
    if (taking) endTaking();
    rest();
  }

  // ------------------------------------------------------------------ Taking the day in

  // When the page opens, the day's things are out in the sky: a calendar, a message, a
  // task, a pull request. One after another they are drawn up into the island, which
  // swallows each with a small gulp, and what it brings appears beside the notch: the
  // calendar brings the meeting, the pull request the failing checks, Claude its raised
  // hand. Then the island is as it always is. While this lasts, `taking` says what has
  // arrived; before and after it is null. On a page opened further down it waits until
  // the first screen is in view. With motion turned down none of it happens and
  // everything is simply there.
  var taking = null;
  var takingLayer = null;
  var takingTimers = [];
  // Where each one waits, in hundredths of the sky: on a wide screen beside the words,
  // on a narrow one fewer of them, behind the words.
  var things = [
    { glyph: 'calendar', tint: '255, 200, 97', wide: [25, 10.5], small: [13, 13] },
    { glyph: 'chat', tint: '110, 219, 153', wide: [75, 10.5], small: [87, 14] },
    { glyph: 'mail', tint: '111, 177, 255', wide: [5.5, 43] },
    { glyph: 'issue', tint: '111, 177, 255', wide: [94, 38], small: [8, 46] },
    { glyph: 'note', tint: '255, 200, 97', wide: [15, 59] },
    { glyph: 'tray', tint: '194, 245, 240', wide: [91, 77], small: [92, 49] },
    { glyph: 'music', tint: '110, 219, 153', wide: [7, 75] },
    { glyph: 'pr', tint: '169, 155, 255', wide: [19, 88], small: [15, 60.5] },
    { glyph: 'spark', tint: '255, 166, 77', wide: [81, 88], small: [86, 59.5] }
  ];

  function endTaking() {
    takingTimers.forEach(clearTimeout);
    takingTimers = [];
    if (takingLayer && takingLayer.parentNode) takingLayer.parentNode.removeChild(takingLayer);
    takingLayer = null;
    if (!taking) return;
    taking = null;
    if (state === 'closed') island.removeAttribute('data-looks');
    paintStrip();
  }

  // The island swallows: a little longer for a moment, with the colour of what it took
  // glowing under it.
  function gulp(tint) {
    if (state !== 'closed' || !island.animate) return;
    island.animate([
      { transformOrigin: '50% 0', transform: 'translateX(-50%) scale(1, 1)', boxShadow: '0 0 0 1px transparent, 0 12px 36px -6px rgba(' + tint + ', 0.9)' },
      { transformOrigin: '50% 0', transform: 'translateX(-50%) scale(1.03, 1.2)', offset: 0.32 },
      { transformOrigin: '50% 0', transform: 'translateX(-50%) scale(1, 1)', boxShadow: '0 0 0 1px transparent, 0 0 0 0 rgba(' + tint + ', 0)' }
    ], { duration: 440, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' });
  }

  // Whether the first screen is what the visitor is looking at.
  function atTheTop() {
    return window.scrollY < window.innerHeight * 0.4;
  }

  function takeIn(then, waited) {
    // Nothing after the visitor has already done something with the island.
    if (!taking || touched) {
      endTaking();
      then();
      return;
    }
    // The address names a part further down, and the browser may be about to go there
    // (or, on a reload, may stay where the page was): look again in a moment, and go by
    // where the page really is.
    var named = null;
    try { named = location.hash.length > 1 ? doc.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch (error) { named = null; }
    if (!waited && named && named.getBoundingClientRect().top + window.scrollY > window.innerHeight * 0.4) {
      takingTimers.push(setTimeout(function () { takeIn(then, true); }, 450));
      return;
    }
    // The first screen is not what is being looked at (the page is further down, or the
    // tab is behind another): the island has everything for now, and takes the day in
    // as soon as the first screen is in view. Nothing has to be pressed for that.
    if (doc.hidden || !atTheTop()) {
      taking = null;
      paintStrip();
      var looks = 0;
      var watch = setInterval(function () {
        looks += 1;
        if (touched || looks > 2000) { clearInterval(watch); return; }
        if (doc.hidden || !atTheTop()) return;
        clearInterval(watch);
        taking = {};
        paintStrip();
        takeIn(then, true);
      }, 400);
      return;
    }
    // Scrolled away before it is over: the island simply has everything.
    var leaving = function () {
      if (!taking) { window.removeEventListener('scroll', leaving); return; }
      if (window.scrollY > window.innerHeight * 0.6) { window.removeEventListener('scroll', leaving); endTaking(); then(); }
    };
    window.addEventListener('scroll', leaving, { passive: true });
    var small = window.innerWidth < 900;
    takingLayer = doc.createElement('div');
    takingLayer.className = 'taken';
    takingLayer.setAttribute('aria-hidden', 'true');
    var waiting = [];
    things.forEach(function (thing) {
      var at = small ? thing.small : thing.wide;
      if (!at) return;
      var chip = doc.createElement('span');
      chip.className = 'took';
      chip.style.left = at[0] + '%';
      chip.style.top = at[1] + '%';
      chip.style.setProperty('--tint', thing.tint);
      chip.innerHTML = '<span class="up"><span class="disc" style="animation-delay: ' + (120 + waiting.length * 70) + 'ms, ' + (-waiting.length * 430) + 'ms">' + icon(thing.glyph) + '</span></span>';
      takingLayer.appendChild(chip);
      waiting.push({ thing: thing, chip: chip });
    });
    var night = screen.querySelector('.night');
    screen.insertBefore(takingLayer, night ? night.nextSibling : screen.firstChild);
    island.setAttribute('data-looks', 'down');

    // They wait in the sky for a moment first, long enough to be seen for what they are.
    var first = 1300, between = 170, flight = 780;
    waiting.forEach(function (one, at) {
      takingTimers.push(setTimeout(function () {
        var box = one.chip.getBoundingClientRect();
        var isle = island.getBoundingClientRect();
        var across = isle.left + isle.width / 2 - (box.left + box.width / 2);
        var up = isle.top + isle.height / 2 - (box.top + box.height / 2);
        // A moment's hesitation, then faster and faster on a line that bends a little
        // toward the notch: drawn in. It ends behind the island, which is how it disappears.
        one.chip.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + across + 'px)' }],
          { duration: flight, easing: 'cubic-bezier(0.45, 0, 0.8, 0.65)', fill: 'forwards' });
        one.chip.firstChild.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(' + up + 'px) scale(0.5)' }],
          { duration: flight, easing: 'cubic-bezier(0.62, -0.14, 0.9, 0.5)', fill: 'forwards' });
      }, first + at * between));
      takingTimers.push(setTimeout(function () {
        if (!taking) return;
        taking[one.thing.glyph] = true;
        paintStrip();
        gulp(one.thing.tint);
      }, first + at * between + flight * 0.9));
    });
    takingTimers.push(setTimeout(function () {
      endTaking();
      if (state === 'closed') feel('happy', 1200);
      then();
    }, first + (waiting.length - 1) * between + flight + 380));
  }

  // Both sides are as wide as the wider one, so the notch stays in the middle, and the
  // island is exactly as wide as what it has to say.
  function fit() {
    left.style.flexBasis = right.style.flexBasis = 'auto';
    var wide = Math.max(left.offsetWidth, right.offsetWidth);
    left.style.flexBasis = right.style.flexBasis = '';
    var notch = strip.querySelector('.notch').offsetWidth;
    var most = window.innerWidth - 16;
    // On a phone the header's mark and button stand close on either side: closed, the
    // island keeps clear of them. Where what it has to say will not fit in that room,
    // it says it without the words (the eyes and the signs stay), never cut in half.
    island.classList.remove('tight');
    if (window.innerWidth < 760) {
      var groups = doc.querySelectorAll('#bar .group');
      if (groups.length > 1) {
        var mid = window.innerWidth / 2;
        var beside = Math.min(mid - groups[0].getBoundingClientRect().right, groups[1].getBoundingClientRect().left - mid);
        var room = Math.floor(2 * (beside - 12));
        if (room >= notch + 44) most = Math.min(most, room);
      }
      if (Math.ceil(notch + 2 * wide + 30) > most) {
        island.classList.add('tight');
        left.style.flexBasis = right.style.flexBasis = 'auto';
        wide = Math.max(left.offsetWidth, right.offsetWidth);
        left.style.flexBasis = right.style.flexBasis = '';
      }
    }
    island.style.setProperty('--side', Math.ceil(wide) + 'px');
    island.style.setProperty('--w', Math.min(Math.ceil(notch + 2 * wide + 30), most) + 'px');
  }

  function paintStrip() {
    var working = day.claude === 'working' || day.claude === 'allowed';
    var live = '';
    // While the island is taking the day in (see "Taking the day in"), a reading waits
    // for the thing that brings it.
    var has = function (what) { return !taking || taking[what] === true; };
    var asks = day.claude === 'waiting' && has('spark');
    if (window.innerWidth < 760) {
      // Where there is little room the island says only the most pressing thing, shorter.
      live = asks ? reading('needs', icon('hand'), 'aloft')
        : working && has('spark') ? reading('', DOTS, 'aloft')
        : !has('calendar') ? ''
        : day.joined ? reading('well', icon('clock'), 'Standup') : reading('', icon('clock'), '12m');
    } else {
      if (asks) live += reading('needs', icon('hand'), 'aloft');
      if (working && has('spark')) live += reading('', DOTS, 'aloft <span class="faint">3m</span>');
      if (has('calendar')) live += day.joined ? reading('well', icon('clock'), 'In Standup') : reading('', icon('clock'), 'Standup 12m');
    }
    left.innerHTML = (day.shelved ? reading('', icon('tray'), '1') : '') + (has('pr') ? reading('trouble', icon('cross'), '2 api') : '') + '<span class="eyes"><i></i><i></i></span>';
    right.innerHTML = live;
    mood();
    fit();
  }

  // ------------------------------------------------------------------ A word in passing

  var bubbleTimer = 0;
  var flashTimer = 0;

  function say(text) {
    if (state === 'open' || state === 'glance') {
      // Inside the island a word is said at its foot.
      var foot = island.querySelector('.flash');
      if (!foot) {
        foot = doc.createElement('div');
        foot.className = 'flash';
        island.appendChild(foot);
      }
      foot.textContent = text;
      foot.classList.add('on');
      clearTimeout(flashTimer);
      flashTimer = setTimeout(function () { foot.classList.remove('on'); }, 2600);
      return;
    }
    bubble.textContent = text;
    bubble.classList.add('on');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove('on'); }, 3400);
  }

  function hush() {
    clearTimeout(bubbleTimer);
    bubble.classList.remove('on');
    var foot = island.querySelector('.flash');
    if (foot) foot.classList.remove('on');
  }

  function feel(what, forHowLong) {
    feeling = what;
    mood();
    setTimeout(function () { if (feeling === what) { feeling = ''; mood(); } }, forHowLong);
  }

  // ------------------------------------------------------------------ The three states

  function setState(next) {
    if (next === state) return;
    state = next;
    hush();
    if (next === 'glance') paintGlance();
    if (next === 'open') { paintTabs(); paintPane(); }
    if (next !== 'news') { clearTimeout(newsTimer); clearInterval(typing); island.removeAttribute('data-looks'); island.classList.remove('tall'); }
    island.setAttribute('data-state', next);
    // The menu bar makes room: what the island would cover is put away.
    doc.documentElement.setAttribute('data-island', next);
    strip.setAttribute('aria-expanded', next === 'open' ? 'true' : 'false');
    var shown = next === 'news' ? 'closed' : next;
    Array.prototype.forEach.call(doc.querySelectorAll('[data-show]'), function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-show') === shown ? 'true' : 'false');
    });
  }

  function openOn(page) {
    tab = page;
    if (state === 'open') { paintTabs(); paintPane(); } else setState('open');
  }

  // ------------------------------------------------------------------ News

  var newsTimer = 0;
  var kinds = {
    claude: function () {
      return '<span class="glyph beacon">' + icon('hand') + '</span>'
        + '<span class="said"><b>Claude asks in aloft</b><code>Bash: npm run migrate</code></span>'
        + '<button type="button" class="btn" data-act="deny">Deny</button>'
        + '<button type="button" class="btn yes" data-act="allow">Allow</button>';
    },
    meeting: function () {
      return '<span class="glyph tide">' + icon('clock') + '</span>'
        + '<span class="said"><b>Standup starts in 5 minutes</b><i>Teams, with 6 people</i></span>'
        + '<button type="button" class="btn" data-act="notes">Notes</button>'
        + '<button type="button" class="btn yes" data-act="join">Join</button>';
    },
    shot: function () {
      return '<span class="glyph">' + icon('camera') + '</span>'
        + '<span class="said"><b>Screenshot saved</b><i>Drag it out, or pick one.</i></span>'
        + '<button type="button" class="btn" data-act="copy">Copy</button>'
        + '<button type="button" class="btn fore" data-act="copytext">Copy text</button>';
    },
    shelf: function () {
      return '<span class="glyph">' + icon('tray') + '</span>'
        + '<span class="said"><b>On the shelf</b><i>invoice.pdf. Drag it out anywhere.</i></span>'
        + '<button type="button" class="btn" data-act="unshelf">Put it back</button>';
    },
    ask: function () {
      return '<span class="glyph holo">' + icon('spark') + '</span>'
        + '<span class="said"><b class="field"><span id="typed"></span><i class="caret"></i></b><span class="reply" id="reply"></span></span>';
    }
  };
  var typing = 0;

  function showNews(kind, stay) {
    clearInterval(typing);
    news.innerHTML = kinds[kind]();
    island.classList.toggle('tall', kind === 'ask');
    island.setAttribute('data-looks', 'down');
    if (state === 'news') {
      clearTimeout(newsTimer);
    } else {
      setState('news');
    }
    newsTimer = setTimeout(leaveNews, stay || 9000);
  }

  // News leaves by itself, but not from under the pointer.
  function leaveNews() {
    if (state !== 'news') return;
    if (over) { newsTimer = setTimeout(leaveNews, 1400); return; }
    setState('closed');
  }

  // ------------------------------------------------------------------ The glance

  function card(page, glyph, kind, title, detail, button) {
    return '<div class="card" data-act="tab:' + page + '"><span class="kind">' + icon(glyph) + kind + '</span><b>' + title + '</b><i>' + detail + '</i>' + (button || '') + '</div>';
  }

  function paintGlance() {
    var claude = day.claude === 'waiting'
      ? card('claude', 'hand', 'Claude', 'aloft is waiting', 'It asks to run a command.', '<button type="button" class="btn fore" data-act="tab:claude">Answer</button>')
      : day.claude === 'done'
        ? card('claude', 'check', 'Claude', 'aloft has finished', 'web is still working.', '')
        : day.claude === 'denied'
          ? card('claude', 'check', 'Claude', 'aloft was told no', 'web is still working.', '')
          : card('claude', 'clock', 'Claude', 'aloft is working', 'For 3 minutes. web too.', '');
    var meeting = day.joined
      ? card('meetings', 'clock', 'Meetings', 'In Standup', 'Then Design review at 15:30.', '')
      : card('meetings', 'clock', 'Meetings', 'Standup in 12 min', 'Teams. 2 more today.', '<button type="button" class="btn yes" data-act="join">Join</button>');
    var pulls = card('github', 'pr', 'Pull requests', '#482 is failing', day.merged ? '2 checks, in api.' : '#479 is ready to merge.', '<button type="button" class="btn" data-act="tab:github">Checks</button>');
    glance.innerHTML = '<p class="where">' + where() + '</p><div class="cards">' + meeting + claude + pulls + '</div>'
      + '<p class="hint">Click to open the whole island.</p>';
  }

  // ------------------------------------------------------------------ Open: the pages

  var pages = [
    { id: 'home', name: 'Home', glyph: 'home', tone: 'blue' },
    { id: 'claude', name: 'Claude', glyph: 'spark', tone: 'beacon' },
    { id: 'jira', name: 'Jira', glyph: 'issue', tone: 'blue' },
    { id: 'github', name: 'GitHub', glyph: 'pr', tone: 'violet' },
    { id: 'meetings', name: 'Meetings', glyph: 'calendar', tone: 'coral' },
    { id: 'apps', name: 'Apps', glyph: 'tray', tone: 'yellow' }
  ];

  function tabsHTML() {
    var counts = {
      claude: day.claude === 'waiting' ? '<span class="n">1</span>' : '',
      github: '<span class="n">' + (day.merged ? 2 : 3) + '</span>',
      jira: '<span class="n">3</span>',
      apps: '<span class="n">10</span>'
    };
    return pages.map(function (page) {
      return '<button type="button" class="tab" role="tab" aria-selected="' + (page.id === tab) + '" data-act="tab:' + page.id + '" style="--tone: var(--' + page.tone + ', var(--on-first))">'
        + icon(page.glyph) + page.name + (counts[page.id] || '') + '</button>';
    }).join('');
  }
  function paintTabs() {
    tabs.innerHTML = tabsHTML();
  }

  function row(tone, glyph, title, detail, buttons, extra) {
    return '<div class="row' + (extra ? ' ' + extra : '') + '"><span class="glyph ' + tone + '">' + (glyph === 'dots' ? DOTS : icon(glyph)) + '</span><div><b>' + title + '</b><i>' + detail + '</i></div>' + (buttons || '') + '</div>';
  }
  function press(label, act, look) {
    return '<button type="button" class="btn' + (look ? ' ' + look : '') + '" data-act="' + act + '">' + label + '</button>';
  }
  function label(text, dot) {
    return '<p class="label"' + (dot ? ' style="--dot: var(--' + dot + ')"' : '') + '>' + text + '</p>';
  }

  // One thing in a briefing. What needs you has a circle to tick it off. As a `picture`
  // (the assistant's card further down) nothing in it can be pressed.
  function line(page, tone, glyph, title, detail, urgent, at, picture) {
    var done = urgent && !picture && day.ticked.indexOf(page) >= 0;
    var tag = picture ? 'div' : 'button';
    return '<div class="thing' + (urgent ? ' urgent' : '') + (done ? ' done' : '') + '" style="animation-delay:' + (at * 55) + 'ms">'
      + '<' + tag + (picture ? '' : ' type="button" data-act="tab:' + page + '"') + ' class="to"><span class="glyph ' + tone + '">' + icon(glyph) + '</span><span><b>' + title + '</b><i>' + detail + '</i></span></' + tag + '>'
      + (urgent ? (picture ? '<span class="tick"></span>' : '<button type="button" class="tick" data-act="tick:' + page + '" aria-pressed="' + done + '" aria-label="Tick off ' + title + '">' + icon('check') + '</button>') : '')
      + '</div>';
  }

  // A briefing, drawn from the day as it stands: what it comes to, the one thing to start
  // with, what needs you and what is going on.
  function briefing(picture) {
    var needs = [];
    var asked = day.claude === 'waiting';
    if (asked) needs.push(line('claude', 'beacon', 'spark', 'aloft', 'Claude has waited 6 minutes for you', true, needs.length + 1, picture));
    needs.push(line('github', 'violet', 'pr', '#482 in api', '2 checks failing', true, needs.length + 1, picture));
    var going = [];
    var at = needs.length + 1;
    if (!day.joined) going.push(line('meetings', 'coral', 'calendar', 'Standup', '14:00, in 12 minutes', false, at++, picture));
    going.push(line('jira', 'azure', 'issue', 'APP-212 Fix login redirect', 'In progress', false, at++, picture));
    if (!day.merged) going.push(line('github', 'violet', 'pr', '#479 in web', 'Approved and green', false, at++, picture));
    going.push(line('apps', 'amber', 'tray', 'Slack and Outlook', '8 unread between them', false, at++, picture));

    var steps = [];
    if (asked) steps.push({ page: 'claude', name: 'Claude', title: 'Answer Claude in aloft', why: 'It has waited longest, and one click lets it go on.' });
    steps.push({ page: 'github', name: 'GitHub', title: 'Fix the failing checks in api', why: 'They hold up #482.' });
    if (!picture) steps = steps.filter(function (step) { return day.ticked.indexOf(step.page) < 0; });
    var left = picture ? needs.length : steps.length;
    var first = steps[0];

    var head = left
      ? '<p class="sum"><b>' + left + '</b>' + (left === 1 ? ' thing needs you' : ' things need you') + '</p>'
      : '<p class="sum clear">' + icon('check') + 'All handled</p>';
    head += '<p class="also">' + going.length + ' more things are going on</p>';
    var start = !first ? '' : '<div class="next"><div><b>' + icon('spark') + 'Start here</b><strong>' + first.title + '</strong><span>' + first.why + '</span>'
      + (steps[1] ? '<em>Then: ' + steps[1].title + '</em>' : '') + '</div>'
      + (picture ? '' : '<p>' + press('Done', 'tick:' + first.page) + press('Open ' + first.name, 'tab:' + first.page, 'holo') + '</p>') + '</div>';
    return '<div class="brief">'
      + (picture ? '' : '<div class="whose">' + icon('spark') + '<b>Your brief</b><span>13:48, just now</span>' + press('Update', 'brief') + press('Fold', 'fold') + '</div>')
      + head + start
      + '<div class="sides"><div>' + label('Needs you now', 'beacon') + needs.join('') + '</div><div>' + label('Going on', 'tide') + '<div class="calm">' + going.join('') + '</div></div></div>'
      + '</div>';
  }
  // Folded, the last brief is one line on Home, and a click brings it back.
  function lastBrief() {
    return '<button type="button" class="kept" data-act="unfold"><span class="glyph holo">' + icon('spark') + '</span><span><b>Your last brief</b><i>What to start with, what needs you, what is going on</i></span><em>13:48</em></button>';
  }

  var looking = '<p class="looking">' + DOTS + 'Let me look…</p>';

  var painters = {
    home: function () {
      var brief = day.briefed && !day.folded
        ? briefing()
        : '<p>' + press(icon('spark') + 'Brief me', 'brief', 'holo') + '</p>'
          + (day.briefed ? lastBrief() : '')
          + label('Next')
          + (day.joined ? '' : row('tide', 'clock', 'Standup', '14:00, in 12 minutes, on Teams', press('Join', 'join', 'yes')))
          + (day.claude === 'waiting' ? row('beacon', 'hand', 'Claude is waiting in aloft', 'Bash: npm run migrate', press('Answer', 'tab:claude', 'fore')) : '')
          + row('coral', 'cross', '#482 Fix token refresh', 'api, 2 checks failing', press('Checks', 'tab:github'));
      return '<p class="hello">' + greeting() + '</p><p class="stand">' + where() + '</p><div id="briefing">' + brief + '</div>';
    },
    claude: function () {
      var aloft;
      if (day.claude === 'waiting') {
        aloft = label('Needs you', 'beacon')
          + '<div class="askbar"><span class="glyph beacon">' + icon('hand') + '</span><div><b>aloft asks to run a command</b><code>Bash: npm run migrate</code></div>'
          + press('Deny', 'deny') + press('Allow', 'allow', 'yes') + '</div>';
      } else if (day.claude === 'done') {
        aloft = label('Sessions') + row('tide', 'check', 'aloft', 'Finished just now. The migration ran.', press('Read', 'demo'));
      } else if (day.claude === 'denied') {
        aloft = label('Sessions') + row('', 'check', 'aloft', 'You said no. Claude stopped and is waiting for what to do instead.', press('Answer', 'demo'));
      } else {
        aloft = label('Sessions') + row('', 'dots', 'aloft', 'Working, 3 minutes');
      }
      return aloft
        + (day.claude === 'waiting' ? label('Sessions') : '')
        + row('', 'dots', 'web', 'Working, 3 minutes')
        + row('', 'check', 'api', 'Finished 12 minutes ago. Tests pass.', press('Read', 'demo'), 'done')
        + label('Your limits')
        + row('', 'rings', '41% of the 5-hour limit', '23% of the week');
    },
    github: function () {
      return label('Needs you', 'beacon')
        + row('coral', 'cross', '#482 Fix token refresh', 'api, 2 checks failing', press('Checks', 'demo'))
        + row('beacon', 'pr', '#476 Cache avatars', 'web, Nika asked for your review', press('Review', 'demo'))
        + label('Yours')
        + (day.merged
          ? row('tide', 'check', '#479 Add retry to uploads', 'web, merged', '', 'done')
          : row('tide', 'check', '#479 Add retry to uploads', 'web, approved and green', press('Merge', 'merge', 'yes')));
    },
    jira: function () {
      return label('Ongoing')
        + row('', 'issue', 'APP-212 Fix login redirect', day.started ? 'In progress. Claude has started on it in aloft.' : 'In progress, since Monday', day.started ? '' : press('Start work', 'start', 'fore'))
        + row('', 'issue', 'APP-198 Rate limit uploads', 'Testing', press('Move', 'demo'))
        + label('Next')
        + row('', 'issue', 'APP-220 Update the onboarding copy', 'To do', press('Move', 'demo'));
    },
    meetings: function () {
      var invite = day.accepted
        ? row('', 'clock', 'Design review', '15:30, 45 minutes. ' + day.accepted + '.', '', day.accepted === 'Declined' ? 'done' : '')
        : row('beacon', 'clock', 'Design review', '15:30, 45 minutes. Not answered yet.', press('Decline', 'decline') + press('Accept', 'accept', 'yes'));
      return label('Today')
        + (day.joined
          ? row('tide', 'clock', 'Standup', 'On now. You are in it.', press('Notes', 'notes'))
          : row('tide', 'clock', 'Standup', '14:00, in 12 minutes, on Teams', press('Notes', 'notes') + press('Join', 'join', 'yes')))
        + invite
        + row('', 'clock', '1:1 with Nika', '17:00, 30 minutes')
        + label('Add one in plain words')
        + row('', 'clock', 'lunch with Nika tomorrow 1pm', 'Lunch with Nika, tomorrow 13:00 to 14:00', press('Add', 'demo'), 'done');
    },
    apps: function () {
      return label('10 new across your apps')
        + row('', 'chat', 'Slack', '3 unread', '<span class="count">3</span>' + press('Open here', 'demo', 'fore'))
        + row('', 'mail', 'Outlook', '5 unread', '<span class="count">5</span>' + press('New email', 'demo'))
        + row('', 'chat', 'WhatsApp', '2 unread', '<span class="count">2</span>' + press('Open', 'demo'))
        + row('', 'chat', 'Discord', 'Nothing new', '', 'done')
        + row('', 'music', 'Spotify', 'Playing now', press('Pause', 'demo'));
    }
  };

  function paintPane() {
    pane.innerHTML = painters[tab]();
    pane.scrollTop = 0;
    pane.setAttribute('aria-label', tab);
  }

  function repaint() {
    paintStrip();
    if (state === 'glance') paintGlance();
    if (state === 'open') { paintTabs(); paintPane(); }
    // The briefing in the assistant's card further down is of the same day.
    if (showing === 'brief' && answer) answer.innerHTML = picture();
  }

  // ------------------------------------------------------------------ What a press does

  var claudeTimer = 0;

  var acts = {
    allow: function () {
      day.claude = 'allowed';
      if (state === 'news') setState('closed');
      repaint();
      say('Allowed. Claude carries on in aloft.');
      clearTimeout(claudeTimer);
      claudeTimer = setTimeout(function () {
        day.claude = 'done';
        repaint();
        if (state === 'closed') say('Claude has finished in aloft.');
      }, 5200);
    },
    deny: function () {
      day.claude = 'denied';
      if (state === 'news') setState('closed');
      repaint();
      say('Denied. Claude was told no.');
    },
    join: function () {
      day.joined = true;
      if (state === 'news') setState('closed');
      repaint();
      say('In Aloft, this opens the call.');
    },
    notes: function () { if (state === 'news') setState('closed'); say('In Aloft, this opens a page of notes for the meeting.'); },
    accept: function () { day.accepted = 'Accepted'; repaint(); say('Accepted. The organiser is told.'); },
    decline: function () { day.accepted = 'Declined'; repaint(); say('Declined. The organiser is told.'); },
    merge: function () { day.merged = true; repaint(); say('Merged #479.'); },
    start: function () { day.started = true; repaint(); say('A Claude Code session starts on the issue.'); },
    copy: function () { setState('closed'); say('Copied'); },
    copytext: function () { setState('closed'); say('Text copied: 3 lines'); },
    unshelf: function () {
      day.shelved = false;
      var file = $('file');
      if (file) file.classList.remove('gone');
      setState('closed');
      repaint();
      say('Back on the desktop.');
    },
    demo: function () { say('This is the demo. In Aloft, this is the real thing.'); },
    brief: function () {
      var place = $('briefing');
      if (!place) return;
      place.innerHTML = looking;
      setTimeout(function () {
        day.briefed = true;
        day.folded = false;
        day.ticked = [];
        if (state === 'open' && tab === 'home') paintPane();
      }, still ? 0 : 1100);
    },
    fold: function () { day.folded = true; paintPane(); },
    unfold: function () { day.folded = false; paintPane(); }
  };

  doc.addEventListener('click', function (event) {
    var pressed = event.target.closest('[data-act]');
    if (!pressed) return;
    used();
    var act = pressed.getAttribute('data-act');
    if (act.indexOf('tab:') === 0) openOn(act.slice(4));
    else if (act.indexOf('tick:') === 0) {
      var thing = act.slice(5);
      var was = day.ticked.indexOf(thing);
      if (was < 0) day.ticked.push(thing); else day.ticked.splice(was, 1);
      paintPane();
      var brief = pane.querySelector('.brief');
      if (brief) brief.classList.add('settled');
    }
    else if (acts[act]) acts[act]();
  });

  // ------------------------------------------------------------------ Pointer and keys

  var leaveTimer = 0;

  island.addEventListener('pointerenter', function (event) {
    over = true;
    clearTimeout(leaveTimer);
    if (event.pointerType === 'touch') return;
    held = false;
    used();
    if (state === 'closed') setState('glance');
  });
  island.addEventListener('pointerleave', function () {
    over = false;
    if (state !== 'glance' || held) return;
    leaveTimer = setTimeout(function () { if (!over && state === 'glance') setState('closed'); }, 280);
  });

  strip.addEventListener('click', function () {
    used();
    setState(state === 'open' ? 'closed' : 'open');
  });

  // A click anywhere else puts the island away, as moving off it does on a Mac.
  doc.addEventListener('pointerdown', function (event) {
    if (state !== 'open' && state !== 'glance') return;
    if (island.contains(event.target)) return;
    if (event.target.closest('[data-show], [data-happen], [data-act], [data-ask]')) return;
    setState('closed');
  });
  doc.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || state === 'closed') return;
    var inside = island.contains(doc.activeElement);
    setState('closed');
    if (inside) strip.focus();
  });

  // ------------------------------------------------------------------ The page's own buttons

  Array.prototype.forEach.call(doc.querySelectorAll('[data-show]'), function (button) {
    button.addEventListener('click', function () {
      used();
      tell('');
      var what = button.getAttribute('data-show');
      if (what === 'glance') {
        held = true;
        setState('glance');
        setTimeout(function () { if (held && state === 'glance' && !over) setState('closed'); held = false; }, 8000);
      } else {
        if (what === 'open') tab = 'home';
        setState(what);
        if (what === 'open') { paintTabs(); paintPane(); }
      }
    });
  });

  // The Dock under the island: each thing on it makes something happen, and the line under
  // the screen says what it is.
  var lines = {
    claude: 'Claude wants to run a command. Allow or Deny from the notch, wherever you are.',
    brief: 'One press, and the assistant draws your whole day: what to start with, what needs you, what is going on.',
    meeting: 'When a meeting is about to start, the island says so. Join from the notch.',
    pulls: 'Failing checks, reviews waiting for you, and the pull request that is ready to merge.',
    ask: 'Ask from anywhere: a text field in the notch, and the answer appears in place.',
    shelf: 'Drop files on the notch to park them while you change app, and drag them out anywhere.',
    shot: 'A screenshot lands in the notch. Drag it out, copy it, or copy the words in it.'
  };
  var docked = doc.querySelectorAll('[data-happen]');

  function tell(what) {
    if (caption) caption.textContent = lines[what] || caption.getAttribute('data-rest');
    Array.prototype.forEach.call(docked, function (button) {
      button.classList.toggle('on', button.getAttribute('data-happen') === what);
    });
  }

  function happen(what, stay) {
    tell(what);
    if (what === 'claude') {
      clearTimeout(claudeTimer);
      day.claude = 'waiting';
      repaint();
      showNews('claude', stay);
    } else if (what === 'meeting') {
      showNews('meeting', stay);
    } else if (what === 'shot') {
      // The screen blinks white, as a Mac's does, and then the picture lands.
      screen.classList.remove('snap');
      void screen.offsetWidth;
      screen.classList.add('snap');
      feel('happy', 1200);
      if (state !== 'closed' && state !== 'news') setState('closed');
      // What was on the screen shrinks up into the notch.
      var snap = doc.createElement('div');
      snap.className = 'snapshot';
      if (!still && snap.animate) {
        screen.appendChild(snap);
        snap.animate([
          { transform: 'none', borderRadius: '0px', opacity: 1 },
          { transform: 'translateY(-45%) scale(0.14)', borderRadius: '90px', opacity: 1, offset: 0.82 },
          { transform: 'translateY(-48%) scale(0.05)', borderRadius: '90px', opacity: 0 }
        ], { duration: 640, delay: 120, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'both' }).onfinish = function () { snap.remove(); };
      }
      setTimeout(function () { showNews('shot', stay); }, still ? 0 : 620);
    } else if (what === 'ask') {
      // A question is typed into the notch, and the answer comes in place.
      showNews('ask', stay || 11000);
      var words = 'When is my next meeting?';
      var reply = day.joined
        ? '<i><b>Design review</b>, at 15:30.</i><i>45 minutes. You are in Standup now.</i>'
        : '<i><b>Standup</b>, in 12 minutes.</i><i>14:00 on Teams, with 6 people.</i>';
      var typed = $('typed');
      var at = 0;
      var answerIt = function () {
        var caret = news.querySelector('.caret');
        if (caret) caret.remove();
        var place = $('reply');
        if (place) place.innerHTML = reply;
        feel('happy', 900);
      };
      if (still) { typed.textContent = words; answerIt(); }
      else typing = setInterval(function () {
        at += 1;
        typed.textContent = words.slice(0, at);
        if (at >= words.length) { clearInterval(typing); setTimeout(function () { if (state === 'news' && $('typed') === typed) answerIt(); }, 520); }
      }, 46);
    } else if (what === 'pulls') {
      openOn('github');
    } else if (what === 'brief') {
      day.briefed = false;
      openOn('home');
      setTimeout(function () { if (state === 'open' && tab === 'home') acts.brief(); }, still ? 0 : 520);
    }
  }

  Array.prototype.forEach.call(docked, function (button) {
    button.addEventListener('click', function () {
      used();
      happen(button.getAttribute('data-happen'));
    });
  });

  // Until the visitor does something, the island shows three moments of a day by itself,
  // once, and then rests with Claude still waiting for an answer.
  var touring = [];
  function rest() {
    touring.forEach(clearTimeout);
    touring = [];
  }
  function tour() {
    if (touched || still || touring.length) return;
    var steps = ['claude', 'meeting', 'shot'];
    steps.forEach(function (what, at) {
      touring.push(setTimeout(function () { if (!touched && !doc.hidden) happen(what, 5200); }, 1100 + at * 7200));
    });
    touring.push(setTimeout(function () {
      if (touched) return;
      tell('');
      if (state === 'closed') say('This island works. Hover it, or click it.');
    }, 1100 + steps.length * 7200));
  }

  // The assistant's card further down: a question, a moment, an answer laid out.
  var answers = {
    needs: '<div class="ans"><p>Two things need you.</p><ul><li><b>aloft</b>: Claude has waited 6 minutes for your answer</li><li><b>#482 in api</b>: 2 checks are failing</li></ul></div>',
    sprint: '<div class="ans"><p>Three issues in this sprint are yours.</p><ul><li><b>APP-212 Fix login redirect</b>: in progress since Monday</li><li><b>APP-198 Rate limit uploads</b>: in testing</li><li><b>APP-220 Update the onboarding copy</b>: not started</li></ul></div>',
    next: '<div class="ans"><p>Standup, in 12 minutes.</p><ul><li><b>Standup</b>: 14:00 on Teams, with 6 people</li><li><b>Design review</b>: 15:30, not answered yet</li><li><b>1:1 with Nika</b>: 17:00</li></ul></div>'
  };
  // The same briefing as the island draws, as a picture: nothing in it is to be pressed.
  function picture() { return briefing(true); }
  function ask(what, words, wait) {
    if (!asked || !answer) return;
    showing = '';
    asked.innerHTML = '<span>' + words + '</span>';
    answer.innerHTML = looking;
    if (gaze && wait) gaze.setAttribute('data-mood', 'working');
    clearTimeout(askTimer);
    askTimer = setTimeout(function () {
      showing = what;
      answer.innerHTML = what === 'brief' ? picture() : answers[what];
      if (gaze && wait) {
        gaze.setAttribute('data-mood', 'happy');
        setTimeout(function () { gaze.setAttribute('data-mood', 'calm'); }, 1100);
      }
    }, wait);
  }
  Array.prototype.forEach.call(doc.querySelectorAll('[data-ask]'), function (chip) {
    chip.addEventListener('click', function () {
      ask(chip.getAttribute('data-ask'), chip.textContent, still ? 0 : 950);
    });
  });
  ask('brief', 'Brief me', 0);

  // Getting Aloft. On a Mac the button downloads it: it says so, the line under it says
  // what to do next, and the island is pleased. On a phone, where a Mac app cannot be
  // installed, it sends the page to the visitor's Mac by the phone's own share sheet
  // (AirDrop, a message, a note).
  var ua = navigator.userAgent || '';
  var aMac = /Macintosh/.test(ua) && !(navigator.maxTouchPoints > 1);
  var phone = !aMac && typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches;
  var home = (doc.querySelector('link[rel="canonical"]') || {}).href || location.origin + '/';
  // Kept in this browser only: the page after buying Aloft Pro then knows not to ask for
  // the install again.
  var gotIt = function () { try { window.localStorage.setItem('aloft-got', '1'); } catch (error) { /* then it asks */ } };
  // Each download button, with the line beside or under it that says what comes next: the
  // two large ones, and the one on the free plan.
  Array.prototype.forEach.call(doc.querySelectorAll('.getit, .takeit'), function (box) {
    var button = box.querySelector('.dl');
    var note = box.querySelector('[data-rest]');
    var back = 0;
    if (!button || !note) return;
    note.setAttribute('role', 'status');
    var tellNote = function (words) {
      note.textContent = words;
      note.classList.add('told');
      clearTimeout(back);
      back = setTimeout(function () { note.textContent = note.getAttribute('data-rest'); note.classList.remove('told'); }, 9000);
    };
    var pressed = function () {
      button.classList.add('done');
      setTimeout(function () { button.classList.remove('done'); }, 2400);
    };
    if (phone) {
      button.querySelector('.a').textContent = 'Send it to my Mac';
      button.querySelector('.b').textContent = 'Sent';
      note.textContent = box.classList.contains('takeit') ? 'Aloft is a Mac app: download it there.' : 'Aloft is a Mac app. Send this page to your Mac and download it there: it is free to start.';
      note.setAttribute('data-rest', note.textContent);
      button.addEventListener('click', function (event) {
        event.preventDefault();
        // The link and nothing else, as the browser's own share button sends it. With
        // words beside it, AirDrop hands the Mac a text file as well as the link, and the
        // Mac does not know what to open that with.
        navigator.share({ url: home }).then(function () {
          tally('share');
          pressed();
          tellNote('Sent. Open it on your Mac and press \u201cDownload for Mac\u201d.');
        }, function () { /* the sheet was closed: nothing was sent, and nothing is said */ });
      });
      return;
    }
    button.addEventListener('click', function () {
      // The download itself is the link's: this only says what comes next.
      used(true);
      tally('copy');
      gotIt();
      pressed();
      tellNote('Downloading. Open Aloft.dmg, drag Aloft into Applications, and open it.');
      if (state !== 'closed') setState('closed');
      feel('happy', 2200);
      say('Downloading. Drag me into Applications.');
    });
  });

  // ------------------------------------------------------------------ The connectors

  // Every connector in the list below gets its drawing, and a tile in the picture above
  // the list: a switch to flip, with a line up into a small island that counts what is on.
  (function () {
    var rig = $('rig');
    var list = $('list');
    if (!rig || !list) return;
    var cables = $('cables');
    var hub = $('hub');
    var tiles = $('tiles');
    var about = $('about');
    var token = $('token');
    var NS = 'http://www.w3.org/2000/svg';
    var start = 'Four are on from the start. Flip a switch to see what it brings.';
    var things = [];

    Array.prototype.forEach.call(list.children, function (item) {
      var tint = item.getAttribute('data-tint');
      var glyph = item.getAttribute('data-glyph');
      var name = item.querySelector('b').textContent;
      var badge = doc.createElement('span');
      badge.className = 'glyph';
      badge.style.setProperty('--t', tint);
      badge.innerHTML = icon(glyph);
      item.insertBefore(badge, item.firstChild);

      var tile = doc.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.style.setProperty('--t', tint);
      tile.innerHTML = '<span class="face">' + icon(glyph) + '</span><span>' + name
        + (item.getAttribute('data-kind') === 'pro' ? '<small>Pro</small>' : '') + '</span>';
      tiles.appendChild(tile);

      var cable = doc.createElementNS(NS, 'path');
      cable.setAttribute('class', 'cable');
      cable.setAttribute('pathLength', '100');
      var bead = doc.createElementNS(NS, 'path');
      bead.setAttribute('class', 'bead');
      bead.setAttribute('pathLength', '100');
      cable.style.setProperty('--t', tint);
      bead.style.setProperty('--t', tint);
      // Beads set off one after another, so they never run in step.
      bead.style.animationDelay = (-(things.length * 0.37) % 2.8) + 's';
      cables.appendChild(cable);
      cables.appendChild(bead);

      var thing = {
        item: item, tile: tile, cable: cable, bead: bead, name: name,
        kind: item.getAttribute('data-kind'), on: item.hasAttribute('data-on'),
        gets: item.querySelector('span:not(.glyph)').textContent, how: item.querySelector('em').textContent
      };
      things.push(thing);

      tile.addEventListener('click', function () { thing.on = !thing.on; paint(); explain(thing, true); });
      tile.addEventListener('pointerenter', function () { explain(thing, false); });
      tile.addEventListener('focus', function () { explain(thing, false); });
    });

    function count(kind) {
      return things.filter(function (thing) { return thing.on && (!kind || thing.kind === kind); }).length;
    }

    function paint() {
      things.forEach(function (thing) {
        thing.tile.setAttribute('aria-pressed', thing.on ? 'true' : 'false');
        thing.cable.setAttribute('class', thing.on ? 'cable lit' : 'cable');
        thing.bead.setAttribute('class', thing.on && !still ? 'bead lit' : 'bead');
      });
      var lit = count();
      token.textContent = lit + ' of ' + things.length + ' on';
      hub.setAttribute('data-mood', lit > 12 ? 'happy' : 'calm');
    }

    function explain(thing, flipped) {
      var words = '<b>' + thing.name + '.</b> ' + thing.gets + ' ' + thing.how;
      if (flipped && thing.on && thing.kind === 'link' && count('link') > 3) {
        words += ' That makes ' + count('link') + ' connections: three at once are free, and Aloft Pro has no limit.';
      }
      about.innerHTML = words;
    }

    // Each line leaves its tile going straight up and arrives at the island's lower edge.
    function draw() {
      var box = rig.getBoundingClientRect();
      var top = hub.getBoundingClientRect();
      var middle = top.left + top.width / 2 - box.left;
      var foot = top.bottom - box.top;
      cables.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      things.forEach(function (thing) {
        var face = thing.tile.firstChild.getBoundingClientRect();
        var x = face.left + face.width / 2 - box.left;
        var y = face.top - box.top + 4;
        var land = middle + (x - middle) / Math.max(1, box.width / 2) * (top.width / 2 - 18);
        var rise = (y - foot) * 0.56;
        var d = 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' C' + x.toFixed(1) + ' ' + (y - rise).toFixed(1)
          + ' ' + land.toFixed(1) + ' ' + (foot + rise).toFixed(1) + ' ' + land.toFixed(1) + ' ' + foot.toFixed(1);
        thing.cable.setAttribute('d', d);
        thing.bead.setAttribute('d', d);
      });
    }

    rig.hidden = false;
    about.textContent = start;
    paint();
    draw();
    window.addEventListener('resize', draw);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(draw);
    window.addEventListener('load', draw);
  })();

  // The menu bar's clock tells the real time, as a menu bar's does.
  var clock = $('clock');
  function time() {
    if (!clock) return;
    var now = new Date();
    var date = now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    var hour = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    clock.innerHTML = '<span class="date">' + date + '\u2002</span>' + hour;
  }
  time();
  setInterval(time, 20000);

  // ------------------------------------------------------------------ A file to the notch

  // The file on the desktop can be dragged to the island, which parks it on the shelf,
  // as dropping a file on the notch does in Aloft.
  var file = $('file');
  if (file) {
    var grab = null;
    var park = function () {
      day.shelved = true;
      file.classList.add('gone');
      file.style.transform = '';
      repaint();
      tell('shelf');
      showNews('shelf');
    };
    file.addEventListener('pointerdown', function (event) {
      if (day.shelved) return;
      used();
      grab = { x: event.clientX, y: event.clientY, near: false };
      file.setPointerCapture(event.pointerId);
      file.classList.add('held');
      event.preventDefault();
    });
    file.addEventListener('pointermove', function (event) {
      if (!grab) return;
      file.style.transform = 'translate(' + (event.clientX - grab.x) + 'px, ' + (event.clientY - grab.y) + 'px) scale(1.06)';
      var box = island.getBoundingClientRect();
      grab.near = event.clientX > box.left - 36 && event.clientX < box.right + 36 && event.clientY < box.bottom + 44;
      island.classList.toggle('catching', grab.near);
    });
    var letGo = function () {
      if (!grab) return;
      var near = grab.near;
      grab = null;
      file.classList.remove('held');
      island.classList.remove('catching');
      if (near) park(); else file.style.transform = '';
    };
    file.addEventListener('pointerup', letGo);
    file.addEventListener('pointercancel', letGo);
    file.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!day.shelved) { used(); park(); }
    });
  }

  // ------------------------------------------------------------------ The page around it

  // The menu bar is clear over the sky and frosted once the sky has scrolled away.
  var passing = false;
  var pass = function () {
    passing = false;
    var past = window.scrollY > screen.offsetHeight - 70;
    if (past) doc.documentElement.setAttribute('data-past', ''); else doc.documentElement.removeAttribute('data-past');
  };
  window.addEventListener('scroll', function () { if (!passing) { passing = true; requestAnimationFrame(pass); } }, { passive: true });
  window.addEventListener('resize', pass);
  pass();

  // What it watches draws itself, once, when it comes into view. Each stroke is measured
  // here; a browser that cannot measure one simply shows it, and once drawn nothing is
  // left on a stroke of how it arrived.
  var feats = doc.querySelector('.feats');
  if (feats && !still && 'IntersectionObserver' in window) {
    var strokes = [];
    Array.prototype.forEach.call(feats.children, function (item, at) {
      Array.prototype.forEach.call(item.querySelectorAll('.ico svg[fill="none"] > *'), function (stroke) {
        var span = 0;
        try { span = stroke.getTotalLength(); } catch (error) { span = 0; }
        if (!(span > 0)) return;
        stroke.style.strokeDasharray = (span + 1) + ' ' + (span + 1);
        stroke.style.strokeDashoffset = span + 1;
        strokes.push({ stroke: stroke, at: at });
      });
    });
    var whole = function () {
      strokes.forEach(function (one) {
        one.stroke.style.transition = '';
        one.stroke.style.strokeDasharray = '';
        one.stroke.style.strokeDashoffset = '';
      });
    };
    var drawing = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      drawing.disconnect();
      strokes.forEach(function (one) {
        one.stroke.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.2, 0.9, 0.25, 1) ' + (one.at * 70) + 'ms';
        one.stroke.style.strokeDashoffset = '0';
      });
      setTimeout(whole, 1500 + feats.children.length * 70);
    }, { threshold: 0.18 });
    drawing.observe(feats);
  }

  // The page asks what the app's welcome asks: do you write code? Until the answer is yes
  // the developer's three stay dim, as they do there; yes brings them up and draws them.
  // Nothing is remembered and nothing is counted: it is the visitor's to play with.
  var features = doc.getElementById('features');
  var pick = doc.getElementById('pick');
  if (features && pick) {
    var says = doc.getElementById('whoSays');
    var codeList = features.querySelector('.feats.code');
    // A name of its own: `answers` belongs to the assistant's card above, and a second
    // `var answers` here would be the same variable and empty that card's replies.
    var codeSays = {
      no: 'Then the island keeps to your day, and the developer tools are never offered. You can change your mind later in Settings.',
      yes: 'Then it adds these, with your projects and ports. Claude Code in the notch comes with Aloft Pro.'
    };
    var drawCode = function () {
      if (!codeList) return;
      Array.prototype.forEach.call(codeList.children, function (item, at) {
        Array.prototype.forEach.call(item.querySelectorAll('.ico svg[fill="none"] > *'), function (stroke) {
          var span = 0;
          try { span = stroke.getTotalLength(); } catch (error) { span = 0; }
          if (!(span > 0)) return;
          stroke.style.transition = 'none';
          stroke.style.strokeDasharray = (span + 1) + ' ' + (span + 1);
          stroke.style.strokeDashoffset = span + 1;
          stroke.getBoundingClientRect();
          stroke.style.transition = 'stroke-dashoffset 0.9s cubic-bezier(0.2, 0.9, 0.25, 1) ' + (at * 90) + 'ms';
          stroke.style.strokeDashoffset = '0';
          setTimeout(function () {
            stroke.style.transition = '';
            stroke.style.strokeDasharray = '';
            stroke.style.strokeDashoffset = '';
          }, 1300 + at * 90);
        });
      });
    };
    var answerCode = function (value, byHand) {
      var before = features.getAttribute('data-code');
      features.setAttribute('data-code', value);
      Array.prototype.forEach.call(pick.querySelectorAll('button[data-code]'), function (button) {
        button.setAttribute('aria-pressed', button.getAttribute('data-code') === value ? 'true' : 'false');
      });
      if (says) says.textContent = codeSays[value];
      if (byHand && value === 'yes' && before !== 'yes' && !still) drawCode();
    };
    pick.hidden = false;
    pick.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('button[data-code]') : null;
      if (button) answerCode(button.getAttribute('data-code'), true);
    });
    answerCode('no', false);
  }

  // Questions open one at a time, and an answer comes down rather than appearing.
  var questions = doc.querySelectorAll('.asks details');
  Array.prototype.forEach.call(questions, function (item) {
    var body = item.querySelector('.say');
    var moving = null;
    var shut = function () {
      if (!item.open) return;
      if (still || !body.animate) { item.open = false; return; }
      if (moving) moving.cancel();
      moving = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' });
      moving.onfinish = function () { item.open = false; moving = null; };
    };
    item.shut = shut;
    item.querySelector('summary').addEventListener('click', function (event) {
      event.preventDefault();
      if (item.open) { shut(); return; }
      Array.prototype.forEach.call(questions, function (other) { if (other !== item && other.shut) other.shut(); });
      item.open = true;
      if (still || !body.animate) return;
      if (moving) moving.cancel();
      moving = body.animate([{ height: '0px', opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' });
      moving.onfinish = function () { moving = null; };
    });
  });

  // ------------------------------------------------------------------ A film of one day

  // The film plays in a screen of its own, and the hours under it are its chapters. It
  // starts by itself, silent, when most of it is in view, and stops when it is scrolled
  // away, unless motion is turned down or the browser was asked to save data: then it
  // waits to be pressed. Nothing here is fetched from anywhere but this site.
  // It keeps its names to itself: the page has a `tell` and a `press` of its own.
  (function () {
    var film = $('film'), reel = $('reel');
    if (!film || !reel || typeof reel.play !== 'function') return;
    var roll = $('roll'), knob = $('knob'), full = $('full'), sun = $('run').parentNode;
    var scrub = $('scrub');
    // The line under the film is the day: with the hours in one row under it, each hour is
    // an equal stretch of it (the dots stand on it); with the hours in two rows it stands
    // alone over them, and is plain seconds.
    var lined = true;
    var measureLine = function () {
      var first = stops[0].button.getBoundingClientRect(), last = stops[stops.length - 1].button.getBoundingClientRect();
      lined = Math.abs(first.top - last.top) < 2;
    };
    var stops = Array.prototype.map.call(doc.querySelectorAll('#hours button'), function (button) {
      return { at: parseFloat(button.getAttribute('data-at')), says: button.getAttribute('data-says'), button: button, item: button.parentNode };
    });
    var reelEnd = parseFloat($('hours').getAttribute('data-end')) || 0;
    var length = parseFloat(film.getAttribute('data-length')) || 56;
    var saver = !!(navigator.connection && navigator.connection.saveData);
    var byItself = !still && !saver;
    var held = false;      // the visitor stopped it, so it is theirs to start again
    var away = false;      // it stopped because it was scrolled out of view
    var wanted = -1;       // a moment, in seconds, asked for before the film had loaded
    var broken = false;    // it could not be fetched; a press tries again
    var spoiled = false;   // it could not be fetched while nobody was waiting for it
    var shownHour = -2, shownState = '', shownLine = '', shownTime = '';

    // The page's own buttons take over from the browser's.
    reel.controls = false;
    reel.removeAttribute('controls');
    reel.tabIndex = -1;
    roll.hidden = false;
    $('reelbar').hidden = false;
    $('pickHour').hidden = false;
    film.setAttribute('data-ready', '');
    full.innerHTML = icon('wide');
    if (!reel.requestFullscreen && !reel.webkitEnterFullscreen) full.hidden = true;

    // How long the film is: what it says itself once it is known, what the page says until then.
    var whole = function () { return isFinite(reel.duration) && reel.duration > 0 ? reel.duration : length; };
    var clockOf = function (time) {
      time = Math.max(0, Math.floor(time));
      var rest = time % 60;
      return Math.floor(time / 60) + ':' + (rest < 10 ? '0' : '') + rest;
    };

    // rest: not started. loading: asked for, and not arrived yet. playing. held: stopped
    // by the visitor. over: played to its end. broken: it could not be fetched.
    var words = { rest: 'Play the film', loading: 'Loading the film', held: 'Carry on', over: 'Play the film again', playing: 'Stop the film', broken: 'Try again' };
    var tell = function (state) {
      if (state === shownState) return;
      shownState = state;
      film.setAttribute('data-state', state);
      var again = state === 'over' || state === 'broken';
      knob.innerHTML = state === 'loading' ? '<i class="ring" aria-hidden="true"></i>' : icon(state === 'playing' ? 'pause' : again ? 'again' : 'play');
      knob.setAttribute('aria-label', words[state]);
      $('rollMark').innerHTML = state === 'loading' ? '<i class="ring" aria-hidden="true"></i>' : icon(again ? 'again' : 'play');
      $('rollSays').textContent = words[state];
      paint();
    };

    // Where the film is, in hours: which one is on, which have been, and how far along
    // the day the sun has got.
    var paint = function (at) {
      var now = typeof at === 'number' ? at : (reel.currentTime || 0);
      var hour = -1;
      for (var i = 0; i < stops.length; i++) if (now >= stops[i].at - 0.01) hour = i;
      var along = 0;
      if (!lined) along = Math.min(1, now / whole());
      else if (hour >= 0) {
        var next = hour + 1 < stops.length ? stops[hour + 1].at : reelEnd;
        along = (hour + Math.min(1, Math.max(0, (now - stops[hour].at) / Math.max(0.1, next - stops[hour].at)))) / stops.length;
      }
      sun.style.setProperty('--at', (along * 100).toFixed(2));
      var all = whole();
      if (scrub) {
        var time = clockOf(now) + ' / ' + clockOf(all);
        if (time !== shownTime) {
          shownTime = time;
          scrub.setAttribute('aria-valuemax', String(Math.round(all)));
          scrub.setAttribute('aria-valuenow', String(Math.round(now)));
          scrub.setAttribute('aria-valuetext', clockOf(now) + ' of ' + clockOf(all));
        }
      }
      var done = reelEnd && now >= reelEnd;
      var line = shownState === 'broken' ? 'The film did not arrive. Check your connection, and try again.'
        : shownState === 'loading' && now < 0.05 ? 'The film is on its way.'
        : done ? 'Your whole working day, in your Mac\u2019s notch.' : hour >= 0 ? stops[hour].says : 'One working day with Aloft.';
      if (line !== shownLine) { shownLine = line; $('saying').textContent = line; }
      var mark = done ? -3 : hour;
      if (mark === shownHour) return;
      shownHour = mark;
      stops.forEach(function (stop, index) {
        stop.item.classList.toggle('now', index === hour && !done);
        stop.item.classList.toggle('been', index < hour || done);
        if (index === hour && !done) stop.button.setAttribute('aria-current', 'true'); else stop.button.removeAttribute('aria-current');
      });
    };
    var turning = 0;
    var turn = function () { paint(); turning = reel.paused || reel.ended ? 0 : requestAnimationFrame(turn); };

    var asked = 0;         // when the film was last asked to play
    // The whole film, held in the page. The host sends the film only from its start (it
    // does not answer a browser that asks for a part of it from the middle), and a film
    // that is only streamed in from its start cannot be sent to a later moment. So the
    // whole of it is fetched once, and the film plays from that copy, where every moment
    // can be reached. Until it is there the film streams as before, and a moment asked
    // for meanwhile is gone to the moment it arrives.
    var held2 = null;       // the copy's address, once it is here
    var fetching = null;
    var swapping = false;   // the film is being moved over to the copy
    var fetchWhole = function () {
      if (held2 || fetching || !window.fetch || !window.URL || !URL.createObjectURL) return;
      var source = reel.querySelector('source');
      var address = (source && source.src) || reel.currentSrc;
      if (!address) return;
      fetching = window.fetch(address).then(function (reply) {
        if (!reply.ok) throw new Error('film ' + reply.status);
        return reply.blob();
      }).then(function (blob) {
        held2 = URL.createObjectURL(blob);
        moveOver();
      }, function () { fetching = null; });
    };
    var moveOver = function () {
      if (!held2 || broken) return;
      var playing = !reel.paused && !reel.ended;
      var at = wanted >= 0 ? wanted : (reel.currentTime || 0);
      swapping = playing;
      if (at > 0.05) wanted = at;
      reel.preload = 'auto';
      reel.src = held2;
      try { reel.load(); } catch (error) { /* setting src has asked for it */ }
      if (playing) {
        var going = reel.play();
        if (going && going.catch) going.catch(function () { swapping = false; tell(reel.currentTime > 0 ? 'held' : 'rest'); });
      }
    };

    var start = function () {
      away = false;
      asked = Date.now();
      fetchWhole();
      if (broken || spoiled) {
        // Asked for again from the beginning: the browser gave up on the first asking.
        broken = false;
        spoiled = false;
        try { reel.load(); } catch (error) { /* then play() asks for it */ }
      }
      // Said before it shows: a film still on its way looks no different from a still.
      if (reel.readyState < 3) tell('loading');
      var going = reel.play();
      if (going && going.catch) going.catch(function () {
        if (broken) return;
        if (reel.paused) tell(reel.currentTime > 0 ? 'held' : 'rest');
      });
    };
    var press = function () {
      if (reel.paused || reel.ended || broken) {
        if (reel.ended || (reelEnd && reel.currentTime >= whole() - 0.05)) reel.currentTime = 0;
        held = false;
        start();
      } else {
        // A second press while the film is still on its way is impatience, not "stop":
        // stopping there would throw the film away just before it arrived.
        if (shownState === 'loading' && Date.now() - asked < 1500) return;
        held = true;
        reel.pause();
      }
    };
    roll.addEventListener('click', press);
    // "Show me Aloft" at the top of the page: the page goes down to it, and it plays.
    var watch = $('watch');
    if (watch) watch.addEventListener('click', function (event) {
      event.preventDefault();
      // To where the whole film shows, its buttons and hours too: in the middle of what
      // is left of the window under the header, or its top under the header if it is
      // taller than that.
      var box = film.getBoundingClientRect();
      var head = ($('bar') || {}).offsetHeight || 44;
      var room = window.innerHeight - head;
      var gap = box.height + 16 <= room ? (room - box.height) / 2 : 10;
      window.scrollTo({ top: Math.max(0, box.top + window.pageYOffset - head - gap), behavior: still ? 'auto' : 'smooth' });
      if (reel.paused || reel.ended) {
        if (reel.ended) reel.currentTime = 0;
        held = false;
        start();
      }
    });
    knob.addEventListener('click', press);
    // In the whole screen the browser's buttons are back, and a press is theirs.
    reel.addEventListener('click', function () { if (!reel.controls) press(); });

    // To a moment of the film. Before the film has arrived the moment is kept, and the
    // film is asked for: it starts there.
    var to = function (time, andPlay) {
      time = Math.max(0, Math.min(whole() - 0.05, time));
      fetchWhole();
      // Streamed from its start, the film may not be able to go there yet: the moment is
      // kept, and the film goes there when the whole of it is here.
      if (!held2) wanted = time;
      if (reel.readyState < 1 || broken || spoiled) {
        wanted = time;
        held = false;
        start();
      } else {
        reel.currentTime = time;
        // Moved back from the end, it is a film to carry on with again; said at once, and
        // not only when that part of the film has arrived.
        if (shownState === 'over' && !andPlay && time < whole() - 0.2) tell('held');
        if (andPlay) { held = false; start(); }
      }
      paint(time);
    };
    stops.forEach(function (stop) { stop.button.addEventListener('click', function () { to(stop.at + 0.02, true); }); });
    reel.addEventListener('loadedmetadata', function () {
      if (wanted >= 0) { reel.currentTime = Math.min(wanted, whole() - 0.05); wanted = -1; }
      paint();
    });

    // The day's line: press it or drag along it to go to that moment, or use the arrows.
    if (scrub) {
      var dragging = false;
      var line = sun;
      // Where along the line the pointer is, as a moment of the film.
      var along = function (event) {
        var box = line.getBoundingClientRect();
        var part = Math.max(0, Math.min(1, (event.clientX - box.left) / Math.max(1, box.width)));
        if (!lined) return part * whole();
        var n = stops.length, x = part * n, i = Math.min(n - 1, Math.floor(x));
        var next = i + 1 < n ? stops[i + 1].at : reelEnd || whole();
        return stops[i].at + Math.min(1, x - i) * (next - stops[i].at);
      };
      scrub.addEventListener('pointerdown', function (event) {
        if (event.button) return;
        dragging = true;
        film.setAttribute('data-drag', '');
        try { scrub.setPointerCapture(event.pointerId); } catch (error) { /* it still follows while over the line */ }
        to(along(event));
        event.preventDefault();
      });
      scrub.addEventListener('pointermove', function (event) { if (dragging) to(along(event)); });
      var drop = function () { dragging = false; film.removeAttribute('data-drag'); };
      scrub.addEventListener('pointerup', drop);
      scrub.addEventListener('pointercancel', drop);
      scrub.addEventListener('keydown', function (event) {
        var step = event.key === 'ArrowRight' ? 5 : event.key === 'ArrowLeft' ? -5 : 0;
        if (step) to((reel.currentTime || 0) + step);
        else if (event.key === 'Home') to(0);
        else if (event.key === 'End') to(whole() - 0.1);
        else if (event.key === ' ' || event.key === 'Enter') press();
        else return;
        event.preventDefault();
      });
    }

    reel.addEventListener('play', function () { tell(reel.readyState < 3 ? 'loading' : 'playing'); if (!turning) turn(); });
    var late = 0;
    reel.addEventListener('playing', function () { clearTimeout(late); broken = false; swapping = false; tell('playing'); if (!turning) turn(); });
    // It ran out of film to show and is fetching more. Said only if it lasts: a jump to
    // another moment waits for an instant too, and that is not worth a word.
    reel.addEventListener('waiting', function () {
      clearTimeout(late);
      late = setTimeout(function () { if (!broken && !reel.paused && !reel.ended && reel.readyState < 3) tell('loading'); }, 450);
    });
    // Scrolled away it only waits, and looks the same when the page comes back to it.
    reel.addEventListener('pause', function () { clearTimeout(late); if (swapping) return; if (reel.ended || !away) tell(reel.ended ? 'over' : 'held'); paint(); });
    reel.addEventListener('ended', function () { tell('over'); paint(); });
    reel.addEventListener('seeked', function () {
      // It got there: nothing is waiting to be gone to any more.
      if (wanted >= 0 && Math.abs(reel.currentTime - wanted) < 0.6) wanted = -1;
      // Dragged back from the end: it is a film to carry on with again.
      if (shownState === 'over' && !reel.ended && reel.currentTime < whole() - 0.2) tell('held');
      paint();
    });
    reel.addEventListener('timeupdate', function () { if (!turning) paint(); });
    reel.addEventListener('durationchange', function () { shownTime = ''; paint(); });
    var relayout = function () { measureLine(); paint(); };
    if ('ResizeObserver' in window) new ResizeObserver(relayout).observe($('hours'));
    else window.addEventListener('resize', relayout);
    measureLine();
    // The film could not be fetched, or not read: said, with a way to try again.
    var gaveUp = function () {
      if (reel.readyState >= 2 && !reel.error) return;
      clearTimeout(late);
      // Nobody was waiting for it (only its first bytes were being fetched ahead): it is
      // asked for again when it is wanted, and nothing is said until then.
      if (reel.paused && shownState !== 'loading') { spoiled = true; return; }
      broken = true;
      tell('broken');
    };
    reel.addEventListener('error', gaveUp);
    Array.prototype.forEach.call(reel.querySelectorAll('source'), function (source) { source.addEventListener('error', gaveUp); });

    full.addEventListener('click', function () {
      if (reel.requestFullscreen) { var asked = reel.requestFullscreen(); if (asked && asked.catch) asked.catch(function () {}); }
      else if (reel.webkitEnterFullscreen) reel.webkitEnterFullscreen();
    });
    doc.addEventListener('fullscreenchange', function () { reel.controls = doc.fullscreenElement === reel; });

    var near = false;      // most of the screen is in view
    if ('IntersectionObserver' in window) {
      var watching = new IntersectionObserver(function (entries) {
        var share = entries[entries.length - 1].intersectionRatio;
        near = share >= 0.6;
        if (near) {
          if (reel.paused && !reel.ended && !held && !broken && !doc.hidden && (away || (byItself && reel.currentTime === 0))) start();
        } else if (share < 0.25 && !reel.paused && doc.fullscreenElement !== reel) {
          away = true;
          reel.pause();
        }
      }, { threshold: [0, 0.25, 0.6, 1] });
      watching.observe(reel);
      // A screen before the film comes into view its start is asked for, so that it
      // plays at once when it is reached. Only for a visitor who has begun to scroll:
      // one who reads the top and leaves is sent nothing of the film.
      var ahead = function () {
        window.removeEventListener('scroll', ahead);
        var coming = new IntersectionObserver(function (entries) {
          if (!entries[entries.length - 1].isIntersecting) return;
          coming.disconnect();
          fetchWhole();
        }, { rootMargin: '100% 0px' });
        coming.observe(film);
      };
      if (!saver) window.addEventListener('scroll', ahead, { passive: true });
    }
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) { if (!reel.paused) { away = true; reel.pause(); } }
      else if (away && near && !held) start();
      else if (away) { away = false; tell(reel.currentTime > 0 ? 'held' : 'rest'); }
    });

    tell('rest');
    paint();
  })();

  // ------------------------------------------------------------------ The form

  // "Tell us" brings the island down from the top of the page as a form. What is written
  // in it goes to Aloft's own service, which keeps it for its maker to read and answer,
  // and tells him by email. If the service cannot be reached it goes by Web3Forms instead,
  // which turns a form into an email, with the access key in the form's data-key
  // (release.sh form KEY writes it there).
  var sheet = $('sheet');
  var form = $('tell');
  if (sheet && form && sheet.showModal) {
    var key = form.getAttribute('data-key') || '';
    var status = $('tellStatus');
    var send = $('tellSend');
    var text = $('tellText');
    var closing = 0;
    var note = function (words, tone) { status.textContent = words; status.className = 'status' + (tone ? ' ' + tone : ''); };
    var show = function () {
      clearTimeout(closing);
      $('goes').textContent = 'It goes straight to the inbox of the person who makes Aloft.';
      send.disabled = false;
      sheet.setAttribute('data-mood', 'calm');
      note('');
      if (!sheet.open) sheet.showModal();
      text.focus();
    };
    Array.prototype.forEach.call(doc.querySelectorAll('[data-tell]'), function (link) {
      link.addEventListener('click', function (event) { event.preventDefault(); show(); });
    });
    $('shut').addEventListener('click', function () { sheet.close(); });
    sheet.addEventListener('click', function (event) { if (event.target === sheet) sheet.close(); });
    if (window.location.hash === '#tell') show();
    window.addEventListener('hashchange', function () { if (window.location.hash === '#tell') show(); });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var words = text.value.trim();
      var kind = form.querySelector('input[name="kind"]:checked').value;
      if (words.length < 3) { note('Write a line first.', 'bad'); text.focus(); return; }
      var mail = $('tellMail').value.trim();
      if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { note('That email address does not look right.', 'bad'); $('tellMail').focus(); return; }
      var direct = service.indexOf('https://') === 0;
      if (!direct && key.length < 12) { note('This form has no inbox yet. It needs its key.', 'bad'); return; }
      var robot = form.querySelector('input[name="botcheck"]').checked;
      var packet = new FormData();
      packet.append('access_key', key);
      packet.append('subject', 'Aloft: ' + kind.toLowerCase());
      packet.append('from_name', 'Aloft website');
      packet.append('About', kind);
      packet.append('message', words);
      if (mail) packet.append('email', mail);
      if (robot) packet.append('botcheck', 'on');
      send.disabled = true;
      sheet.setAttribute('data-mood', 'working');
      note('Sending…');
      var failed = function (why) {
        send.disabled = false;
        sheet.setAttribute('data-mood', 'calm');
        note(typeof why === 'string' && why ? why : 'It did not go. Check your connection and try again.', 'bad');
      };
      var went = function () {
        sheet.setAttribute('data-mood', 'happy');
        tally('form');
        note(mail ? 'Sent. Thank you. You will get an answer by email.' : 'Sent. Thank you. It is read.', 'good');
        form.reset();
        closing = setTimeout(function () { sheet.setAttribute('data-mood', 'calm'); sheet.close(); }, 2600);
      };
      var byForm = function () {
        if (key.length < 12) { failed(); return; }
        window.fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: packet })
          .then(function (answer) { return answer.json().then(function (said) { return answer.ok && said && said.success !== false; }, function () { return answer.ok; }); })
          .then(function (arrived) { if (arrived) went(); else failed(); }, function () { failed(); });
      };
      if (!direct) { byForm(); return; }
      // Sent as plain words, so the browser asks the service nothing beforehand.
      window.fetch(service + '/v1/message', { method: 'POST', body: JSON.stringify({ kind: kind, text: words, email: mail, botcheck: robot }) })
        .then(function (answer) {
          if (answer.ok) { went(); return; }
          // The service read it and said no (too long, too many): its own words say why.
          if (answer.status === 400 || answer.status === 429) {
            answer.json().then(function (said) { failed(said && said.error && said.error.message); }, function () { failed(); });
            return;
          }
          byForm();
        }, byForm);
    });
  }

  // ------------------------------------------------------------------ Two keys

  // Aloft's own keys for the assistant work on this page as they do on a Mac.
  doc.addEventListener('keydown', function (event) {
    if (!event.ctrlKey || !event.altKey || (sheet && sheet.open)) return;
    var what = event.code === 'KeyB' ? 'brief' : event.code === 'Space' ? 'ask' : '';
    if (!what) return;
    event.preventDefault();
    used();
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    happen(what);
  });

  // ------------------------------------------------------------------ To the prices

  // "Pricing" in the header, and the Pro badge, go down to the prices so that the two
  // cards are whole on screen and not cut off at the bottom: the heading under the header
  // when there is room for all of it (site.css draws the cards closer in a short window
  // for that), else the top of the cards under the header and no half a heading. Both
  // stop clear of the island, which hangs lower than the header when it has news.
  var prices = $('plans');
  function toPrices(smooth) {
    var pair = prices.querySelector('.plans');
    if (!pair) return;
    var head = ($('bar') || {}).offsetHeight || 44;
    var at = window.pageYOffset;
    var pairBox = pair.getBoundingClientRect();
    var top = prices.getBoundingClientRect().top + at - head - 76;
    if (pairBox.bottom + at + 14 > top + window.innerHeight) top = pairBox.top + at - head - 14;
    top = Math.max(0, top);
    if (Math.abs(top - at) > 3) window.scrollTo({ top: top, behavior: smooth && !still ? 'smooth' : 'auto' });
  }
  // The page above the prices can still change its height while it is passed (parts of
  // it wake as they come into view), so it is looked at again twice on the way. Not
  // once the visitor has taken the page in hand.
  var pricesAgain = 0;
  function toPricesSurely() {
    clearTimeout(pricesAgain);
    toPrices(true);
    pricesAgain = setTimeout(function () {
      toPrices(true);
      pricesAgain = setTimeout(function () { toPrices(true); }, 700);
    }, 700);
  }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (name) {
    window.addEventListener(name, function () { clearTimeout(pricesAgain); }, { passive: true });
  });
  if (prices && prices.tagName === 'SECTION') {
    Array.prototype.forEach.call(doc.querySelectorAll('a[href="#plans"]'), function (link) {
      link.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        toPricesSurely();
        try { history.replaceState(null, '', '#plans'); } catch (error) {}
      });
    });
    // Come from another page straight to the prices: the same, once the page has its size.
    if (location.hash === '#plans') {
      setTimeout(function () { toPrices(false); }, 80);
      window.addEventListener('load', function () { setTimeout(function () { toPrices(false); }, 120); });
    }
  }

  // ------------------------------------------------------------------ The first seconds

  // The island starts empty when it is about to take the day in.
  if (!still && island.animate) taking = {};
  paintStrip();
  window.addEventListener('resize', paintStrip);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fit);

  // The island starts its day when it is first in view: it takes the day in, and then
  // shows three moments of it. With motion turned down, Claude is simply waiting.
  if (!still) {
    if ('IntersectionObserver' in window) {
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        seen.disconnect();
        takeIn(tour);
      }, { threshold: 0.9 });
      seen.observe(strip);
    } else {
      takeIn(tour);
    }
  }
})();

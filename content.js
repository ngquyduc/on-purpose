// Runs on every supported site at document_start.
// 1. Injects CSS that hides short-video shelves, tabs and tiles.
// 2. Watches in-page navigation (these sites don't do full page loads) and
//    decides, for each new address, whether you may stay on it.
// 3. Collapses video posts in feeds to a single labelled line.
//
// A single short video is allowed when it was sent to you: opened from the
// site's messages, or loaded fresh from a link. A refusal reached by moving
// within the site puts you back where you were with a short message; only a
// freshly loaded page is sent elsewhere.

(() => {
  const entry = Object.entries(SVB_SITES).find(([, s]) => s.host.test(location.hostname));
  if (!entry) return;
  const [siteId, site] = entry;

  const MARK = 'data-svb-covered'; // this container is collapsed
  const MERGED = 'data-svb-merged'; // …and folded into the line above it
  const LABEL = 'data-svb-label'; // the text its line shows
  // Read once: a script left behind by an update can no longer reach chrome.i18n.
  const t = (key, ...values) => chrome.i18n.getMessage(key, values);
  const covers = (site.cover || []).map((c) => ({
    ...c,
    label: t(c.label),
    labelMany: c.labelMany && t(c.labelMany, '{count}'),
  }));
  const style = document.createElement('style');
  style.id = 'svb-style';
  style.textContent = [
    ...site.hide.map((sel) => `${sel}{display:none!important}`),
    ...covers.map(
      ({ container }) => `
${container}[${MARK}]{position:relative!important;height:32px!important;min-height:0!important;
  overflow:hidden!important}
${container}[${MARK}]>*{display:none!important}
${container}[${MARK}]::after{content:attr(${LABEL});position:absolute;inset:0;
  display:flex;align-items:center;justify-content:center;
  font:12px system-ui,-apple-system,sans-serif;color:GrayText}
${container}[${MERGED}]{display:none!important}`
    ),
  ].join('\n');

  // Keeps the page out of sight until the settings are read and the first
  // decision is made, so a blocked page never flashes up.
  const veil = document.createElement('style');
  veil.textContent = 'html{visibility:hidden!important}';
  let veilTimer = 0;
  const showVeil = () => {
    document.documentElement.appendChild(veil);
    clearTimeout(veilTimer);
    veilTimer = setTimeout(() => veil.remove(), 1500); // never leave a page hidden if something fails
  };
  const hideVeil = () => veil.remove();
  showVeil();

  let enabled = true; // this site is switched on and no pause is running
  let siteOn = true;
  let pausedUntil = 0;
  let resumeTimer = 0;
  let ready = false; // settings read
  let leaving = false; // a redirect has been started
  let returning = false; // going back to the page you came from after a refusal
  let seenUrl = null; // address at the previous check: where you came from
  let seenIndex = null; // position in the tab's history at the previous check
  let decidedUrl = null; // address the last decision was about
  let postCheck = null; // a post that counts as a video only if it turns out to hold one
  // Videos allowed in this tab. Kept in sessionStorage so going back to one,
  // or reloading it, still works.
  const recall = (key) => {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const remember = (key, value) => {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, value);
    } catch {}
  };
  const allowed = new Set(JSON.parse(recall('svb-allowed') || '[]'));
  const allow = (id) => {
    allowed.add(id);
    remember('svb-allowed', JSON.stringify([...allowed].slice(-200)));
  };
  let recheckCovers = () => {};

  const toUrl = (u) => {
    try {
      return new URL(u);
    } catch {
      return null;
    }
  };
  const blockedPage = (reason) =>
    chrome.runtime.getURL('blocked.html') + (reason ? `?reason=${reason}` : '');
  const go = (url) => {
    if (url === location.href) return;
    leaving = true;
    location.replace(url);
  };
  const maybeId = (loc) => (site.maybeVideoId ? site.maybeVideoId(loc) : null);
  const historyIndex = () =>
    window.navigation && window.navigation.currentEntry ? window.navigation.currentEntry.index : null;

  const MESSAGES = { next: t('toastNext'), feed: t('toastFeed'), page: t('toastPage') };
  let toastBox = null;
  function toast(reason) {
    if (toastBox) toastBox.remove();
    const box = (toastBox = document.createElement('div'));
    box.setAttribute('role', 'status');
    box.textContent = MESSAGES[reason] || MESSAGES.feed;
    box.style.cssText =
      'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;' +
      'max-width:min(420px,calc(100vw - 32px));padding:10px 16px;border-radius:10px;' +
      'background:#1f1f1f;color:#fff;font:13px/1.4 system-ui,-apple-system,sans-serif;' +
      'box-shadow:0 4px 16px rgba(0,0,0,.3);pointer-events:none';
    document.documentElement.appendChild(box);
    setTimeout(() => box.remove(), 5000);
  }

  // `elsewhere` is where to send you when staying is not possible.
  function refuse(reason, from, elsewhere = blockedPage(reason)) {
    // "Back" can only undo a move that added a step to the tab's history.
    // Some next-video buttons replace the address in place instead (TikTok,
    // Facebook); reloading the previous video doesn't help there, because the
    // site moves on again by itself, so those go to the blocked page.
    if (from.firstLoad || !from.prev || !from.pushed) return go(elsewhere);
    const refused = location.href;
    const started = Date.now();
    returning = true;
    showVeil();
    history.back();
    const timer = setInterval(() => {
      const back = location.href !== refused;
      if (!back && Date.now() - started < 2000) return;
      clearInterval(timer);
      returning = false;
      if (!back) return go(elsewhere); // the site would not go back
      seenUrl = decidedUrl = location.href;
      seenIndex = historyIndex();
      hideVeil();
      applyStyle();
      recheckCovers();
      toast(reason);
    }, 50);
  }

  function applyStyle() {
    // Nothing is hidden in messages, so a video someone sent can be clicked.
    const hide = enabled && !site.isMessages(location);
    if (!hide) style.remove();
    else if (!style.isConnected) (document.head || document.documentElement).appendChild(style);
  }

  const wasVideo = (loc) => !!loc && (!!site.videoId(loc) || allowed.has(maybeId(loc)));
  // Sent to you? A fresh page load (a link) counts unless it came from another
  // video. Moving within the site only counts when it starts from messages.
  const sentToYou = (from) => (from.firstLoad ? !wasVideo(from.prev) : !!from.prev && site.isMessages(from.prev));
  const whyNot = (from) => (wasVideo(from.prev) ? 'next' : 'feed');

  function checkUrl() {
    if (!ready || !enabled || leaving || returning) return;
    const href = location.href;
    if (href === decidedUrl) return;

    const firstLoad = seenUrl === null;
    let prev = toUrl(firstLoad ? document.referrer : seenUrl);
    if (prev && !site.host.test(prev.hostname)) prev = null;
    // Did this move add a step to the tab's history? Then "back" undoes it.
    const index = historyIndex();
    const pushed = seenIndex !== null && index !== null && index > seenIndex;
    const from = { prev, firstLoad, pushed };
    seenUrl = decidedUrl = href;
    seenIndex = index;
    postCheck = null;
    applyStyle();
    recheckCovers();

    const id = site.videoId(location);
    if (!id) {
      const target = site.redirect(location);
      if (target) return refuse('page', from, target === SVB_BLOCKED ? blockedPage() : target);
      // Some addresses are a video only sometimes (an Instagram /p/… post).
      // Remember where you came from and decide once a video shows up in it.
      const pid = maybeId(location);
      if (pid && !allowed.has(pid)) postCheck = { id: pid, from };
      return judgePost();
    }
    if (prev && site.videoId(prev) === id) return; // same video, the address just changed
    if (!allowed.has(id)) {
      if (!sentToYou(from)) return refuse(whyNot(from), from);
      allow(id);
    }
    if (site.play) go(site.play(location, id));
  }

  // Until this runs, a post's video is collapsed like any feed video.
  function judgePost() {
    if (!postCheck || leaving || returning || !enabled) return;
    if (!document.querySelector(site.videoSelector)) return;
    const { id, from } = postCheck;
    postCheck = null;
    if (sentToYou(from)) {
      allow(id);
      return recheckCovers();
    }
    // Refused. If "back" can't undo how you got here, it just stays collapsed.
    if (from.firstLoad || from.pushed) refuse(whyNot(from), from);
  }

  applyStyle();

  // Applies the stored settings, and comes back when a pause runs out.
  function useSettings() {
    enabled = siteOn && Date.now() >= pausedUntil;
    clearTimeout(resumeTimer);
    if (Date.now() < pausedUntil) resumeTimer = setTimeout(useSettings, pausedUntil - Date.now() + 50);
    decidedUrl = null; // look at the current page again under the new settings
    applyStyle();
    recheckCovers();
    checkUrl();
  }

  chrome.storage.local
    .get({ enabled: {}, pausedUntil: 0 })
    .then((stored) => {
      siteOn = stored.enabled[siteId] !== false;
      pausedUntil = stored.pausedUntil;
      ready = true;
      useSettings();
    })
    .finally(() => {
      if (!leaving && !returning) hideVeil();
    });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !(changes.enabled || changes.pausedUntil)) return;
    if (changes.enabled) siteOn = (changes.enabled.newValue || {})[siteId] !== false;
    if (changes.pausedUntil) pausedUntil = changes.pausedUntil.newValue || 0;
    useSettings();
  });

  // Sites like Instagram reuse the same element for different posts while you
  // scroll, and add and remove the <video> as a post nears the screen. So the
  // decision follows the post, found by its link, not the element: a post seen
  // with a video stays collapsed wherever it shows up, and an element is
  // restored when another post moves in. Collapsed neighbours share one line.
  if (covers.length) {
    const seen = new Set();
    let queued = false;
    const markAll = () => {
      queued = false;
      const openId = maybeId(location);
      const openAllowed = !!openId && allowed.has(openId);

      for (const { container, contains, key, where, label, labelMany } of covers) {
        const active = enabled && (!where || where(location));
        const boxes = [...document.querySelectorAll(container)];
        for (const box of boxes) {
          const link = key ? box.querySelector(key) : null;
          const id = link ? (link.getAttribute('href') || '').split('?')[0] : null;
          const media = box.querySelector(contains);
          const isOpenPost =
            openAllowed &&
            ((!!id && id.includes(`/${openId}/`)) || !!box.closest('[role="dialog"]') || boxes.length === 1);
          if (active && media && id) seen.add(id);
          const cover = active && !isOpenPost && (!!media || (!!id && seen.has(id)));
          if (cover !== box.hasAttribute(MARK)) box.toggleAttribute(MARK, cover);
        }

        let run = [];
        let scope = null;
        const flush = () => {
          run.forEach((box, i) => {
            const many = labelMany ? labelMany.replace('{count}', run.length) : label;
            const text = i > 0 ? '' : run.length > 1 ? many : label;
            if (box.getAttribute(LABEL) !== text) box.setAttribute(LABEL, text);
            if (box.hasAttribute(MERGED) !== i > 0) box.toggleAttribute(MERGED, i > 0);
          });
          run = [];
        };
        for (const box of boxes) {
          const boxScope = box.closest('[role="dialog"]');
          if (boxScope !== scope) {
            flush();
            scope = boxScope;
          }
          if (box.hasAttribute(MARK)) {
            run.push(box);
          } else {
            if (box.hasAttribute(MERGED)) box.removeAttribute(MERGED);
            if (box.hasAttribute(LABEL)) box.removeAttribute(LABEL);
            if (box.offsetHeight > 0) flush(); // a visible post ends the run
          }
        }
        flush();
      }
      judgePost();
    };
    recheckCovers = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(markAll);
    };
    new MutationObserver(recheckCovers).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href', 'src'],
    });
  }

  // In-page navigation: the Navigation API where available, YouTube's own
  // event, and a poll as a safety net.
  if (window.navigation) {
    window.navigation.addEventListener('navigatesuccess', checkUrl);
    window.navigation.addEventListener('currententrychange', checkUrl);
  }
  window.addEventListener('yt-navigate-start', checkUrl, true);
  window.addEventListener('yt-navigate-finish', checkUrl, true);
  window.addEventListener('popstate', checkUrl);
  setInterval(() => {
    checkUrl();
    judgePost();
  }, 500);
})();

// Per-site configuration, shared by the content script and the popup.
//
// The rule everywhere: short-video feeds are hidden and blocked, and a single
// short video opens only when it was sent to you, meaning you opened it from
// the site's messages or from a link.
//
// Each site has:
//   name, detail, icon – shown in the popup (icon is one SVG path, 24×24).
//                detail and the cover labels are keys in _locales/*/messages.json
//   host       – regex tested against location.hostname
//   hide       – CSS selectors to hide, one rule each so a selector the
//                browser rejects can't take the others down with it
//   cover      – optional. Containers to collapse to one labelled line while
//                they hold a matching element; see content.js
//   isMessages – the site's messages pages. Nothing is hidden there, and a
//                video opened from there is allowed
//   videoId    – the id if the address is one single short video
//   play       – optional, where an allowed video should open instead
//   maybeVideoId, videoSelector – optional. An address that is a video only
//                if the page holds `videoSelector`
//   redirect   – for every other page: a URL to go to, SVB_BLOCKED for the
//                blocked page, or null to stay
//
// To add a site: add an entry here, a rules/<key>.json file for full page
// loads, and the site to the lists in manifest.json (the ruleset id is
// "<key>_rules").

const SVB_BLOCKED = 'svb:blocked';

const SVB_SITES = {
  tiktok: {
    name: 'TikTok',
    detail: 'detailTiktok',
    icon: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    host: /(^|\.)tiktok\.com$/,
    hide: [
      // "You may like" beside a video you were sent
      '[data-e2e="video-detail-related-video"]',
      '[class*="DivRelatedTabContainer"]',
      // Next and previous arrows in the video viewer
      'button[aria-label="Go to next video"]',
      'button[aria-label="Go to previous video"]',
    ],
    // Only the feeds are blocked. Profiles, search, account pages and messages
    // stay open (TikTok sends some accounts' messages to /business-suite/…).
    // A video counts as chosen when opened from messages, search or a profile;
    // the name `isMessages` is kept because the other sites only have messages.
    isMessages: (loc) =>
      /^\/(?:messages|business-suite\/messages|search)(?:\/|$)/.test(loc.pathname) ||
      /^\/@[^/]+\/?$/.test(loc.pathname),
    videoId(loc) {
      const m = loc.pathname.match(/^\/@[^/]+\/video\/(\d+)/);
      return m ? m[1] : null;
    },
    // The home page (also /en and the like), For You, Explore, Following, Friends.
    redirect(loc) {
      const feed = /^\/(?:(?:foryou|explore|following|friends|[a-z]{2}(?:-[A-Za-z]{2})?)\/?)?$/;
      return feed.test(loc.pathname) ? `${loc.origin}/messages` : null;
    },
  },

  youtube: {
    name: 'YouTube',
    detail: 'detailYoutube',
    icon: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
    host: /(^|\.)youtube\.com$/,
    hide: [
      // Shorts shelves on home, search, subscriptions and watch pages
      'ytd-reel-shelf-renderer',
      'ytd-rich-shelf-renderer[is-shorts]',
      'ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])',
      'ytd-rich-section-renderer:has(ytm-shorts-lockup-view-model)',
      'ytd-rich-section-renderer:has(ytm-shorts-lockup-view-model-v2)',
      'grid-shelf-view-model:has(a[href^="/shorts/"])',
      'ytm-shorts-lockup-view-model',
      'ytm-shorts-lockup-view-model-v2',
      // Individual Shorts mixed into normal video lists
      'ytd-rich-item-renderer:has(a[href^="/shorts/"])',
      'ytd-video-renderer:has(a[href^="/shorts/"])',
      'ytd-grid-video-renderer:has(a[href^="/shorts/"])',
      'ytd-compact-video-renderer:has(a[href^="/shorts/"])',
      'yt-lockup-view-model:has(a[href^="/shorts/"])',
      // Sidebar entries
      'ytd-guide-entry-renderer:has(a[title="Shorts"])',
      'ytd-guide-entry-renderer:has(a[href^="/shorts"])',
      'ytd-mini-guide-entry-renderer[aria-label="Shorts"]',
      'ytd-mini-guide-entry-renderer:has(a[title="Shorts"])',
      'ytd-mini-guide-entry-renderer:has(a[href^="/shorts"])',
      // Channel "Shorts" tab and the "Shorts" filter chip
      'yt-tab-shape[tab-title="Shorts"]',
      'yt-chip-cloud-chip-renderer:has([title="Shorts"])',
      // Mobile site (m.youtube.com)
      'ytm-reel-shelf-renderer',
      'ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model)',
      'ytm-pivot-bar-item-renderer:has(.pivot-shorts)',
    ],
    isMessages: () => false,
    videoId(loc) {
      const m = loc.pathname.match(/^\/shorts\/([A-Za-z0-9_-]+)/);
      return m ? m[1] : null;
    },
    // An allowed Short plays in the normal player, which has no swiping.
    play: (loc, id) => `${loc.origin}/watch?v=${id}`,
    redirect: (loc) => (/^\/shorts\/?$/.test(loc.pathname) ? `${loc.origin}/` : null),
  },

  instagram: {
    name: 'Instagram',
    detail: 'detailInstagram',
    icon: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    host: /(^|\.)instagram\.com$/,
    hide: [
      // Reels tab in the navigation, and the Reels tab on profiles
      'a[href="/reels/"]',
      'a[href^="/reels/"]',
      'a[href$="/reels/"]',
      // Reel tiles on Explore, profiles and search
      'a[href*="/reel/"]',
    ],
    // Video posts in the home feed, and on a single post's page (/p/…), which
    // is where a reel shared in messages opens. `key` is the link that
    // identifies a post, since Instagram reuses elements as you scroll.
    cover: [
      {
        container: 'article',
        contains: 'video',
        key: 'a[href*="/p/"], a[href*="/reel/"]',
        where: (loc) => loc.pathname === '/' || /^\/(?:[^/]+\/)?p\//.test(loc.pathname),
        label: 'videoPostHidden',
        labelMany: 'videoPostsHidden',
      },
    ],
    isMessages: (loc) => /^\/direct(?:\/|$)/.test(loc.pathname),
    // /reel/ID, /reels/ID and /username/reel/ID are one single reel.
    videoId(loc) {
      const m = loc.pathname.match(/^\/(?:[^/]+\/)?reels?\/([A-Za-z0-9_-]+)/);
      return m && m[1] !== 'audio' ? m[1] : null;
    },
    // A /p/ID post may be a photo or a video.
    maybeVideoId(loc) {
      const m = loc.pathname.match(/^\/(?:[^/]+\/)?p\/([A-Za-z0-9_-]+)/);
      return m ? m[1] : null;
    },
    videoSelector: 'article video, [role="dialog"] video',
    // The Reels feed, a profile's Reels tab and audio pages.
    redirect(loc) {
      return /^\/(?:[^/]+\/)?reels?(?:\/|$)/.test(loc.pathname) ? SVB_BLOCKED : null;
    },
  },

  facebook: {
    name: 'Facebook',
    detail: 'detailFacebook',
    icon: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
    host: /(^|\.)facebook\.com$/,
    hide: [
      // Reels shelf and feed posts that contain a Reel
      '[aria-label="Reels"]',
      '[aria-label="Reels and short videos"]',
      '[data-pagelet^="FeedUnit"]:has(a[href*="/reel/"])',
      '[role="feed"] > div:has(a[href*="/reel/"])',
      '[role="article"]:has(a[href*="/reel/"])',
      // Reels entry in the left menu and top bar
      'li:has(a[href*="/reel/"])',
      // Anything left that links to a Reel
      'a[href*="/reel/"]',
      'a[href*="/reels/"]',
      // Next and previous arrows beside a reel you were sent
      '[aria-label="Next Card"]',
      '[aria-label="Previous Card"]',
    ],
    isMessages: (loc) => /^\/messages(?:\/|$)/.test(loc.pathname),
    videoId(loc) {
      const m = loc.pathname.match(/^\/reel\/(\d+)/);
      return m ? m[1] : null;
    },
    // The Reels feed. Share links (/share/r/…) pass so they can reach their reel.
    redirect(loc) {
      return /^\/reels?(?:\/|$)/.test(loc.pathname) ? SVB_BLOCKED : null;
    },
  },
};
